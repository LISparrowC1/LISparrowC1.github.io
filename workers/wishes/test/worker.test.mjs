import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import http from "node:http";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import path from "node:path";
import worker from "../src/index.js";

const schema = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "schema.sql"),
  "utf8"
);
const PNG_1PX_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const PNG_1PX = "data:image/png;base64," + PNG_1PX_BASE64;

class D1Statement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
    this.params = [];
  }

  bind(...params) {
    this.params = params;
    return this;
  }

  async all() {
    return {
      results: this.db.prepare(this.sql).all(...this.params),
      success: true,
      meta: {}
    };
  }

  async first() {
    return this.db.prepare(this.sql).get(...this.params) ?? null;
  }

  async run() {
    const result = this.db.prepare(this.sql).run(...this.params);
    return {
      success: true,
      meta: {
        changes: Number(result.changes),
        last_row_id: Number(result.lastInsertRowid)
      }
    };
  }
}

class D1Shim {
  constructor() {
    this.db = new DatabaseSync(":memory:");
    this.db.exec(schema);
  }

  prepare(sql) {
    return new D1Statement(this.db, sql);
  }
}

let githubServer;
let githubBase;

before(async () => {
  githubServer = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString("utf8");
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/login/oauth/access_token") {
      const params = new URLSearchParams(body);
      if (
        req.method === "POST" &&
        params.get("code") === "good-code" &&
        params.get("client_id") === "client-id" &&
        params.get("client_secret") === "client-secret"
      ) {
        res.end(JSON.stringify({ access_token: "github-access-token" }));
      } else {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "bad_verification_code" }));
      }
      return;
    }
    if (req.url === "/user" && req.headers.authorization === "Bearer github-access-token") {
      res.end(
        JSON.stringify({
          id: 42,
          login: "octocat",
          name: "The Octocat",
          avatar_url: "https://avatars.githubusercontent.com/u/42?v=4"
        })
      );
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ message: "not found" }));
  });
  await new Promise((resolve) => githubServer.listen(0, "127.0.0.1", resolve));
  githubBase = "http://127.0.0.1:" + githubServer.address().port;
});

beforeEach((t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-20T00:00:00+08:00") });
});

after(async () => {
  await new Promise((resolve) => githubServer.close(resolve));
});

function makeEnv(overrides = {}) {
  const db = new D1Shim();
  return {
    DB: db,
    db,
    SITE_ORIGINS: "http://localhost:4000,https://lisparrowc1.github.io",
    PUBLIC_ORIGIN: "http://wish.test",
    GITHUB_CLIENT_ID: "client-id",
    GITHUB_CLIENT_SECRET: "client-secret",
    GITHUB_OAUTH_BASE: githubBase,
    GITHUB_API_BASE: githubBase,
    OWNER_LOGIN: "octocat",
    IP_HASH_SALT: "test-salt",
    ...overrides
  };
}

async function call(env, route, init = {}) {
  const headers = new Headers(init.headers || {});
  if (!headers.has("CF-Connecting-IP")) headers.set("CF-Connecting-IP", "203.0.113.10");
  return worker.fetch(
    new Request("http://wish.test" + route, { ...init, headers }),
    env,
    {
      waitUntil(promise) {
        promise.catch(() => {});
      }
    }
  );
}

async function login(env) {
  const start = await call(
    env,
    "/api/auth/github?return=" +
      encodeURIComponent("http://localhost:4000/festivals/christmas/2026/?festival=christmas")
  );
  assert.equal(start.status, 302);
  const authorize = new URL(start.headers.get("Location"));
  assert.equal(authorize.origin, githubBase);
  const state = authorize.searchParams.get("state");
  assert.ok(state);
  const callback = await call(
    env,
    "/api/auth/github/callback?code=good-code&state=" + encodeURIComponent(state)
  );
  assert.equal(callback.status, 302);
  const returned = new URL(callback.headers.get("Location"));
  assert.equal(returned.pathname, "/festivals/christmas/2026/");
  assert.equal(returned.searchParams.get("festival"), "christmas");
  const authCode = returned.searchParams.get("wish_auth");
  assert.ok(authCode);
  const exchange = await call(env, "/api/auth/exchange", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: authCode })
  });
  assert.equal(exchange.status, 200);
  const data = await exchange.json();
  assert.equal(data.user.login, "octocat");
  return { token: data.token, user: data.user, authCode };
}

