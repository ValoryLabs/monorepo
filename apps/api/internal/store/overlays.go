package store

import (
	"context"
	"errors"
	"maps"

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

// FindOverlaysByUserID returns every overlay owned by a user, oldest first.
func (s *Store) FindOverlaysByUserID(ctx context.Context, userID int64) ([]*model.Overlay, error) {
	var rows []*model.Overlay
	if err := s.DB.WithContext(ctx).
		Where("user_id = ?", userID).
		Order("created_at ASC, id ASC").
		Find(&rows).Error; err != nil {
		return nil, err
	}
	return rows, nil
}

// FindOverlayByUserID loads the user's primary (oldest) overlay.
// Absent overlays return gorm.ErrRecordNotFound.
func (s *Store) FindOverlayByUserID(ctx context.Context, userID int64) (*model.Overlay, error) {
	var overlay model.Overlay
	if s.cacheLoad(ctx, overlayCacheKeyByUser(userID), &overlay) {
		return &overlay, nil
	}

	if err := s.DB.WithContext(ctx).
		Where("user_id = ?", userID).
		Order("created_at ASC, id ASC").
		First(&overlay).Error; err != nil {
		return nil, err
	}

	s.cacheStore(ctx, overlayCacheKeyByUser(userID), &overlay, overlayCacheTTL)
	return &overlay, nil
}

// CreateOverlayForUser inserts a brand-new overlay owned by userID.
func (s *Store) CreateOverlayForUser(ctx context.Context, userID int64, patch map[string]any) (*model.Overlay, error) {
	values := maps.Clone(patch)
	if values == nil {
		values = map[string]any{}
	}
	id := uuid.New()
	values["id"] = id
	values["user_id"] = userID
	var fresh model.Overlay
	err := s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&model.Overlay{}).Create(values).Error; err != nil {
			return err
		}
		return tx.First(&fresh, "id = ?", id).Error
	})
	if err != nil {
		return nil, err
	}
	s.invalidateOverlay(ctx, &fresh)
	return &fresh, nil
}

// SaveOverlaySettingsByID updates a specific overlay owned by userID.
func (s *Store) SaveOverlaySettingsByID(ctx context.Context, userID int64, id uuid.UUID, patch map[string]any) (*model.Overlay, error) {
	if len(patch) == 0 {
		return nil, errors.New("no overlay settings provided")
	}
	updates := maps.Clone(patch)
	updates["updated_at"] = gorm.Expr("statement_timestamp()")

	var fresh model.Overlay
	err := s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		res := tx.Model(&model.Overlay{}).
			Where("id = ? AND user_id = ?", id, userID).
			Updates(updates)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return gorm.ErrRecordNotFound
		}
		return tx.First(&fresh, "id = ? AND user_id = ?", id, userID).Error
	})
	if err != nil {
		return nil, err
	}
	s.invalidateOverlay(ctx, &fresh)
	return &fresh, nil
}

// SaveOverlaySettings applies a partial patch (column-name keys) to the user's
// primary overlay, creating one if none exists.
func (s *Store) SaveOverlaySettings(ctx context.Context, userID int64, patch map[string]any) (*model.Overlay, error) {
	if len(patch) == 0 {
		return nil, errors.New("no overlay settings provided")
	}

	var fresh model.Overlay
	err := s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var existing model.Overlay
		findErr := tx.Where("user_id = ?", userID).Order("created_at ASC, id ASC").First(&existing).Error
		if errors.Is(findErr, gorm.ErrRecordNotFound) {
			values := maps.Clone(patch)
			id := uuid.New()
			values["id"] = id
			values["user_id"] = userID
			if err := tx.Model(&model.Overlay{}).Create(values).Error; err != nil {
				return err
			}
			return tx.First(&fresh, "id = ?", id).Error
		}
		if findErr != nil {
			return findErr
		}
		updates := maps.Clone(patch)
		updates["updated_at"] = gorm.Expr("statement_timestamp()")
		if err := tx.Model(&model.Overlay{}).Where("id = ?", existing.ID).Updates(updates).Error; err != nil {
			return err
		}
		return tx.First(&fresh, "id = ?", existing.ID).Error
	})
	if err != nil {
		return nil, err
	}
	s.invalidateOverlay(ctx, &fresh)
	return &fresh, nil
}

// DeleteOverlayByID removes an overlay owned by userID.
func (s *Store) DeleteOverlayByID(ctx context.Context, userID int64, id uuid.UUID) error {
	var deleted model.Overlay
	err := s.DB.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.First(&deleted, "id = ? AND user_id = ?", id, userID).Error; err != nil {
			return err
		}
		return tx.Delete(&model.Overlay{}, "id = ? AND user_id = ?", id, userID).Error
	})
	if err != nil {
		return err
	}
	s.invalidateOverlay(ctx, &deleted)
	return nil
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
