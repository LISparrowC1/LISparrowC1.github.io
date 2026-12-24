import assert from "node:assert/strict";
import { after, before, test } from "node:test";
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
    WISH_OPEN_FROM: "2020-01-01T00:00:00Z",
    WISH_OPEN_UNTIL: "2030-01-01T00:00:00Z",
    ...overrides
  };
}

async function call(env, route, init = {}) {
  return worker.fetch(new Request("http://wish.test" + route, init), env, {
    waitUntil(promise) {
      promise.catch(() => {});
    }
  });
}

async function login(env) {
  const start = await call(
    env,
    "/api/auth/github?return=" +
      encodeURIComponent("http://localhost:4000/christmas-2026/?festival=christmas")
  );
  assert.equal(start.status, 302);
  const authorize = new URL(start.headers.get("Location"));
  assert.equal(authorize.origin, githubBase);
  assert.equal(authorize.searchParams.get("client_id"), "client-id");
  const state = authorize.searchParams.get("state");
  assert.ok(state);

  const callback = await call(
    env,
    "/api/auth/github/callback?code=good-code&state=" + encodeURIComponent(state)
  );
  assert.equal(callback.status, 302);
  const returned = new URL(callback.headers.get("Location"));
  assert.equal(returned.origin, "http://localhost:4000");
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
  assert.equal(data.user.avatar, "https://avatars.githubusercontent.com/u/42?v=4");
  return { token: data.token, authCode };
}

function authPost(token, body) {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    },
    body: JSON.stringify(body)
  };
}

test("empty list is public, open, and CORS-aware", async () => {
  const env = makeEnv();
  const response = await call(env, "/api/wishes", {
    headers: { Origin: "http://localhost:4000" }
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), "http://localhost:4000");
  const data = await response.json();
  assert.deepEqual(data.wishes, []);
  assert.equal(data.total, 0);
  assert.equal(data.accepting, true);
  assert.ok(Date.parse(data.closesAt) > Date.now());

  const evil = await call(env, "/api/wishes", {
    headers: { Origin: "https://evil.example" }
  });
  assert.equal(evil.headers.get("Access-Control-Allow-Origin"), null);
});

test("posting requires a valid GitHub session", async () => {
  const env = makeEnv();
  const response = await call(env, "/api/wishes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "Merry Christmas", anonymous: false })
  });
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "login_required" });

  const me = await call(env, "/api/me");
  assert.deepEqual(await me.json(), { user: null });
});

test("OAuth flow exchanges a one-time code for a session", async () => {
  const env = makeEnv();
  const { token, authCode } = await login(env);
  assert.ok(token);
  const replay = await call(env, "/api/auth/exchange", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: authCode })
  });
  assert.equal(replay.status, 400);

  const me = await call(env, "/api/me", {
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal((await me.json()).user.login, "octocat");
});

test("OAuth rejects forged state and off-site return URLs", async () => {
  const env = makeEnv();
  const badReturn = await call(
    env,
    "/api/auth/github?return=" + encodeURIComponent("https://evil.example/christmas-2026/")
  );
  assert.equal(badReturn.status, 400);

  const wrongPath = await call(
    env,
    "/api/auth/github?return=" +
      encodeURIComponent("https://lisparrowc1.github.io/christmas-2025/")
  );
  assert.equal(wrongPath.status, 400);

  const badState = await call(env, "/api/auth/github/callback?code=good-code&state=forged");
  assert.equal(badState.status, 400);
});

test("anonymous wish hides identity fields; named wish shows author", async () => {
  const env = makeEnv();
  const { token } = await login(env);

  const first = await call(
    env,
    "/api/wishes",
    authPost(token, { text: "  <b>愿雪落无声</b>\n  ", anonymous: true })
  );
  assert.equal(first.status, 201);
  const firstData = await first.json();
  assert.equal(firstData.wish.text, "<b>愿雪落无声</b>");
  assert.equal(firstData.wish.anonymous, true);
  assert.equal(firstData.wish.author, null);
  assert.equal(JSON.stringify(firstData).includes("octocat"), false);

  env.db.db
    .prepare("UPDATE wishes SET created_at = ?")
    .run(Date.now() - 10_000);

  const second = await call(
    env,
    "/api/wishes",
    authPost(token, { text: "Merry Christmas!", anonymous: false })
  );
  assert.equal(second.status, 201);
  const secondData = await second.json();
  assert.deepEqual(secondData.wish.author, {
    name: "The Octocat",
    login: "octocat",
    avatar: "https://avatars.githubusercontent.com/u/42?v=4"
  });

  const list = await call(env, "/api/wishes");
  const listData = await list.json();
  assert.equal(listData.total, 2);
  assert.equal(listData.wishes[0].text, "<b>愿雪落无声</b>");
  assert.equal(JSON.stringify(listData.wishes[0]).includes("octocat"), false);
});

test("rate limit, duplicate and validation errors do not insert data", async () => {
  const env = makeEnv();
  const { token } = await login(env);

  const empty = await call(env, "/api/wishes", authPost(token, { text: " \n " }));
  assert.equal(empty.status, 400);
  assert.deepEqual(await empty.json(), { error: "empty" });

  const tooLong = await call(env, "/api/wishes", authPost(token, { text: "雪".repeat(121) }));
  assert.equal(tooLong.status, 400);
  assert.deepEqual(await tooLong.json(), { error: "too_long" });

  const created = await call(env, "/api/wishes", authPost(token, { text: "圣诞快乐", anonymous: false }));
  assert.equal(created.status, 201);

  const rapid = await call(env, "/api/wishes", authPost(token, { text: "再发一条", anonymous: false }));
  assert.equal(rapid.status, 429);
  assert.equal((await rapid.json()).error, "rate_limited");
  assert.ok(rapid.headers.get("Retry-After"));

  env.db.db.prepare("UPDATE wishes SET created_at = ?").run(Date.now() - 9_000);
  const duplicate = await call(env, "/api/wishes", authPost(token, { text: "圣诞快乐", anonymous: false }));
  assert.equal(duplicate.status, 409);
  assert.deepEqual(await duplicate.json(), { error: "duplicate" });

  const listData = await (await call(env, "/api/wishes")).json();
  assert.equal(listData.total, 1);
});

test("closed archive is read-only and expired sessions cannot post", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const closed = makeEnv({ WISH_OPEN_FROM: "2020-01-01T00:00:00Z", WISH_OPEN_UNTIL: "2020-01-02T00:00:00Z" });
  // Reuse the same DB and secrets, changing only the window.
  closed.DB = env.DB;
  closed.db = env.db;
  const list = await (await call(closed, "/api/wishes")).json();
  assert.equal(list.accepting, false);
  const denied = await call(closed, "/api/wishes", authPost(token, { text: "迟到", anonymous: false }));
  assert.equal(denied.status, 403);
  assert.deepEqual(await denied.json(), { error: "closed" });

  env.db.db.prepare("UPDATE sessions SET expires_at = 1").run();
  const expiredMe = await call(env, "/api/me", {
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal((await expiredMe.json()).user, null);
  const expiredPost = await call(env, "/api/wishes", authPost(token, { text: "过期", anonymous: false }));
  assert.equal(expiredPost.status, 401);
});

test("logout invalidates a session", async () => {
  const env = makeEnv();
  const { token } = await login(env);
  const logout = await call(env, "/api/auth/logout", {
    method: "POST",
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal(logout.status, 204);
  const me = await call(env, "/api/me", {
    headers: { Authorization: "Bearer " + token }
  });
  assert.equal((await me.json()).user, null);
});
