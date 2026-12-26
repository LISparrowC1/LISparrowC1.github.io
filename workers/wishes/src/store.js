const SESSION_COLUMNS = "provider, provider_id, login, display_name, avatar_url, expires_at";

export async function listWishes(db) {
  const result = await db
    .prepare(
      "SELECT id, text, provider, provider_id, login, display_name, avatar_url, anonymous, created_at, kind, color, " +
        "image_mime, (image_data IS NOT NULL) AS has_image, reply_text, reply_at " +
        "FROM wishes ORDER BY created_at ASC, id ASC LIMIT 500"
    )
    .all();
  return result.results || [];
}

export async function getWish(db, id) {
  return db
    .prepare(
      "SELECT id, text, provider, provider_id, login, display_name, avatar_url, anonymous, created_at, kind, color, " +
        "image_mime, (image_data IS NOT NULL) AS has_image, reply_text, reply_at FROM wishes WHERE id = ?"
    )
    .bind(id)
    .first();
}

export async function countWishes(db) {
  const row = await db.prepare("SELECT COUNT(*) AS total FROM wishes").first();
  return Number((row && row.total) || 0);
}

export async function createState(db, state, returnUrl, expiresAt) {
  await db
    .prepare("INSERT INTO oauth_states (state, return_url, expires_at) VALUES (?, ?, ?)")
    .bind(state, returnUrl, expiresAt)
    .run();
}

export async function consumeState(db, state, now) {
  const row = await db
    .prepare("SELECT return_url, expires_at FROM oauth_states WHERE state = ?")
    .bind(state)
    .first();
  if (!row) return null;
  await db.prepare("DELETE FROM oauth_states WHERE state = ?").bind(state).run();
  if (Number(row.expires_at) <= now) return null;
  return row.return_url;
}

export async function createAuthCode(db, code, user, expiresAt) {
  await db
    .prepare("INSERT INTO auth_codes (code, user_json, expires_at) VALUES (?, ?, ?)")
    .bind(code, JSON.stringify(user), expiresAt)
    .run();
}

export async function consumeAuthCode(db, code, now) {
  const row = await db
    .prepare("SELECT user_json, expires_at FROM auth_codes WHERE code = ?")
    .bind(code)
    .first();
  if (!row) return null;
  await db.prepare("DELETE FROM auth_codes WHERE code = ?").bind(code).run();
  if (Number(row.expires_at) <= now) return null;
  try {
    return JSON.parse(row.user_json);
  } catch (error) {
    return null;
  }
}

export async function createSession(db, tokenHash, user, expiresAt) {
  await db
    .prepare(
      "INSERT INTO sessions (token_hash, provider, provider_id, login, display_name, avatar_url, expires_at) " +
        "VALUES (?, 'github', ?, ?, ?, ?, ?)"
    )
    .bind(
      tokenHash,
      String(user.id),
      user.login,
      user.name || user.login,
      user.avatar || null,
      expiresAt
    )
    .run();
}

export async function findSession(db, tokenHash, now) {
  const row = await db
    .prepare(
      "SELECT " +
        SESSION_COLUMNS +
        " FROM sessions WHERE token_hash = ? AND expires_at > ?"
    )
    .bind(tokenHash, now)
    .first();
  if (!row) return null;
  return {
    provider: row.provider,
    providerId: String(row.provider_id),
    login: row.login,
    name: row.display_name || row.login,
    avatar: row.avatar_url || null
  };
}

export async function deleteSession(db, tokenHash) {
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

export async function recentWishStats(db, actorKey, sinceMs) {
  const row = await db
    .prepare(
      "SELECT COUNT(*) AS count, MAX(created_at) AS last_at FROM wishes " +
        "WHERE actor_key = ? AND created_at >= ?"
    )
    .bind(actorKey, sinceMs)
    .first();
  return {
    recentCount: Number((row && row.count) || 0),
    lastAt: Number((row && row.last_at) || 0)
  };
}

export async function hasRecentDuplicate(db, actorKey, text, sinceMs) {
  const row = await db
    .prepare(
      "SELECT 1 AS found FROM wishes WHERE actor_key = ? AND text = ? AND created_at >= ? LIMIT 1"
    )
    .bind(actorKey, text, sinceMs)
    .first();
  return Boolean(row);
}

export async function insertWish(db, wish) {
  await db
    .prepare(
      "INSERT INTO wishes (id, text, provider, provider_id, login, display_name, avatar_url, anonymous, created_at, " +
        "kind, color, actor_key, image_mime, image_data, image_width, image_height, delete_token_hash) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(
      wish.id,
      wish.text,
      wish.provider,
      wish.providerId,
      wish.login,
      wish.name,
      wish.avatar,
      wish.anonymous ? 1 : 0,
      wish.createdAt,
      wish.kind,
      wish.color,
      wish.actorKey,
      wish.imageMime || null,
      wish.imageData || null,
      wish.imageWidth || null,
      wish.imageHeight || null,
      wish.deleteTokenHash || null
    )
    .run();
}

export async function findWishMeta(db, id) {
  return db
    .prepare(
      "SELECT id, provider, provider_id, anonymous, delete_token_hash FROM wishes WHERE id = ?"
    )
    .bind(id)
    .first();
}

export async function getWishImage(db, id) {
  return db
    .prepare("SELECT image_data, image_mime FROM wishes WHERE id = ?")
    .bind(id)
    .first();
}

export async function deleteWish(db, id) {
  await db.prepare("DELETE FROM wishes WHERE id = ?").bind(id).run();
}

export async function setWishReply(db, id, text, replyAt) {
  await db
    .prepare("UPDATE wishes SET reply_text = ?, reply_at = ? WHERE id = ?")
    .bind(text, replyAt, id)
    .run();
}

export async function cleanupExpired(db, now) {
  await db.prepare("DELETE FROM oauth_states WHERE expires_at <= ?").bind(now).run();
  await db.prepare("DELETE FROM auth_codes WHERE expires_at <= ?").bind(now).run();
  await db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now).run();
}
