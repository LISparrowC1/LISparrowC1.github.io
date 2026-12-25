-- Run once on the existing 2026 D1 database before deploying the v2 Worker.
ALTER TABLE wishes ADD COLUMN kind TEXT NOT NULL DEFAULT 'ornament';
ALTER TABLE wishes ADD COLUMN color TEXT NOT NULL DEFAULT 'red';
ALTER TABLE wishes ADD COLUMN actor_key TEXT NOT NULL DEFAULT '';
ALTER TABLE wishes ADD COLUMN image_mime TEXT;
ALTER TABLE wishes ADD COLUMN image_data BLOB;
ALTER TABLE wishes ADD COLUMN image_width INTEGER;
ALTER TABLE wishes ADD COLUMN image_height INTEGER;
ALTER TABLE wishes ADD COLUMN delete_token_hash TEXT;

UPDATE wishes
SET actor_key = CASE
  WHEN provider = 'github' THEN 'github:' || provider_id
  ELSE provider || ':' || provider_id
END
WHERE actor_key = '';

-- Keep the launch test wishes and the two wishes left by visitors.
UPDATE wishes SET kind = 'ornament', color = 'red' WHERE id = '275aa9f8-f3a0-4eb1-8c9c-74b8e84cfac2';
UPDATE wishes SET kind = 'ornament', color = 'gold' WHERE id = '08b1d9e2-122f-4813-8a11-8f5f2fed7188';
UPDATE wishes SET kind = 'gift', color = 'red' WHERE id = 'c2e7cb83-3cd5-4cdc-8df6-dec206f6b0ac';
UPDATE wishes SET kind = 'ornament', color = 'pink' WHERE id = 'c65ba3bc-019e-45ae-b39d-a03515d6e942';
UPDATE wishes SET kind = 'gift', color = 'green' WHERE id = 'a5d1e415-7d3c-41d1-a262-c0d6f41cf7ee';

CREATE INDEX IF NOT EXISTS idx_wishes_actor ON wishes(actor_key, created_at);
