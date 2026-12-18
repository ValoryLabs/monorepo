package store

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
)

// FindOverlayByID loads an overlay by its UUID primary key.
func (s *Store) FindOverlayByID(ctx context.Context, id uuid.UUID) (*model.Overlay, error) {
	var overlay model.Overlay
	if s.cacheLoad(ctx, overlayCacheKeyByID(id), &overlay) {
		return &overlay, nil
	}

	if err := s.DB.WithContext(ctx).First(&overlay, "id = ?", id).Error; err != nil {
		return nil, err
	}
	s.cacheStore(ctx, overlayCacheKeyByID(id), &overlay, overlayCacheTTL)
	return &overlay, nil
}

// FindOverlayByUserID loads the overlay owned by a user. Multiple overlays are
// reported as an error, matching the previous one_or_none semantics; absent
// overlays return ErrNotFound.
func (s *Store) FindOverlayByUserID(ctx context.Context, userID int64) (*model.Overlay, error) {
	var overlay model.Overlay
	if s.cacheLoad(ctx, overlayCacheKeyByUser(userID), &overlay) {
		return &overlay, nil
	}

	var rows []model.Overlay
	if err := s.DB.WithContext(ctx).Limit(2).Find(&rows, "user_id = ?", userID).Error; err != nil {
		return nil, err
	}
	switch len(rows) {
	case 0:
		return nil, gorm.ErrRecordNotFound
	case 1:
		overlay = rows[0]
	default:
		return nil, ErrMultipleOverlays
	}

	s.cacheStore(ctx, overlayCacheKeyByUser(userID), &overlay, overlayCacheTTL)
	return &overlay, nil
}

// SaveOverlaySettings applies a partial patch (column-name keys) to the user's
// overlay, creating one with defaults when the user has none. The refreshed
// overlay is returned; updated_at is refreshed by GORM automatically.
func (s *Store) SaveOverlaySettings(ctx context.Context, userID int64, patch map[string]any) (*model.Overlay, error) {
	if len(patch) == 0 {
		return nil, errors.New("no overlay settings provided")
	}

	existing, err := s.FindOverlayByUserID(ctx, userID)
	switch {
	case err == nil:
		if err := s.DB.WithContext(ctx).
			Model(&model.Overlay{}).
			Where("id = ?", existing.ID).
			Updates(patch).Error; err != nil {
			return nil, err
		}
	case errors.Is(err, gorm.ErrRecordNotFound):
		values := map[string]any{"id": uuid.New(), "user_id": userID}
		for k, v := range patch {
			values[k] = v
		}
		if err := s.DB.WithContext(ctx).
			Model(&model.Overlay{}).
			Create(values).Error; err != nil {
			return nil, err
		}
	case errors.Is(err, ErrMultipleOverlays):
		return nil, err
	default:
		return nil, err
	}

	fresh, err := s.FindOverlayByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("reload overlay after save: %w", err)
	}
	s.invalidateOverlay(ctx, fresh)
	return fresh, nil
}

// invalidateOverlay drops both cache entries for an overlay so the next read
// observes the freshly committed values.
func (s *Store) invalidateOverlay(ctx context.Context, overlay *model.Overlay) {
	keys := []string{overlayCacheKeyByID(overlay.ID)}
	if overlay.UserID != 0 {
		keys = append(keys, overlayCacheKeyByUser(overlay.UserID))
	}
	s.cacheDelete(ctx, keys...)
}

// DefaultOverlayValues returns the column values a new overlay receives when
// the database defaults did not exist (used by tests and explicit creation).
func DefaultOverlayValues() map[string]any {
	return map[string]any{
		"overlay_style":      "old",
		"background_color":   "#07090E",
		"text_color":         "#f2f2f2",
		"primary_color":      "#f2f2f2",
		"overlay_font":       "Inter",
		"win_color":          "#00FFE3",
		"lose_color":         "#FF7986",
		"progress_color":     "#00FFE3",
		"progress_bg_color":  "#f2f2f2",
		"is_active":          true,
		"created_at":         time.Now().UTC(),
		"updated_at":         time.Now().UTC(),
	}
}
