-- +goose Up
ALTER TABLE overlays
    ADD COLUMN auto_accent_mode varchar(20) NOT NULL DEFAULT 'off' CHECK (auto_accent_mode IN (
        'off', 'rank', 'agent'
    )),
    ADD COLUMN animations_enabled boolean NOT NULL DEFAULT true,
    ADD COLUMN disabled_shield_indicator boolean NOT NULL DEFAULT false;
