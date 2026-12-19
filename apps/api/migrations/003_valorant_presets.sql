-- +goose Up
ALTER TABLE overlays DROP CONSTRAINT ck_overlay_style_enum;
ALTER TABLE overlays
    ADD CONSTRAINT ck_overlay_style_enum CHECK (overlay_style IN (
        'old', 'new', 'minimal', 'new_v2', 'session', 'history', 'form',
        'last_match', 'ticker', 'rank_goal', 'alerts'
    )),
    ADD COLUMN goal_tier integer NOT NULL DEFAULT 24 CHECK (goal_tier BETWEEN 3 AND 27),
    ADD COLUMN ticker_mask integer NOT NULL DEFAULT 31 CHECK (ticker_mask BETWEEN 1 AND 31);
