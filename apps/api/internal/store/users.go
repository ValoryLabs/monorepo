package store

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"
	"gorm.io/gorm"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
)

// Cache TTLs: the previous DAO layer effectively used 300s for users (its
// lowercase settings lookup fell back to 300s) and 1800s for overlays.
const (
	userCacheTTL    = 300 * time.Second
	overlayCacheTTL = 1800 * time.Second
)

// Cache key namespace. Versioned so stale entries from the Python DAO layer
// (different serialization) are never read.
func userCacheKeyByID(id int64) string          { return fmt.Sprintf("valory:go:v1:user:id:%d", id) }
func userCacheKeyByTwitch(twitchID string) string {
	return "valory:go:v1:user:twitch:" + twitchID
}
func overlayCacheKeyByID(id uuid.UUID) string { return "valory:go:v1:overlay:id:" + id.String() }
func overlayCacheKeyByUser(userID int64) string {
	return fmt.Sprintf("valory:go:v1:overlay:user:%d", userID)
}

// TwitchUser carries the fields needed to create a local account from the
// Twitch /helix/users response.
type TwitchUser struct {
	ID               string
	Login            string
	ProfileImageURL  string
	BroadcasterType  string
	DisplayName      string
}

// ErrMultipleOverlays is returned when a user owns more than one overlay; the
// previous backend surfaced the same condition as a database error.
var ErrMultipleOverlays = errors.New("multiple overlay configurations found for user")

// ErrNotFound is returned when a requested record does not exist.
var ErrNotFound = gorm.ErrRecordNotFound

// FindUserByID loads a user by primary key, consulting the cache first.
func (s *Store) FindUserByID(ctx context.Context, id int64) (*model.User, error) {
	var user model.User
	if s.cacheLoad(ctx, userCacheKeyByID(id), &user) {
		return &user, nil
	}

	if err := s.DB.WithContext(ctx).First(&user, "id = ?", id).Error; err != nil {
		return nil, err
	}
	s.cacheStore(ctx, userCacheKeyByID(id), &user, userCacheTTL)
	return &user, nil
}

// FindUserByTwitchID loads a user by their Twitch identifier. Missing users
// are not cached.
func (s *Store) FindUserByTwitchID(ctx context.Context, twitchID string) (*model.User, error) {
	twitchID = strings.TrimSpace(twitchID)
	if twitchID == "" {
		return nil, errors.New("twitch_id must be a non-empty string")
	}

	var user model.User
	if s.cacheLoad(ctx, userCacheKeyByTwitch(twitchID), &user) {
		return &user, nil
	}

	if err := s.DB.WithContext(ctx).First(&user, "twitch_id = ?", twitchID).Error; err != nil {
		return nil, err
	}
	s.cacheStore(ctx, userCacheKeyByTwitch(twitchID), &user, userCacheTTL)
	return &user, nil
}

// CreateTwitchUser creates the local account and its default overlay for a
// Twitch user inside a single transaction. Racing signups for the same Twitch
// account converge on the first record; a username claimed by a different
// Twitch account is reported as an error rather than hijacking that account.
func (s *Store) CreateTwitchUser(ctx context.Context, info TwitchUser) (*model.User, error) {
	if info.ID == "" {
		return nil, errors.New("twitch user id is required")
	}

	created := &model.User{
		Username:          info.Login,
		AvatarURL:         strPtr(info.ProfileImageURL),
		TwitchID:          strPtr(info.ID),
		BroadcasterType:   strPtr(info.BroadcasterType),
		TwitchDisplayName: strPtr(info.DisplayName),
		IsActive:          true,
	}

	err := s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(created).Error; err != nil {
			return err
		}
		overlay := DefaultOverlay(created.ID)
		overlay.ID = uuid.New()
		return tx.Create(overlay).Error
	})
	if err == nil {
		s.cacheStore(ctx, userCacheKeyByID(created.ID), created, userCacheTTL)
		if created.TwitchID != nil {
			s.cacheStore(ctx, userCacheKeyByTwitch(*created.TwitchID), created, userCacheTTL)
		}
		return created, nil
	}

	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != "23505" {
		return nil, err
	}

	// Unique violation: either our Twitch ID was claimed by a concurrent
	// signup, or the username belongs to a different account.
	if pgErr.ConstraintName == "uq_users_twitch_id" {
		existing, findErr := s.FindUserByTwitchID(ctx, info.ID)
		if findErr != nil {
			return nil, fmt.Errorf("concurrent signup race could not be resolved: %w", findErr)
		}
		return existing, nil
	}
	return nil, fmt.Errorf("create user: %w", err)
}

