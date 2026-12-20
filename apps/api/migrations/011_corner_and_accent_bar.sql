-- +goose Up
ALTER TABLE overlays
    ADD COLUMN corner_position varchar(20) NOT NULL DEFAULT 'top_right' CHECK (corner_position IN (
        'top_right', 'top_left', 'bottom_right', 'bottom_left', 'none'
    )),
    ADD COLUMN disabled_accent_bar boolean NOT NULL DEFAULT false;
