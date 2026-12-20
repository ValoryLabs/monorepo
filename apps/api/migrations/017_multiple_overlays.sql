-- +goose Up
-- +goose StatementBegin
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'uq_overlays_user_id' AND conrelid = to_regclass('overlays')
    ) THEN
        ALTER TABLE overlays DROP CONSTRAINT uq_overlays_user_id;
    END IF;
END $$;
-- +goose StatementEnd
DROP INDEX IF EXISTS uq_overlays_user_id;
CREATE INDEX IF NOT EXISTS ix_overlays_user_id ON overlays (user_id);

ALTER TABLE overlays
    ADD COLUMN IF NOT EXISTS name varchar(60) NOT NULL DEFAULT 'Main';
