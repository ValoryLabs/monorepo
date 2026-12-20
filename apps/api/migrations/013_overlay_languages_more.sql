-- +goose Up
ALTER TABLE overlays DROP CONSTRAINT IF EXISTS overlays_overlay_language_check;
ALTER TABLE overlays
    ADD CONSTRAINT overlays_overlay_language_check CHECK (overlay_language IN (
        'auto', 'en', 'ru', 'es', 'de', 'pt', 'fr', 'tr', 'zh', 'ja', 'ko'
    ));
