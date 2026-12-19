-- +goose Up
-- +goose StatementBegin
-- Refuse ambiguous existing data instead of discarding a public overlay URL.
DO $$
BEGIN
    IF EXISTS (SELECT user_id FROM overlays GROUP BY user_id HAVING count(*) > 1) THEN
        RAISE EXCEPTION 'Multiple overlays per user: resolve duplicates before migrating'
            USING HINT = 'SELECT user_id, array_agg(id) FROM overlays GROUP BY user_id HAVING count(*) > 1';
    END IF;
    IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid = 'overlays'::regclass
                   AND conname = 'ck_overlay_type_enum') THEN
        ALTER TABLE overlays ADD CONSTRAINT ck_overlay_type_enum CHECK (overlay_type IN ('valorant'));
    END IF;
END $$;
-- +goose StatementEnd

CREATE UNIQUE INDEX IF NOT EXISTS uq_overlays_user_id ON overlays (user_id);
DROP INDEX IF EXISTS ix_overlays_user_id;
ALTER TABLE users DROP COLUMN IF EXISTS is_active;
