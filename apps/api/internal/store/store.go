// Package store provides PostgreSQL access through GORM, the baseline schema
// migration and the Redis cache layer with the same degrade-gracefully
// semantics as the previous DAO layer.
package store

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/config"
	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
)

// Store wraps the database connection and the optional Redis cache.
type Store struct {
	DB  *gorm.DB
	rdb cache.Client
	cfg config.Config
	log *slog.Logger
}

// Open connects to PostgreSQL.
func Open(ctx context.Context, cfg config.Config, rdb cache.Client, log *slog.Logger) (*Store, error) {
	if log == nil {
		log = slog.Default()
	}
	db, err := gorm.Open(postgres.Open(cfg.DatabaseDSN()), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		return nil, fmt.Errorf("open database: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("acquire database handle: %w", err)
	}
	// Mirror the previous pool sizing (20 + 10 overflow).
	sqlDB.SetMaxOpenConns(30)
	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetConnMaxLifetime(time.Hour)

	// Fail fast if the server is unreachable at startup.
	pingCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	if err := sqlDB.PingContext(pingCtx); err != nil {
		_ = sqlDB.Close()
		return nil, fmt.Errorf("ping database: %w", err)
	}

	return &Store{DB: db, rdb: rdb, cfg: cfg, log: log}, nil
}

// Close releases the database connection.
func (s *Store) Close() error {
	if s == nil || s.DB == nil {
		return nil
	}
	sqlDB, err := s.DB.DB()
	if err != nil {
		return err
	}
	return sqlDB.Close()
}

// Migrate applies the baseline SQL transactionally under an advisory lock.
// It never drops, truncates or rewrites existing tables or data; an existing
// schema that diverges from the expected columns is reported as an error.
func (s *Store) Migrate(ctx context.Context, baselineSQL string) error {
	return s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// Serialize concurrent migrations across processes.
		if err := tx.Exec("SELECT pg_advisory_xact_lock(hashtext('valory-go-migrate'))").Error; err != nil {
			return fmt.Errorf("acquire advisory lock: %w", err)
		}

		if err := tx.Exec(baselineSQL).Error; err != nil {
			return fmt.Errorf("apply baseline schema: %w", err)
		}

		if err := verifySchema(tx); err != nil {
			return fmt.Errorf("schema verification failed (no data was changed): %w", err)
		}
		return nil
	})
}

// expectedColumn describes a required column and its acceptable shape.
type expectedColumn struct {
	table      string
	name       string
	dataType   string // PostgreSQL data_type value
	varcharLen int    // >0 requires character_maximum_length to match
	notNull    bool
	serial     bool // column_default must be a sequence nextval
}

func buildExpectedColumns() []expectedColumn {
	tnn := true
	tnt := false
	cols := []expectedColumn{
		{"users", "id", "integer", 0, tnn, true},
		{"users", "username", "character varying", 50, tnn, false},
		{"users", "broadcaster_type", "character varying", 50, tnt, false},
		{"users", "avatar_url", "character varying", 500, tnt, false},
		{"users", "twitch_id", "character varying", 100, tnt, false},
		{"users", "twitch_display_name", "character varying", 100, tnt, false},
		{"users", "riot_id", "character varying", 100, tnt, false},
		{"users", "hdev_api_key", "character varying", 200, tnt, false},
		{"users", "is_active", "boolean", 0, tnn, false},
		{"users", "created_at", "timestamp with time zone", 0, tnn, false},
		{"users", "updated_at", "timestamp with time zone", 0, tnn, false},
		{"overlays", "id", "uuid", 0, tnn, false},
		{"overlays", "user_id", "integer", 0, tnn, false},
		{"overlays", "overlay_type", "character varying", 20, tnn, false},
		{"overlays", "overlay_style", "character varying", 20, tnn, false},
		{"overlays", "background_color", "character varying", 7, tnn, false},
		{"overlays", "disabled_background", "boolean", 0, tnn, false},
		{"overlays", "disabled_border", "boolean", 0, tnn, false},
		{"overlays", "disabled_background_gradient", "boolean", 0, tnn, false},
		{"overlays", "disabled_glow_effect", "boolean", 0, tnn, false},
		{"overlays", "disabled_peak_rank_icon", "boolean", 0, tnn, false},
		{"overlays", "disabled_leaderboard_place", "boolean", 0, tnn, false},
		{"overlays", "disabled_peak_rr", "boolean", 0, tnn, false},
		{"overlays", "text_color", "character varying", 7, tnn, false},
		{"overlays", "primary_color", "character varying", 7, tnn, false},
		{"overlays", "overlay_font", "character varying", 50, tnn, false},
		{"overlays", "win_color", "character varying", 7, tnn, false},
		{"overlays", "lose_color", "character varying", 7, tnn, false},
		{"overlays", "disabled_win_lose", "boolean", 0, tnn, false},
		{"overlays", "disabled_last_match_points", "boolean", 0, tnn, false},
		{"overlays", "disabled_progress", "boolean", 0, tnn, false},
		{"overlays", "progress_color", "character varying", 7, tnn, false},
		{"overlays", "progress_bg_color", "character varying", 7, tnn, false},
		{"overlays", "is_active", "boolean", 0, tnn, false},
		{"overlays", "created_at", "timestamp with time zone", 0, tnn, false},
		{"overlays", "updated_at", "timestamp with time zone", 0, tnn, false},
	}
	return cols
}

