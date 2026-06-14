-- Phase F: accountability trail. Matches the audit_log model in
-- packages/db/prisma/schema.prisma. Run on prod before/with the next deploy
-- (or `cd packages/db && prisma db push`). Idempotent.
CREATE TABLE IF NOT EXISTS audit_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id    uuid,
  user_email varchar(255),
  action     varchar(50) NOT NULL,
  entity     varchar(50) NOT NULL,
  entity_id  uuid,
  summary    text,
  metadata   json
);
CREATE INDEX IF NOT EXISTS audit_log_created_at_idx ON audit_log (created_at);
CREATE INDEX IF NOT EXISTS audit_log_entity_entity_id_idx ON audit_log (entity, entity_id);