function jsonInit(method, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  return { method, headers, body: JSON.stringify(body) };
}

function shiftWishes(env, deltaMs) {
  env.db.db.prepare("UPDATE wishes SET created_at = created_at - ?").run(deltaMs);
}

test("public list is empty, open, CORS aware and reports archive path", async () => {
  const env = makeEnv();
  const response = await call(env, "/api/wishes", {
    headers: { Origin: "http://localhost:4000" }
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), "http://localhost:4000");
  assert.equal(response.headers.get("Access-Control-Allow-Methods").includes("DELETE"), true);
  const data = await response.json();
  assert.deepEqual(data.wishes, []);
  assert.equal(data.total, 0);
  assert.equal(data.accepting, true);
  assert.equal(data.ownerLogin, "octocat");
  const evil = await call(env, "/api/wishes", { headers: { Origin: "https://evil.example" } });
  assert.equal(evil.headers.get("Access-Control-Allow-Origin"), null);
});

test("anonymous wishes require a configured private salt", async () => {
  const env = makeEnv({ IP_HASH_SALT: "  " });
  const response = await call(env, "/api/wishes", jsonInit("POST", { text: "hello", anonymous: true }));
  assert.equal(response.status, 503);
  assert.equal((await (await call(env, "/api/wishes")).json()).total, 0);
});

test("guest may post only when anonymous; named guest must log in", async () => {
  const env = makeEnv();
  const denied = await call(env, "/api/wishes", jsonInit("POST", { text: "hello", anonymous: false }));
  assert.equal(denied.status, 401);
  const created = await call(
    env,
    "/api/wishes",
    jsonInit("POST", { text: "匿名也能送祝福", anonymous: true, kind: "gift", color: "gold" })
  );
  assert.equal(created.status, 201);
  const data = await created.json();
  assert.equal(data.wish.anonymous, true);
  assert.equal(data.wish.author, null);
  assert.equal(data.wish.kind, "gift");
  assert.equal(data.wish.color, "gold");
  assert.equal(data.wish.canDelete, true);
  assert.ok(data.deleteToken);
  const list = await (await call(env, "/api/wishes")).json();
  assert.equal(list.total, 1);
  assert.equal(list.wishes[0].author, null);
  assert.equal(list.wishes[0].canDelete, false);
  assert.equal(JSON.stringify(list).includes("deleteToken"), false);
});

test("OAuth flow uses the new archive path and one-time code", async () => {
  const env = makeEnv();
  const { token, user, authCode } = await login(env);
  assert.equal(user.isOwner, true);
  assert.ok(token);
  const replay = await call(env, "/api/auth/exchange", jsonInit("POST", { code: authCode }));
  assert.equal(replay.status, 400);
  const me = await call(env, "/api/me", { headers: { Authorization: "Bearer " + token } });
  const meData = await me.json();
  assert.equal(meData.user.login, "octocat");
  assert.equal(meData.user.isOwner, true);
});

test("OAuth rejects forged state, legacy path and off-site returns", async () => {
  const env = makeEnv();
  for (const bad of [
    "https://evil.example/festivals/christmas/2026/",
    "https://lisparrowc1.github.io/christmas-2026/",
    "https://lisparrowc1.github.io/christmas/2026/",
    "https://lisparrowc1.github.io/festivals/christmas/2025/"
  ]) {
    const response = await call(env, "/api/auth/github?return=" + encodeURIComponent(bad));
    assert.equal(response.status, 400);
  }
  const badState = await call(env, "/api/auth/github/callback?code=good-code&state=forged");
  assert.equal(badState.status, 400);
});

