package store

import (
	"context"
	"errors"
	"maps"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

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
// overlay. Read inside the same transaction, bypassing both cache keys.
func (s *Store) SaveOverlaySettings(ctx context.Context, userID int64, patch map[string]any) (*model.Overlay, error) {
	if len(patch) == 0 {
		return nil, errors.New("no overlay settings provided")
	}

	values := maps.Clone(patch)
	values["id"], values["user_id"] = uuid.New(), userID
	updates := maps.Clone(patch)
	updates["updated_at"] = gorm.Expr("statement_timestamp()")
	var fresh model.Overlay
	err := s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		conflict := clause.OnConflict{
			Columns:   []clause.Column{{Name: "user_id"}},
			DoUpdates: clause.Assignments(updates),
		}
		if err := tx.Model(&model.Overlay{}).Clauses(conflict).Create(values).Error; err != nil {
			return err
		}
		return tx.Take(&fresh, "user_id = ?", userID).Error
	})
	if err != nil {
		return nil, err
	}
	s.invalidateOverlay(ctx, &fresh)
	return &fresh, nil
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
