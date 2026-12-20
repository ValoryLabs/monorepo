-- +goose Up
ALTER TABLE overlays
    ADD COLUMN disabled_blur boolean NOT NULL DEFAULT false,
    ADD COLUMN disabled_shadow boolean NOT NULL DEFAULT false;
