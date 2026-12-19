-- +goose Up
-- Keep six-digit colors for overlays that use preset-specific opacity.
ALTER TABLE overlays
    DROP CONSTRAINT ck_overlay_background_color_hex,
    DROP CONSTRAINT ck_overlay_text_color_hex,
    DROP CONSTRAINT ck_overlay_primary_color_hex,
    DROP CONSTRAINT ck_overlay_win_color_hex,
    DROP CONSTRAINT ck_overlay_lose_color_hex,
    DROP CONSTRAINT ck_overlay_progress_color_hex,
    DROP CONSTRAINT ck_overlay_progress_bg_color_hex,
    ALTER COLUMN background_color TYPE varchar(9),
    ALTER COLUMN text_color TYPE varchar(9),
    ALTER COLUMN primary_color TYPE varchar(9),
    ALTER COLUMN win_color TYPE varchar(9),
    ALTER COLUMN lose_color TYPE varchar(9),
    ALTER COLUMN progress_color TYPE varchar(9),
    ALTER COLUMN progress_bg_color TYPE varchar(9),
    ADD CONSTRAINT ck_overlay_background_color_hex CHECK (background_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
    ADD CONSTRAINT ck_overlay_text_color_hex CHECK (text_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
    ADD CONSTRAINT ck_overlay_primary_color_hex CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
    ADD CONSTRAINT ck_overlay_win_color_hex CHECK (win_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
    ADD CONSTRAINT ck_overlay_lose_color_hex CHECK (lose_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
    ADD CONSTRAINT ck_overlay_progress_color_hex CHECK (progress_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$'),
    ADD CONSTRAINT ck_overlay_progress_bg_color_hex CHECK (progress_bg_color ~ '^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$');
