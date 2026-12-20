-- +goose Up
ALTER TABLE overlays DROP CONSTRAINT ck_overlay_style_enum;
ALTER TABLE overlays
    ADD CONSTRAINT ck_overlay_style_enum CHECK (overlay_style IN (
        'old', 'new', 'minimal', 'new_v2', 'session', 'history', 'form',
        'last_match', 'ticker', 'rank_goal', 'alerts',
        'chip', 'corner_tag', 'vertical_totem', 'pure_type', 'pixel_badge',
        'vct_lower_third', 'tactical_bracket', 'split_capsule', 'broadcast_ticker',
        'match_scorestrip', 'radial_gauge', 'road_to_next_tier', 'rr_sparkline',
        'session_grid', 'peak_vs_now', 'frost_glass', 'cam_frame_bar', 'agent_card',
        'delta_split', 'act_triangle',
        'map_winrate_strip', 'agent_role_badge', 'dual_team_scoreboard'
    ));
