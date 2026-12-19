// Package model contains the GORM models mirroring the existing PostgreSQL
// schema previously managed by the SQLAlchemy models. Table names, column
// names, defaults, constraints and indexes are reproduced exactly; no
// gorm.Model embedding (no soft deletes, no surrogate uint64 IDs).
package model

import (
	"time"

	"github.com/google/uuid"
)

// User mirrors the `users` table.
type User struct {
	ID                int64     `gorm:"column:id;primaryKey;autoIncrement" json:"id"`
	Username          string    `gorm:"column:username;type:varchar(50);not null;unique;index:ix_users_username" json:"username"`
	BroadcasterType   *string   `gorm:"column:broadcaster_type;type:varchar(50)" json:"broadcaster_type"`
	AvatarURL         *string   `gorm:"column:avatar_url;type:varchar(500)" json:"avatar_url"`
	TwitchID          *string   `gorm:"column:twitch_id;type:varchar(100);unique;index:uq_users_twitch_id" json:"twitch_id"`
	TwitchDisplayName *string   `gorm:"column:twitch_display_name;type:varchar(100)" json:"twitch_display_name"`
	RiotID            *string   `gorm:"column:riot_id;type:varchar(100)" json:"riot_id"`
	HdevAPIKey        *string   `gorm:"column:hdev_api_key;type:varchar(200)" json:"hdev_api_key"`
	CreatedAt         time.Time `gorm:"column:created_at;not null" json:"created_at"`
	UpdatedAt         time.Time `gorm:"column:updated_at;not null" json:"updated_at"`
	Overlays          []Overlay `gorm:"foreignKey:UserID;references:ID;constraint:OnDelete:CASCADE" json:"overlays,omitempty"`
}

// TableName returns the table name used by the previous backend.
func (User) TableName() string { return "users" }

// Overlay mirrors the `overlays` table. The primary key is a UUID generated
// application-side.
type Overlay struct {
	ID uuid.UUID `gorm:"column:id;type:uuid;primaryKey" json:"id"`

	UserID int64 `gorm:"column:user_id;not null;uniqueIndex:uq_overlays_user_id" json:"user_id"`

	// OverlayType is the overlay category (valorant today; spotify, fortnite,
	// pubg later). OverlayStyle is the style preset within one category.
	OverlayType string `gorm:"column:overlay_type;type:varchar(20);not null;default:'valorant'" json:"overlay_type"`

	GoalTier     int    `gorm:"column:goal_tier;not null;default:24" json:"goal_tier"`
	TickerMask   int    `gorm:"column:ticker_mask;not null;default:31" json:"ticker_mask"`
	OverlayStyle string `gorm:"column:overlay_style;type:varchar(20);not null;default:'old'" json:"overlay_style"`

	BackgroundColor            string `gorm:"column:background_color;type:varchar(9);not null;default:'#07090E'" json:"background_color"`
	DisabledBackground         bool   `gorm:"column:disabled_background;not null;default:false" json:"disabled_background"`
	DisabledBorder             bool   `gorm:"column:disabled_border;not null;default:false" json:"disabled_border"`
	DisabledBackgroundGradient bool   `gorm:"column:disabled_background_gradient;not null;default:false" json:"disabled_background_gradient"`
	DisabledGlowEffect         bool   `gorm:"column:disabled_glow_effect;not null;default:false" json:"disabled_glow_effect"`
	DisabledPeakRankIcon       bool   `gorm:"column:disabled_peak_rank_icon;not null;default:false" json:"disabled_peak_rank_icon"`
	DisabledLeaderboardPlace   bool   `gorm:"column:disabled_leaderboard_place;not null;default:false" json:"disabled_leaderboard_place"`
	DisabledPeakRR             bool   `gorm:"column:disabled_peak_rr;not null;default:false" json:"disabled_peak_rr"`

	TextColor    string `gorm:"column:text_color;type:varchar(9);not null;default:'#f2f2f2'" json:"text_color"`
	PrimaryColor string `gorm:"column:primary_color;type:varchar(9);not null;default:'#f2f2f2'" json:"primary_color"`
	OverlayFont  string `gorm:"column:overlay_font;type:varchar(50);not null;default:'Inter'" json:"overlay_font"`

	WinColor  string `gorm:"column:win_color;type:varchar(9);not null;default:'#00FFE3'" json:"win_color"`
	LoseColor string `gorm:"column:lose_color;type:varchar(9);not null;default:'#FF7986'" json:"lose_color"`

	DisabledWinLose         bool `gorm:"column:disabled_win_lose;not null;default:false" json:"disabled_win_lose"`
	DisabledLastMatchPoints bool `gorm:"column:disabled_last_match_points;not null;default:false" json:"disabled_last_match_points"`

	DisabledProgress bool   `gorm:"column:disabled_progress;not null;default:false" json:"disabled_progress"`
	ProgressColor    string `gorm:"column:progress_color;type:varchar(9);not null;default:'#00FFE3'" json:"progress_color"`
	ProgressBgColor  string `gorm:"column:progress_bg_color;type:varchar(9);not null;default:'#f2f2f2'" json:"progress_bg_color"`

	IsActive bool `gorm:"column:is_active;not null;default:true" json:"is_active"`

	CreatedAt time.Time `gorm:"column:created_at;not null" json:"created_at"`
	UpdatedAt time.Time `gorm:"column:updated_at;not null" json:"updated_at"`
}

// TableName returns the table name used by the previous backend.
func (Overlay) TableName() string { return "overlays" }