test("word and link blocking is off; text is stored with only whitespace/control normalization", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  for (const text of ["加微信领红包", "https://spam.example", "www.spam.com", "fuck this"]) {
    shiftWishes(env, 10000);
    const res = await call(env, "/api/wishes", jsonInit("POST", { text, anonymous: false }, token));
    assert.equal(res.status, 201);
    assert.equal((await res.json()).wish.text, text);
  }
  shiftWishes(env, 10000);
  const literal = "$& $1 $' 圣诞快乐";
  const ok = await call(env, "/api/wishes", jsonInit("POST", { text: literal, anonymous: false }, token));
  assert.equal(ok.status, 201);
  assert.equal((await ok.json()).wish.text, literal);
});

test("text validation, kind/color choice, rate limit and duplicate detection", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const empty = await call(env, "/api/wishes", jsonInit("POST", { text: " \n ", anonymous: false }, token));
  assert.equal(empty.status, 400);
  assert.deepEqual(await empty.json(), { error: "empty" });
  const tooLong = await call(env, "/api/wishes", jsonInit("POST", { text: "雪".repeat(121) }, token));
  assert.equal(tooLong.status, 400);
  const first = await call(
    env,
    "/api/wishes",
    jsonInit("POST", { text: "圣诞快乐", anonymous: false, kind: "gift", color: "cyan" }, token)
  );
  assert.equal(first.status, 201);
  assert.equal((await first.json()).wish.kind, "gift");
  const rapid = await call(env, "/api/wishes", jsonInit("POST", { text: "再来一条" }, token));
  assert.equal(rapid.status, 429);
  assert.equal((await rapid.json()).error, "rate_limited");
  shiftWishes(env, 9000);
  const duplicate = await call(env, "/api/wishes", jsonInit("POST", { text: "圣诞快乐" }, token));
  assert.equal(duplicate.status, 409);
  assert.deepEqual(await duplicate.json(), { error: "duplicate" });
  const totals = await (await call(env, "/api/wishes")).json();
  assert.equal(totals.total, 1);
});

test("images are stored and served only after raster magic validation", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const created = await call(
    env,
    "/api/wishes",
    jsonInit("POST", { text: "带图的祝福", anonymous: false, image: PNG_1PX }, token)
  );
  assert.equal(created.status, 201);
  const data = await created.json();
  assert.equal(data.wish.hasImage, true);
  assert.match(data.wish.imageUrl, /^\/api\/wishes\/[^/]+\/image$/);
  const image = await call(env, data.wish.imageUrl);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("Content-Type"), "image/png");
  assert.equal(image.headers.get("X-Content-Type-Options"), "nosniff");
  assert.match(image.headers.get("Cache-Control"), /immutable/);
  const bytes = Buffer.from(await image.arrayBuffer());
  assert.equal(bytes.equals(Buffer.from(PNG_1PX_BASE64, "base64")), true);

  shiftWishes(env, 10000);
  const svg = "data:image/svg+xml;base64," + Buffer.from("<svg onload=alert(1)>").toString("base64");
  const badSvg = await call(env, "/api/wishes", jsonInit("POST", { text: "坏图", image: svg }, token));
  assert.equal(badSvg.status, 400);
  assert.equal((await badSvg.json()).error, "invalid_image");

  shiftWishes(env, 10000);
  const fake = "data:image/png;base64," + Buffer.from("not a png").toString("base64");
  const badPng = await call(env, "/api/wishes", jsonInit("POST", { text: "假图", image: fake }, token));
  assert.equal(badPng.status, 400);

  shiftWishes(env, 10000);
  const huge = Buffer.alloc(700 * 1024 + 16, 1);
  huge[0] = 0x89;
  huge[1] = 0x50;
  huge[2] = 0x4e;
  huge[3] = 0x47;
  const oversized =
    "data:image/png;base64," + huge.toString("base64");
  const tooBig = await call(env, "/api/wishes", jsonInit("POST", { text: "超大图", image: oversized }, token));
  assert.equal(tooBig.status, 413);
  assert.equal((await tooBig.json()).error, "image_too_large");
});