// SetRiotID updates the user's Riot ID. Returns false when the user is absent.
func (s *Store) SetRiotID(ctx context.Context, userID int64, riotID string) (bool, error) {
	return s.updateUserField(ctx, userID, "riot_id", strings.TrimSpace(riotID))
}

// SetHdevAPIKey updates the user's HenrikDev API key. Returns false when the
// user is absent.
func (s *Store) SetHdevAPIKey(ctx context.Context, userID int64, key string) (bool, error) {
	return s.updateUserField(ctx, userID, "hdev_api_key", strings.TrimSpace(key))
}

func (s *Store) updateUserField(ctx context.Context, userID int64, column, value string) (bool, error) {
	// Read first so cache invalidation can also drop the twitch-keyed entry.
	var user model.User
	if err := s.DB.WithContext(ctx).First(&user, "id = ?", userID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return false, nil
		}
		return false, err
	}

	res := s.DB.WithContext(ctx).
		Model(&model.User{}).
		Where("id = ?", userID).
		Update(column, value)
	if res.Error != nil {
		return false, res.Error
	}
	if res.RowsAffected == 0 {
		return false, nil
	}

	s.invalidateUser(ctx, userID, user.TwitchID)
	return true, nil
}

func (s *Store) invalidateUser(ctx context.Context, userID int64, twitchID *string) {
	keys := []string{userCacheKeyByID(userID)}
	if twitchID != nil && *twitchID != "" {
		keys = append(keys, userCacheKeyByTwitch(*twitchID))
	}
	s.cacheDelete(ctx, keys...)
}

// strPtr returns nil for empty strings and a pointer otherwise, matching how
// the previous backend stored absent Twitch profile fields.
func strPtr(v string) *string {
	if v == "" {
		return nil
	}
	return &v
}

// cacheLoad deserializes a cached JSON object into dst. Cache failures are
// logged and treated as a miss; the database remains the source of truth.
func (s *Store) cacheLoad(ctx context.Context, key string, dst any) bool {
	if s.rdb == nil {
		return false
	}
	raw, err := s.rdb.Get(ctx, key)
	if err != nil {
		if !errors.Is(err, cache.ErrMiss) {
			s.log.WarnContext(ctx, "cache get error", slog.String("key", key), slog.Any("error", err))
		}
		return false
	}
	if err := json.Unmarshal([]byte(raw), dst); err != nil {
		s.log.WarnContext(ctx, "corrupt cache entry", slog.String("key", key), slog.Any("error", err))
		return false
	}
	return true
}

// cacheStore serializes and stores a JSON object, logging failures without
// failing the operation.
func (s *Store) cacheStore(ctx context.Context, key string, value any, ttl time.Duration) {
	if s.rdb == nil {
		return
	}
	raw, err := json.Marshal(value)
	if err != nil {
		s.log.WarnContext(ctx, "cache serialize error", slog.String("key", key), slog.Any("error", err))
		return
	}
	if err := s.rdb.SetEx(ctx, key, string(raw), ttl); err != nil {
		s.log.WarnContext(ctx, "cache set error", slog.String("key", key), slog.Any("error", err))
	}
}

func (s *Store) cacheDelete(ctx context.Context, keys ...string) {
	if s.rdb == nil || len(keys) == 0 {
		return
	}
	if err := s.rdb.Del(ctx, keys...); err != nil {
		s.log.WarnContext(ctx, "cache delete error", slog.Any("keys", keys), slog.Any("error", err))
	}
}