// requiredConstraints must exist by name on the expected table.
var requiredConstraints = map[string]string{ // constraint name -> table
	"users_pkey":                   "users",
	"uq_users_twitch_id":           "users",
	"ck_users_username_format":     "users",
	"ck_users_avatar_url_format":   "users",
	"overlays_pkey":                "overlays",
	"fk_overlays_user_id_users":    "overlays",
	"ck_overlay_style_enum":        "overlays",
	"ck_overlay_background_color_hex": "overlays",
	"ck_overlay_text_color_hex":    "overlays",
	"ck_overlay_primary_color_hex": "overlays",
	"ck_overlay_win_color_hex":     "overlays",
	"ck_overlay_lose_color_hex":    "overlays",
	"ck_overlay_progress_color_hex": "overlays",
	"ck_overlay_progress_bg_color_hex": "overlays",
	"ck_overlay_font_format":       "overlays",
}

// requiredIndexes must exist by name.
var requiredIndexes = []string{
	"ix_users_username",
	"ix_users_active_created",
	"ix_users_twitch_lookup",
	"ix_overlays_user_id",
	"ix_overlays_user_active",
	"ix_overlays_style_created",
	"ix_overlays_updated_desc",
}

// verifySchema checks that both tables exist with the expected columns,
// constraints and indexes. Missing tables or columns are fine only if the
// baseline just created them; any divergence in an existing schema is
// reported without touching data.
func verifySchema(tx *gorm.DB) error {
	var problems []string

	// Column checks.
	for _, col := range buildExpectedColumns() {
		var (
			dataType   string
			charMaxLen *int
			nullable   string
			columnDef  *string
		)
		err := tx.Raw(
			`SELECT data_type, character_maximum_length, is_nullable, column_default
			   FROM information_schema.columns
			  WHERE table_schema = current_schema() AND table_name = ? AND column_name = ?`,
			col.table, col.name,
		).Row().Scan(&dataType, &charMaxLen, &nullable, &columnDef)
		if errors.Is(err, gorm.ErrRecordNotFound) || dataType == "" {
			problems = append(problems, fmt.Sprintf("%s.%s: column is missing", col.table, col.name))
			continue
		}
		if err != nil {
			// gorm Raw().Row().Scan returns sql.ErrNoRows wrapped; detect by message.
			if strings.Contains(err.Error(), "no rows in result set") {
				problems = append(problems, fmt.Sprintf("%s.%s: column is missing", col.table, col.name))
				continue
			}
			return err
		}
		if dataType != col.dataType {
			problems = append(problems, fmt.Sprintf("%s.%s: type is %s, expected %s", col.table, col.name, dataType, col.dataType))
			continue
		}
		if col.varcharLen > 0 && (charMaxLen == nil || *charMaxLen != col.varcharLen) {
			problems = append(problems, fmt.Sprintf("%s.%s: varchar length mismatch", col.table, col.name))
			continue
		}
		wantNullable := !col.notNull
		gotNullable := nullable == "YES"
		if gotNullable != wantNullable {
			problems = append(problems, fmt.Sprintf("%s.%s: nullability mismatch", col.table, col.name))
			continue
		}
		if col.serial && (columnDef == nil || !strings.Contains(*columnDef, "nextval(")) {
			problems = append(problems, fmt.Sprintf("%s.%s: expected serial identity default", col.table, col.name))
		}
	}

	// Constraint checks.
	for name, table := range requiredConstraints {
		var count int64
		if err := tx.Raw(
			`SELECT count(*) FROM pg_constraint c
			   JOIN pg_class t ON t.oid = c.conrelid
			   JOIN pg_namespace n ON n.oid = t.relnamespace
			  WHERE c.conname = ? AND t.relname = ? AND n.nspname = current_schema()`,
			name, table,
		).Scan(&count).Error; err != nil {
			return err
		}
		if count == 0 {
			problems = append(problems, fmt.Sprintf("%s: constraint %s is missing", table, name))
		}
	}

	// Index checks.
	for _, name := range requiredIndexes {
		var count int64
		if err := tx.Raw(
			`SELECT count(*) FROM pg_indexes
			  WHERE schemaname = current_schema() AND indexname = ?`,
			name,
		).Scan(&count).Error; err != nil {
			return err
		}
		if count == 0 {
			problems = append(problems, fmt.Sprintf("index %s is missing", name))
		}
	}

	if len(problems) > 0 {
		return fmt.Errorf("existing schema does not match the expected baseline:\n  - %s", strings.Join(problems, "\n  - "))
	}
	return nil
}

// EnsureTables reports a missing baseline schema so operators run the migrate
// command; it performs no writes.
func (s *Store) EnsureTables(ctx context.Context) error {
	for _, table := range []string{"users", "overlays"} {
		var count int64
		err := s.DB.WithContext(ctx).Raw(
			`SELECT count(*) FROM information_schema.tables
			  WHERE table_schema = current_schema() AND table_name = ?`,
			table,
		).Scan(&count).Error
		if err != nil {
			return err
		}
		if count == 0 {
			return fmt.Errorf("database schema is not initialized: table %q is missing; run the migrate command first", table)
		}
	}
	return nil
}

// DefaultOverlay returns the default overlay configuration created for new users.
func DefaultOverlay(userID int64) *model.Overlay {
	return &model.Overlay{UserID: userID}
}
