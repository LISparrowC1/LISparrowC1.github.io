-- Run once on the existing 2026 D1 database before deploying the reply-capable Pages backend.
ALTER TABLE wishes ADD COLUMN reply_text TEXT;
ALTER TABLE wishes ADD COLUMN reply_at INTEGER;
