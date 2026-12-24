import { isOpenAt, validateWishText } from "./validate.js";
import {
  cleanupExpired,
  consumeAuthCode,
  consumeState,
  countWishes,
  createAuthCode,
  createSession,
  createState,
  deleteSession,
  findSession,
  hasRecentDuplicate,
  insertWish,
  listWishes,
  recentWishStats
} from "./store.js";

const STATE_TTL_MS = 10 * 60 * 1000;
const AUTH_CODE_TTL_MS = 5 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 8 * 1000;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;
const DAILY_LIMIT = 30;
const WISH_PATH = "/christmas-2026/";

function envOrigins(env) {
  return String(env.SITE_ORIGINS || "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin || !envOrigins(env).includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}

function withCors(response, request, env) {
  const headers = new Headers(response.headers);
  const extra = corsHeaders(request, env);
  for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function json(data, status, extra) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(extra || {})
    }
  });
}

function randomToken(bytes) {
  const data = new Uint8Array(bytes || 24);
  crypto.getRandomValues(data);
  let binary = "";
  for (let i = 0; i < data.length; i++) binary += String.fromCharCode(data[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(value) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function openWindow(env) {
  const from = Date.parse(env.WISH_OPEN_FROM || "2026-12-20T00:00:00+08:00");
  const until = Date.parse(env.WISH_OPEN_UNTIL || "2026-12-26T23:59:59+08:00");
  return {
    from: Number.isFinite(from) ? from : Date.parse("2026-12-20T00:00:00+08:00"),
    until: Number.isFinite(until) ? until : Date.parse("2026-12-26T23:59:59+08:00")
  };
}

function publicUser(session) {
  return {
    login: session.login,
    name: session.name || session.login,
    avatar: session.avatar || null
  };
}

function publicWish(row) {
  const anonymous = Boolean(Number(row.anonymous));
  let author = null;
  if (!anonymous) {
    author = {
      name: row.display_name || row.login,
      login: row.login,
      avatar: row.avatar_url || null
    };
  }
  return {
    id: row.id,
    text: row.text,
    anonymous,
    author,
    createdAt: new Date(Number(row.created_at)).toISOString()
  };
}

function normalizeReturnUrl(raw, env) {
  let url;
  try {
    url = new URL(raw);
  } catch (error) {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (!envOrigins(env).includes(url.origin)) return null;
  if (url.pathname.replace(/\/+$/, "") !== WISH_PATH.replace(/\/+$/, "")) return null;
  url.pathname = WISH_PATH;
  url.searchParams.delete("wish_auth");
  url.hash = "";
  return url.toString();
}

async function requestSession(request, env, now) {
  const header = request.headers.get("Authorization") || "";
  const match = /^Bearer\s+([A-Za-z0-9_-]+)$/.exec(header);
  if (!match) return null;
  const tokenHash = await sha256Hex(match[1]);
  const session = await findSession(env.DB, tokenHash, now);
  if (!session) return null;
  return { tokenHash, session };
}

async function readJson(request) {
  try {
    const data = await request.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    return data;
  } catch (error) {
    return null;
  }
}

function safeAvatar(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" ? url.toString() : null;
  } catch (error) {
    return null;
  }
}

function githubBase(env, key, fallback) {
  return String(env[key] || fallback).replace(/\/+$/, "");
}

async function handleWishes(request, env, now) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const win = openWindow(env);
  const rows = await listWishes(env.DB);
  const total = await countWishes(env.DB);
  return json({
    wishes: rows.map(publicWish),
    total,
    accepting: isOpenAt(now, win.from, win.until),
    closesAt: new Date(win.until).toISOString()
  });
}

async function handleCreateWish(request, env, now) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const auth = await requestSession(request, env, now);
  if (!auth) return json({ error: "login_required" }, 401);
  const win = openWindow(env);
  if (!isOpenAt(now, win.from, win.until)) return json({ error: "closed" }, 403);

  const body = await readJson(request);
  if (!body) return json({ error: "invalid_json" }, 400);
  const valid = validateWishText(body.text);
  if (!valid.ok) return json({ error: valid.error }, 400);
  const anonymous = body.anonymous === true;

  const stats = await recentWishStats(
    env.DB,
    auth.session.providerId,
    now - DAILY_WINDOW_MS
  );
  if (stats.lastAt && now - stats.lastAt < RATE_WINDOW_MS) {
    const retryAfter = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - stats.lastAt)) / 1000));
    return json({ error: "rate_limited", retryAfter }, 429, {
      "Retry-After": String(retryAfter)
    });
  }
  if (stats.recentCount >= DAILY_LIMIT) {
    return json({ error: "daily_limit" }, 429);
  }
  if (await hasRecentDuplicate(env.DB, auth.session.providerId, valid.text, now - DAILY_WINDOW_MS)) {
    return json({ error: "duplicate" }, 409);
  }

  const wish = {
    id: crypto.randomUUID(),
    text: valid.text,
    providerId: auth.session.providerId,
    login: auth.session.login,
    name: auth.session.name || auth.session.login,
    avatar: auth.session.avatar || null,
    anonymous,
    createdAt: now
  };
  await insertWish(env.DB, wish);
  const total = await countWishes(env.DB);
  return json(
    {
      wish: publicWish({
        id: wish.id,
        text: wish.text,
        anonymous: wish.anonymous ? 1 : 0,
        login: wish.login,
        display_name: wish.name,
        avatar_url: wish.avatar,
        created_at: wish.createdAt
      }),
      total
    },
    201
  );
}

async function handleMe(request, env, now) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const auth = await requestSession(request, env, now);
  return json({ user: auth ? publicUser(auth.session) : null });
}

