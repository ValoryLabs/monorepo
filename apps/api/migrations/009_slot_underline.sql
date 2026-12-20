-- +goose Up
ALTER TABLE overlays
    ADD COLUMN disabled_slot_underline boolean NOT NULL DEFAULT false;
