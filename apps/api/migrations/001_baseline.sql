-- 001_baseline.sql
-- Full schema previously produced by the SQLAlchemy models (apps/api/app/models).
-- Idempotent: CREATE ... IF NOT EXISTS. Never drops, truncates or rewrites
-- existing tables, rows or identifiers.

CREATE TABLE IF NOT EXISTS users (
    id                  serial       NOT NULL,
    username            varchar(50)  NOT NULL,
    broadcaster_type    varchar(50)  NULL,
    avatar_url          varchar(500) NULL,
    twitch_id           varchar(100) NULL,
    twitch_display_name varchar(100) NULL,
    riot_id             varchar(100) NULL,
    hdev_api_key        varchar(200) NULL,
    is_active           boolean      NOT NULL DEFAULT true,
    created_at          timestamptz  NOT NULL DEFAULT now(),
    updated_at          timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT uq_users_twitch_id UNIQUE (twitch_id),
    CONSTRAINT ck_users_username_format
        CHECK (length(username) >= 3 AND username ~ '^[a-zA-Z0-9_-]+$'),
    CONSTRAINT ck_users_avatar_url_format
        CHECK (avatar_url IS NULL OR avatar_url ~ '^https?://')
);

CREATE INDEX IF NOT EXISTS ix_users_username ON users USING btree (username);
CREATE INDEX IF NOT EXISTS ix_users_active_created ON users USING btree (is_active, created_at);
CREATE INDEX IF NOT EXISTS ix_users_twitch_lookup ON users USING btree (twitch_id, twitch_display_name);

COMMENT ON TABLE users IS 'Users of the VALORY.SU application';
COMMENT ON COLUMN users.id IS 'Unique identifier for the user';
COMMENT ON COLUMN users.username IS 'Unique username for application login';
COMMENT ON COLUMN users.is_active IS 'Account status flag - False for suspended/deleted accounts';
COMMENT ON COLUMN users.created_at IS 'Account creation timestamp';
COMMENT ON COLUMN users.updated_at IS 'Last account modification timestamp';

CREATE TABLE IF NOT EXISTS overlays (
    id                             uuid         NOT NULL,
    user_id                        integer      NOT NULL,
    overlay_type                   varchar(20)  NOT NULL DEFAULT 'valorant',
    overlay_style                  varchar(20)  NOT NULL DEFAULT 'old',
    background_color               varchar(7)   NOT NULL DEFAULT '#07090E',
    disabled_background            boolean      NOT NULL DEFAULT false,
    disabled_border                boolean      NOT NULL DEFAULT false,
    disabled_background_gradient   boolean      NOT NULL DEFAULT false,
    disabled_glow_effect           boolean      NOT NULL DEFAULT false,
    disabled_peak_rank_icon        boolean      NOT NULL DEFAULT false,
    disabled_leaderboard_place     boolean      NOT NULL DEFAULT false,
    disabled_peak_rr               boolean      NOT NULL DEFAULT false,
    text_color                     varchar(7)   NOT NULL DEFAULT '#f2f2f2',
    primary_color                  varchar(7)   NOT NULL DEFAULT '#f2f2f2',
    overlay_font                   varchar(50)  NOT NULL DEFAULT 'Inter',
    win_color                      varchar(7)   NOT NULL DEFAULT '#00FFE3',
    lose_color                     varchar(7)   NOT NULL DEFAULT '#FF7986',
    disabled_win_lose              boolean      NOT NULL DEFAULT false,
    disabled_last_match_points     boolean      NOT NULL DEFAULT false,
    disabled_progress              boolean      NOT NULL DEFAULT false,
    progress_color                 varchar(7)   NOT NULL DEFAULT '#00FFE3',
    progress_bg_color              varchar(7)   NOT NULL DEFAULT '#f2f2f2',
    is_active                      boolean      NOT NULL DEFAULT true,
    created_at                     timestamptz  NOT NULL DEFAULT now(),
    updated_at                     timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT overlays_pkey PRIMARY KEY (id),
    CONSTRAINT fk_overlays_user_id_users
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_overlay_style_enum
        CHECK (overlay_style IN ('old', 'new', 'minimal', 'new_v2')),
    CONSTRAINT ck_overlay_background_color_hex
        CHECK (background_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_text_color_hex
        CHECK (text_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_primary_color_hex
        CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_win_color_hex
        CHECK (win_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_lose_color_hex
        CHECK (lose_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_progress_color_hex
        CHECK (progress_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_progress_bg_color_hex
        CHECK (progress_bg_color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT ck_overlay_font_format
        CHECK (overlay_font ~ '^[a-zA-Z0-9\s-]+$' AND length(overlay_font) >= 2),
    CONSTRAINT ck_overlay_type_enum
        CHECK (overlay_type IN ('valorant'))
);

-- Databases created before overlay_type existed get the column here; fresh
-- databases already have it from the CREATE TABLE above.
ALTER TABLE overlays ADD COLUMN IF NOT EXISTS overlay_type varchar(20) NOT NULL DEFAULT 'valorant';

CREATE INDEX IF NOT EXISTS ix_overlays_user_id ON overlays USING btree (user_id);
CREATE INDEX IF NOT EXISTS ix_overlays_user_active ON overlays USING btree (user_id, is_active);
CREATE INDEX IF NOT EXISTS ix_overlays_style_created ON overlays USING btree (overlay_style, created_at);
CREATE INDEX IF NOT EXISTS ix_overlays_updated_desc ON overlays USING btree (updated_at DESC);

COMMENT ON TABLE overlays IS 'Streaming overlay configurations with visual and functional settings';
