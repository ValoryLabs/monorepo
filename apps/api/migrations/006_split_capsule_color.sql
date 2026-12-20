-- +goose Up
ALTER TABLE overlays
    ADD COLUMN capsule_color_mode varchar(20) NOT NULL DEFAULT 'static' CHECK (capsule_color_mode IN (
        'static', 'rank', 'accent', 'last_match', 'session', 'streak', 'agent'
    )),
    ADD COLUMN capsule_color varchar(9) NOT NULL DEFAULT '#f4f4f6' CHECK (capsule_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$');