test("delete permissions: guest token, own logged-in wish, owner override", async () => {
  const env = makeEnv({ OWNER_LOGIN: "someone-else" });
  const { token } = await login(env);
  const guest = await call(
    env,
    "/api/wishes",
    jsonInit("POST", { text: "匿名可删", anonymous: true }, null)
  );
  assert.equal(guest.status, 201);
  const guestData = await guest.json();
  const guestId = guestData.wish.id;
  const guestToken = guestData.deleteToken;

  shiftWishes(env, 10000);
  const own = await call(
    env,
    "/api/wishes",
    jsonInit("POST", { text: "自己的", anonymous: false }, token)
  );
  assert.equal(own.status, 201);
  const ownId = (await own.json()).wish.id;

  const stranger = await call(env, `/api/wishes/${guestId}`, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({})
  });
  assert.equal(stranger.status, 403);

  const ownList = await (await call(env, "/api/wishes", {
    headers: { Authorization: "Bearer " + token }
  })).json();
  assert.equal(ownList.wishes.find((w) => w.id === ownId).canDelete, true);
  assert.equal(ownList.wishes.find((w) => w.id === guestId).canDelete, false);

  const byToken = await call(env, `/api/wishes/${guestId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deleteToken: guestToken })
  });
  assert.equal(byToken.status, 200);
  assert.deepEqual(await byToken.json(), { deleted: true, id: guestId });

  const byOwn = await call(env, `/api/wishes/${ownId}`, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal(byOwn.status, 200);

  shiftWishes(env, 10000);
  const ownerPost = await call(env, "/api/wishes", jsonInit("POST", { text: "待删", anonymous: true }, token));
  const ownerData = await ownerPost.json();
  const ownerEnv = { ...env, OWNER_LOGIN: "octocat" };
  const ownerDelete = await call(ownerEnv, `/api/wishes/${ownerData.wish.id}`, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal(ownerDelete.status, 200);
  const remaining = await (await call(env, "/api/wishes")).json();
  assert.equal(remaining.total, 0);
});

test("closed archive is read-only and expired sessions cannot post", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const closed = {
    ...env,
    WISH_OPEN_FROM: "2026-12-01T00:00:00+08:00",
    WISH_OPEN_UNTIL: "2026-12-19T23:59:59+08:00"
  };
  const list = await (await call(closed, "/api/wishes")).json();
  assert.equal(list.accepting, false);
  const denied = await call(closed, "/api/wishes", jsonInit("POST", { text: "迟到" }, token));
  assert.equal(denied.status, 403);
  assert.deepEqual(await denied.json(), { error: "closed" });
  env.db.db.prepare("UPDATE sessions SET expires_at = 1").run();
  const expiredMe = await call(env, "/api/me", { headers: { Authorization: "Bearer " + token } });
  assert.equal((await expiredMe.json()).user, null);
  const expiredPost = await call(env, "/api/wishes", jsonInit("POST", { text: "过期" }, token));
  assert.equal(expiredPost.status, 401);
});

test("logout invalidates a session and missing image returns 404", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const logout = await call(env, "/api/auth/logout", {
    method: "POST",
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal(logout.status, 204);
  const me = await call(env, "/api/me", { headers: { Authorization: "Bearer " + token } });
  assert.equal((await me.json()).user, null);
  const missing = await call(env, "/api/wishes/does-not-exist/image");
  assert.equal(missing.status, 404);
});

test("only the owner can reply to a wish, edit it, and remove it", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const guest = await call(
    env,
    "/api/wishes",
    jsonInit("POST", { text: "给我一条回复", anonymous: true })
  );
  const guestData = await guest.json();
  const id = guestData.wish.id;
  const replyPath = `/api/wishes/${id}/reply`;

  const anonymousReply = await call(env, replyPath, jsonInit("POST", { text: "游客回复" }));
  assert.equal(anonymousReply.status, 401);
  const forbiddenReply = await call(
    { ...env, OWNER_LOGIN: "someone-else" },
    replyPath,
    jsonInit("POST", { text: "非博主回复" }, token)
  );
  assert.equal(forbiddenReply.status, 403);

  const saved = await call(env, replyPath, jsonInit("POST", { text: "  祝你也快乐  " }, token));
  assert.equal(saved.status, 200);
  const savedWish = (await saved.json()).wish;
  assert.equal(savedWish.reply.text, "祝你也快乐");
  assert.ok(savedWish.reply.createdAt);
  assert.equal(savedWish.canDelete, true);
  const listed = await (await call(env, "/api/wishes")).json();
  assert.equal(listed.wishes.find((wish) => wish.id === id).reply.text, "祝你也快乐");

  const edited = await call(env, replyPath, jsonInit("POST", { text: "改成这一句" }, token));
  assert.equal(edited.status, 200);
  assert.equal((await edited.json()).wish.reply.text, "改成这一句");

  const tooLong = await call(env, replyPath, jsonInit("POST", { text: "长".repeat(121) }, token));
  assert.equal(tooLong.status, 400);
  assert.deepEqual(await tooLong.json(), { error: "too_long" });

  const missing = await call(
    env,
    "/api/wishes/does-not-exist/reply",
    jsonInit("POST", { text: "还在吗" }, token)
  );
  assert.equal(missing.status, 404);

  const cleared = await call(env, replyPath, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal(cleared.status, 200);
  assert.equal((await cleared.json()).wish.reply, null);
  const after = await (await call(env, "/api/wishes")).json();
  assert.equal(after.wishes.find((wish) => wish.id === id).reply, null);
});

test("festival access follows the Shanghai server window across New Year", async (t) => {
  const env = makeEnv();
  const christmas = "/api/festival-access?festival=christmas&year=2026";
  const spring = "/api/festival-access?festival=spring&year=2027";
  async function access(route, config = env) {
    const response = await call(config, route);
    assert.equal(response.status, 200);
    return response.json();
  }

  const open = await access(christmas);
  assert.equal(open.state, "open");
  assert.equal(open.implemented, true);
  assert.equal(open.interfacePath, "/festivals/christmas/2026/");
  assert.equal(open.quickPath, "/festivals/go/");
  const current = await access("/api/festival-access");
  assert.equal(current.current.festival, "christmas");
  assert.equal(current.current.year, 2026);

  const future = makeEnv({ WISH_OPEN_FROM: "2026-12-21T00:00:00+08:00" });
  const upcoming = await access(christmas, future);
  assert.equal(upcoming.state, "upcoming");
  const noCurrent = await access("/api/festival-access", future);
  assert.equal(noCurrent.current, null);

  t.mock.timers.setTime(Date.parse("2026-12-31T23:59:59+08:00"));
  assert.equal((await access(christmas)).state, "open");
  const other = await access(spring);
  assert.equal(other.implemented, false);
  assert.equal(other.state, "upcoming");
  assert.equal(other.interfacePath, null);

  t.mock.timers.tick(1000);
  assert.equal((await access(christmas)).state, "sealed");
  assert.equal((await access("/api/festival-access")).current, null);
  assert.equal((await access(spring)).state, "unavailable");
  assert.equal((await access("/api/festival-access?festival=spring&year=2026")).state, "sealed");
  assert.equal((await call(env, "/api/festival-access?festival=nope&year=2026")).status, 404);
  assert.equal((await call(env, "/api/festival-access?festival=christmas&year=abc")).status, 400);
});

test("OAuth allows the quick comment return path", async () => {
  const env = makeEnv();
  const back = "http://localhost:4000/festivals/go/?from=quick";
  const start = await call(env, "/api/auth/github?return=" + encodeURIComponent(back));
  assert.equal(start.status, 302);
  const state = new URL(start.headers.get("Location")).searchParams.get("state");
  assert.ok(state);
  const callback = await call(
    env,
    "/api/auth/github/callback?code=good-code&state=" + encodeURIComponent(state)
  );
  assert.equal(callback.status, 302);
  const returned = new URL(callback.headers.get("Location"));
  assert.equal(returned.pathname, "/festivals/go/");
  assert.equal(returned.searchParams.get("from"), "quick");
  assert.ok(returned.searchParams.get("wish_auth"));
});