async function handleStartAuth(request, env, now) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const url = new URL(request.url);
  const returnUrl = normalizeReturnUrl(url.searchParams.get("return") || "", env);
  if (!returnUrl) return json({ error: "invalid_return" }, 400);
  if (!env.GITHUB_CLIENT_ID) return json({ error: "oauth_not_configured" }, 503);

  const state = randomToken(24);
  await createState(env.DB, state, returnUrl, now + STATE_TTL_MS);
  const publicOrigin = env.PUBLIC_ORIGIN || url.origin;
  const callbackUrl = new URL("/api/auth/github/callback", publicOrigin).toString();
  const authorize = new URL(
    "/login/oauth/authorize",
    githubBase(env, "GITHUB_OAUTH_BASE", "https://github.com")
  );
  authorize.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  authorize.searchParams.set("redirect_uri", callbackUrl);
  authorize.searchParams.set("scope", "read:user");
  authorize.searchParams.set("state", state);
  return Response.redirect(authorize.toString(), 302);
}

async function handleAuthCallback(request, env, now) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const url = new URL(request.url);
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  if (!state || !code) return json({ error: "invalid_callback" }, 400);
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return json({ error: "oauth_not_configured" }, 503);
  }

  const returnUrl = await consumeState(env.DB, state, now);
  if (!returnUrl) return json({ error: "invalid_state" }, 400);

  const publicOrigin = env.PUBLIC_ORIGIN || url.origin;
  const callbackUrl = new URL("/api/auth/github/callback", publicOrigin).toString();
  const oauthBase = githubBase(env, "GITHUB_OAUTH_BASE", "https://github.com");
  let tokenResponse;
  try {
    tokenResponse = await fetch(oauthBase + "/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "alist-wishes"
      },
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: callbackUrl
      }).toString()
    });
  } catch (error) {
    return json({ error: "oauth_unreachable" }, 502);
  }
  let tokenData = null;
  try {
    tokenData = await tokenResponse.json();
  } catch (error) {
    tokenData = null;
  }
  if (!tokenResponse.ok || !tokenData || !tokenData.access_token) {
    return json({ error: "oauth_failed" }, 502);
  }

  const apiBase = githubBase(env, "GITHUB_API_BASE", "https://api.github.com");
  let userResponse;
  try {
    userResponse = await fetch(apiBase + "/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + tokenData.access_token,
        "User-Agent": "alist-wishes",
        "X-GitHub-Api-Version": "2022-11-28"
      }
    });
  } catch (error) {
    return json({ error: "github_unreachable" }, 502);
  }
  let githubUser = null;
  try {
    githubUser = await userResponse.json();
  } catch (error) {
    githubUser = null;
  }
  if (!userResponse.ok || !githubUser || !githubUser.id || !githubUser.login) {
    return json({ error: "github_user_failed" }, 502);
  }

  const user = {
    id: String(githubUser.id),
    login: String(githubUser.login).slice(0, 60),
    name: String(githubUser.name || githubUser.login).slice(0, 80),
    avatar: safeAvatar(githubUser.avatar_url)
  };
  const authCode = randomToken(24);
  await createAuthCode(env.DB, authCode, user, now + AUTH_CODE_TTL_MS);
  const redirectUrl = new URL(returnUrl);
  redirectUrl.searchParams.set("wish_auth", authCode);
  return Response.redirect(redirectUrl.toString(), 302);
}

async function handleAuthExchange(request, env, now) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const body = await readJson(request);
  const code = body && typeof body.code === "string" ? body.code : "";
  if (!code) return json({ error: "invalid_code" }, 400);
  const user = await consumeAuthCode(env.DB, code, now);
  if (!user) return json({ error: "invalid_code" }, 400);
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  await createSession(env.DB, tokenHash, user, now + SESSION_TTL_MS);
  return json({
    token,
    user: { login: user.login, name: user.name || user.login, avatar: user.avatar || null },
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString()
  });
}

async function handleLogout(request, env, now) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const auth = await requestSession(request, env, now);
  if (auth) await deleteSession(env.DB, auth.tokenHash);
  return new Response(null, { status: 204 });
}

async function route(request, env) {
  const url = new URL(request.url);
  const now = Date.now();

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (url.pathname === "/" && request.method === "GET") {
    return json({
      name: "ALIST Wishes API",
      endpoints: [
        "GET /api/wishes",
        "POST /api/wishes",
        "GET /api/me",
        "GET /api/auth/github",
        "GET /api/auth/github/callback",
        "POST /api/auth/exchange",
        "POST /api/auth/logout"
      ]
    });
  }
  if (url.pathname === "/api/wishes") {
    if (request.method === "POST") return handleCreateWish(request, env, now);
    return handleWishes(request, env, now);
  }
  if (url.pathname === "/api/me") return handleMe(request, env, now);
  if (url.pathname === "/api/auth/github") return handleStartAuth(request, env, now);
  if (url.pathname === "/api/auth/github/callback") return handleAuthCallback(request, env, now);
  if (url.pathname === "/api/auth/exchange") return handleAuthExchange(request, env, now);
  if (url.pathname === "/api/auth/logout") return handleLogout(request, env, now);
  return json({ error: "not_found" }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const now = Date.now();
    try {
      if (request.method === "GET" && new URL(request.url).pathname === "/api/wishes" && ctx && ctx.waitUntil) {
        ctx.waitUntil(cleanupExpired(env.DB, now).catch(() => {}));
      }
      const response = await route(request, env);
      return withCors(response, request, env);
    } catch (error) {
      console.error("wishes worker error", error && error.stack ? error.stack : error);
      return withCors(json({ error: "internal_error" }, 500), request, env);
    }
  }
};
