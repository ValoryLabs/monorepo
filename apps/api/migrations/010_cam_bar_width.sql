-- +goose Up
ALTER TABLE overlays
    ADD COLUMN cam_bar_width integer NOT NULL DEFAULT 360 CHECK (cam_bar_width BETWEEN 240 AND 800);
