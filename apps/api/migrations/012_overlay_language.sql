-- +goose Up
ALTER TABLE overlays
    ADD COLUMN overlay_language varchar(10) NOT NULL DEFAULT 'auto' CHECK (overlay_language IN (
        'auto', 'en', 'ru', 'es', 'de'
    ));
