CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  login TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  anonymous INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'ornament',
  color TEXT NOT NULL DEFAULT 'red',
  actor_key TEXT NOT NULL DEFAULT '',
  image_mime TEXT,
  image_data BLOB,
  image_width INTEGER,
  image_height INTEGER,
  delete_token_hash TEXT,
  reply_text TEXT,
  reply_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_wishes_created ON wishes(created_at, id);
CREATE INDEX IF NOT EXISTS idx_wishes_actor ON wishes(actor_key, created_at);

CREATE TABLE IF NOT EXISTS oauth_states (
  state TEXT PRIMARY KEY,
  return_url TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_codes (
  code TEXT PRIMARY KEY,
  user_json TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  login TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
