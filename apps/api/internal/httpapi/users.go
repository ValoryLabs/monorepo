package httpapi

import (
	"context"
	"strings"
	"unicode/utf8"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gofiber/fiber/v2"

	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
)

// registerUsers registers the authenticated /users endpoints.
func registerUsers(api huma.API, a *API) {
	huma.Register(api, huma.Operation{
		OperationID: "read-users-me",
		Method:      fiber.MethodGet,
		Path:        "/api/users/me",
		Summary:     "Получить информацию о текущем пользователе",
		Tags:        []string{"Users"},
	}, a.readUsersMe)

	huma.Register(api, huma.Operation{
		OperationID: "set-riot-id",
		Method:      fiber.MethodPost,
		Path:        "/api/users/me/riotid",
		Summary:     "Установить Riot ID",
		Tags:        []string{"Users"},
	}, a.setRiotID)

	huma.Register(api, huma.Operation{
		OperationID: "set-hdev-api-key",
		Method:      fiber.MethodPost,
		Path:        "/api/users/me/hdev_api_key",
		Summary:     "Установить HDEV API key",
		Tags:        []string{"Users"},
	}, a.setHdevAPIKey)

	huma.Register(api, huma.Operation{
		OperationID: "save-overlay-settings",
		Method:      fiber.MethodPost,
		Path:        "/api/users/me/overlay",
		Summary:     "Сохранить настройки оверлея",
		Tags:        []string{"Users"},
	}, a.saveOverlaySettings)
}

type riotIDRequest struct {
	RiotID string `json:"riot_id"`
}

type hdevApiKeyRequest struct {
	HdevAPIKey string `json:"hdev_api_key"`
}

// userProfile is the GET /users/me wire shape.
type userProfile struct {
	ID                int64   `json:"id"`
	TwitchID          *string `json:"twitch_id"`
	BroadcasterType   *string `json:"broadcaster_type"`
	TwitchDisplayName *string `json:"twitch_display_name"`
	Username          string  `json:"username"`
	AvatarURL         *string `json:"avatar_url"`
	OverlayID         string  `json:"overlay_id"`
}

// userBody is the huma output wrapper; without a Body field huma treats the
// response as contentless (204).
type userBody struct {
	Body userProfile
}

// messageBody is the huma output wrapper for {"message": ...} responses.
type messageBody struct {
	Body messageResponse
}

func (a *API) readUsersMe(ctx context.Context, _ *struct{}) (out *userBody, err error) {
	defer catch(&err, "Internal server error")

	fiberCtx := fiberFromCtx(ctx)
	user, err := a.currentUser(ctx, fiberCtx)
	if err != nil {
		return nil, err
	}

	overlay, err := a.deps.Store.FindOverlayByUserID(ctx, user.ID)
	if err != nil {
		// A user without (exactly one) overlay cannot render a profile.
		a.log.Warn("profile overlay lookup failed", "error", err)
		return nil, apiErr(500, "Internal server error")
	}

	return &userBody{Body: userProfile{
		ID:                user.ID,
		TwitchID:          user.TwitchID,
		BroadcasterType:   user.BroadcasterType,
		TwitchDisplayName: user.TwitchDisplayName,
		Username:          user.Username,
		AvatarURL:         user.AvatarURL,
		OverlayID:         overlay.ID.String(),
	}}, nil
}

func (a *API) setRiotID(ctx context.Context, input *struct {
	Body riotIDRequest
}) (out *messageBody, err error) {
	defer catch(&err, "Internal server error")

	fiberCtx := fiberFromCtx(ctx)
	user, err := a.currentUser(ctx, fiberCtx)
	if err != nil {
		return nil, err
	}

	input.Body.RiotID = strings.TrimSpace(input.Body.RiotID)
	if utf8.RuneCountInString(input.Body.RiotID) > 100 {
		return nil, apiErr(422, "Riot ID exceeds 100 characters")
	}
	if input.Body.RiotID == "" {
		a.log.Warn("Riot ID is empty")
		return nil, apiErr(400, "Riot ID is empty")
	}

	updated, err := a.deps.Store.SetRiotID(ctx, user.ID, input.Body.RiotID)
	if err != nil {
		a.log.Error("failed to update Riot ID", "error", err)
		return nil, apiErr(500, "Internal server error")
	}
	if !updated {
		a.log.Warn("Failed to set Riot ID")
		return nil, apiErr(500, "Failed to set Riot ID. User not  found")
	}
	return &messageBody{Body: messageResponse{Message: "Riot ID set successfully"}}, nil
}

func (a *API) setHdevAPIKey(ctx context.Context, input *struct {
	Body hdevApiKeyRequest
}) (out *messageBody, err error) {
	defer catch(&err, "Internal server error")

	fiberCtx := fiberFromCtx(ctx)
	user, err := a.currentUser(ctx, fiberCtx)
	if err != nil {
		return nil, err
	}

	input.Body.HdevAPIKey = strings.TrimSpace(input.Body.HdevAPIKey)
	if utf8.RuneCountInString(input.Body.HdevAPIKey) > 200 {
		return nil, apiErr(422, "HDEV API key exceeds 200 characters")
	}
	if input.Body.HdevAPIKey == "" {
		a.log.Warn("HDEV API key is empty")
		return nil, apiErr(400, "HDEV API key is empty")
	}

	updated, err := a.deps.Store.SetHdevAPIKey(ctx, user.ID, input.Body.HdevAPIKey)
	if err != nil {
		a.log.Error("failed to update HDEV API key", "error", err)
		return nil, apiErr(500, "Internal server error")
	}
	if !updated {
		a.log.Warn("Failed to set HDEV API key")
		return nil, apiErr(500, "Failed to set HDEV API key. User not found")
	}
	return &messageBody{Body: messageResponse{Message: "HDEV API key set successfully"}}, nil
}

// messageResponse is the shared {"message": ...} payload.
type messageResponse struct {
	Message string `json:"message"`
}

// overlaySettingsRequest carries the optional camelCase overlay fields. The
// previous endpoint ignored unknown keys and only sent provided values, so
// the generated schema allows (and unmarshalling drops) unknown properties.
type overlaySettingsRequest struct {
	_ struct{} `additionalProperties:"true"`

	OverlayType                *string `json:"overlayType,omitempty"`
	GoalTier                   *int    `json:"goalTier,omitempty"`
	TickerMask                 *int    `json:"tickerMask,omitempty"`
	CapsuleColorMode           *string `json:"capsuleColorMode,omitempty"`
	CapsuleColor               *string `json:"capsuleColor,omitempty"`
	CamBarWidth                *int    `json:"camBarWidth,omitempty"`
	CornerPosition             *string `json:"cornerPosition,omitempty"`
	DisabledAccentBar          *bool   `json:"disabledAccentBar,omitempty"`
	OverlayStyle               *string `json:"overlayStyle,omitempty"`
	BackgroundColor            *string `json:"backgroundColor,omitempty"`
	DisabledBackground         *bool   `json:"disabledBackground,omitempty"`
	DisabledBorder             *bool   `json:"disabledBorder,omitempty"`
	DisabledBlur               *bool   `json:"disabledBlur,omitempty"`
	DisabledShadow             *bool   `json:"disabledShadow,omitempty"`
	DisabledBackgroundGradient *bool   `json:"disabledBackgroundGradient,omitempty"`
	DisabledGlowEffect         *bool   `json:"disabledGlowEffect,omitempty"`
	DisabledPeakRankIcon       *bool   `json:"disabledPeakRankIcon,omitempty"`
	DisabledLeaderboardPlace   *bool   `json:"disabledLeaderboardPlace,omitempty"`
	DisabledPeakRR             *bool   `json:"disabledPeakRR,omitempty"`
	TextColor                  *string `json:"textColor,omitempty"`
	PrimaryTextColor           *string `json:"primaryTextColor,omitempty"`
	OverlayFont                *string `json:"overlayFont,omitempty"`
	OverlayLanguage            *string `json:"overlayLanguage,omitempty"`
	WinColor                   *string `json:"winColor,omitempty"`
	LoseColor                  *string `json:"loseColor,omitempty"`
	DisabledWinLose            *bool   `json:"disabledWinLose,omitempty"`
	DisabledLastMatchPoints    *bool   `json:"disabledLastMatchPoints,omitempty"`
	DisabledSlotUnderline      *bool   `json:"disabledSlotUnderline,omitempty"`
	DisabledProgress           *bool   `json:"disabledProgress,omitempty"`
	ProgressColor              *string `json:"progressColor,omitempty"`
	ProgressBgColor            *string `json:"progressBgColor,omitempty"`
}

// overlayPatch converts provided fields into DB column values, mirroring the
// previous FIELD_MAPPING.
func (r *overlaySettingsRequest) patch() map[string]any {
	patch := make(map[string]any, 20)
	set := func(column string, v any) { patch[column] = v }
	if r.OverlayType != nil {
		set("overlay_type", *r.OverlayType)
	}
	if r.GoalTier != nil {
		set("goal_tier", *r.GoalTier)
	}
	if r.TickerMask != nil {
		set("ticker_mask", *r.TickerMask)
	}
	if r.CapsuleColorMode != nil {
		set("capsule_color_mode", *r.CapsuleColorMode)
	}
	if r.CapsuleColor != nil {
		set("capsule_color", *r.CapsuleColor)
	}
	if r.CamBarWidth != nil {
		set("cam_bar_width", *r.CamBarWidth)
	}
	if r.CornerPosition != nil {
		set("corner_position", *r.CornerPosition)
	}
	if r.DisabledAccentBar != nil {
		set("disabled_accent_bar", *r.DisabledAccentBar)
	}
	if r.OverlayStyle != nil {
		set("overlay_style", *r.OverlayStyle)
	}
	if r.BackgroundColor != nil {
		set("background_color", *r.BackgroundColor)
	}
	if r.DisabledBackground != nil {
		set("disabled_background", *r.DisabledBackground)
	}
	if r.DisabledBorder != nil {
		set("disabled_border", *r.DisabledBorder)
	}
	if r.DisabledBlur != nil {
		set("disabled_blur", *r.DisabledBlur)
	}
	if r.DisabledShadow != nil {
		set("disabled_shadow", *r.DisabledShadow)
	}
	if r.DisabledBackgroundGradient != nil {
		set("disabled_background_gradient", *r.DisabledBackgroundGradient)
	}
	if r.DisabledGlowEffect != nil {
		set("disabled_glow_effect", *r.DisabledGlowEffect)
	}
	if r.DisabledPeakRankIcon != nil {
		set("disabled_peak_rank_icon", *r.DisabledPeakRankIcon)
	}
	if r.DisabledLeaderboardPlace != nil {
		set("disabled_leaderboard_place", *r.DisabledLeaderboardPlace)
	}
	if r.DisabledPeakRR != nil {
		set("disabled_peak_rr", *r.DisabledPeakRR)
	}
	if r.TextColor != nil {
		set("text_color", *r.TextColor)
	}
	if r.PrimaryTextColor != nil {
		set("primary_color", *r.PrimaryTextColor)
	}
	if r.OverlayFont != nil {
		set("overlay_font", *r.OverlayFont)
	}
	if r.OverlayLanguage != nil {
		set("overlay_language", *r.OverlayLanguage)
	}
	if r.WinColor != nil {
		set("win_color", *r.WinColor)
	}
	if r.LoseColor != nil {
		set("lose_color", *r.LoseColor)
	}
	if r.DisabledWinLose != nil {
		set("disabled_win_lose", *r.DisabledWinLose)
	}
	if r.DisabledLastMatchPoints != nil {
		set("disabled_last_match_points", *r.DisabledLastMatchPoints)
	}
	if r.DisabledSlotUnderline != nil {
		set("disabled_slot_underline", *r.DisabledSlotUnderline)
	}
	if r.DisabledProgress != nil {
		set("disabled_progress", *r.DisabledProgress)
	}
	if r.ProgressColor != nil {
		set("progress_color", *r.ProgressColor)
	}
	if r.ProgressBgColor != nil {
		set("progress_bg_color", *r.ProgressBgColor)
	}
	return patch
}

// overlaySettingsResponse renders the saved overlay with the frontend field
// names plus the system fields, exactly like the previous _overlay_to_dict.
type overlaySettingsResponse struct {
	Message  string         `json:"message"`
	Settings map[string]any `json:"settings"`
}

// overlaySettingsBody is the huma output wrapper.
type overlaySettingsBody struct {
	Body overlaySettingsResponse
}

// overlaySettingsMap converts an overlay into the camelCase settings object.
func overlaySettingsMap(o *model.Overlay) map[string]any {
	return map[string]any{
		"overlayType":                o.OverlayType,
		"goalTier":                   o.GoalTier,
		"tickerMask":                 o.TickerMask,
		"capsuleColorMode":           o.CapsuleColorMode,
		"capsuleColor":               o.CapsuleColor,
		"camBarWidth":                o.CamBarWidth,
		"cornerPosition":             o.CornerPosition,
		"disabledAccentBar":          o.DisabledAccentBar,
		"overlayStyle":               o.OverlayStyle,
		"backgroundColor":            o.BackgroundColor,
		"disabledBackground":         o.DisabledBackground,
		"disabledBorder":             o.DisabledBorder,
		"disabledBlur":               o.DisabledBlur,
		"disabledShadow":             o.DisabledShadow,
		"disabledBackgroundGradient": o.DisabledBackgroundGradient,
		"disabledGlowEffect":         o.DisabledGlowEffect,
		"disabledPeakRankIcon":       o.DisabledPeakRankIcon,
		"disabledLeaderboardPlace":   o.DisabledLeaderboardPlace,
		"disabledPeakRR":             o.DisabledPeakRR,
		"textColor":                  o.TextColor,
		"primaryTextColor":           o.PrimaryColor,
		"overlayFont":                displayFont(o.OverlayFont),
		"overlayLanguage":            o.OverlayLanguage,
		"winColor":                   o.WinColor,
		"loseColor":                  o.LoseColor,
		"disabledWinLose":            o.DisabledWinLose,
		"disabledLastMatchPoints":    o.DisabledLastMatchPoints,
		"disabledSlotUnderline":      o.DisabledSlotUnderline,
		"disabledProgress":           o.DisabledProgress,
		"progressColor":              o.ProgressColor,
		"progressBgColor":            o.ProgressBgColor,
		"id":                         o.ID,
		"user_id":                    o.UserID,
		"created_at":                 o.CreatedAt,
		"updated_at":                 o.UpdatedAt,
	}
}

func (a *API) saveOverlaySettings(ctx context.Context, input *struct {
	Body overlaySettingsRequest
}) (out *overlaySettingsBody, err error) {
	defer catch(&err, "Internal server error while saving overlay settings")

	fiberCtx := fiberFromCtx(ctx)
	user, err := a.currentUser(ctx, fiberCtx)
	if err != nil {
		return nil, err
	}

	r := &input.Body
	if r.OverlayFont != nil && !allowedFonts[*r.OverlayFont] {
		return nil, apiErr(422, "Unsupported overlay font")
	}
	if r.OverlayLanguage != nil {
		switch *r.OverlayLanguage {
		case "auto", "en", "ru", "es", "de", "pt", "fr", "tr", "zh", "ja", "ko":
		default:
			return nil, apiErr(422, "Unsupported overlay language")
		}
	}
	if r.OverlayType != nil && *r.OverlayType != "valorant" {
		return nil, apiErr(422, "Unsupported overlay type")
	}
	if r.GoalTier != nil && (*r.GoalTier < 3 || *r.GoalTier > 27) {
		return nil, apiErr(422, "Invalid goal tier")
	}
	if r.TickerMask != nil && (*r.TickerMask < 1 || *r.TickerMask > 31) {
		return nil, apiErr(422, "Invalid ticker fields")
	}
	if r.CamBarWidth != nil && (*r.CamBarWidth < 240 || *r.CamBarWidth > 800) {
		return nil, apiErr(422, "Invalid cam bar width")
	}
	if r.CornerPosition != nil {
		switch *r.CornerPosition {
		case "top_right", "top_left", "bottom_right", "bottom_left", "none":
		default:
			return nil, apiErr(422, "Invalid corner position")
		}
	}
	if r.CapsuleColorMode != nil {
		switch *r.CapsuleColorMode {
		case "static", "rank", "accent", "last_match", "session", "streak", "agent":
		default:
			return nil, apiErr(422, "Invalid capsule color mode")
		}
	}
	if r.OverlayStyle != nil {
		switch *r.OverlayStyle {
		case "old", "new", "minimal", "session", "history", "form", "last_match", "ticker", "rank_goal", "alerts", "new_v2",
			"chip", "corner_tag", "vertical_totem", "pure_type", "pixel_badge",
			"vct_lower_third", "tactical_bracket", "split_capsule", "broadcast_ticker",
			"match_scorestrip", "radial_gauge", "road_to_next_tier", "rr_sparkline",
			"session_grid", "peak_vs_now", "frost_glass", "cam_frame_bar", "agent_card",
			"delta_split", "act_triangle":
		default:
			return nil, apiErr(422, "Unsupported overlay style")
		}
	}
	for _, color := range []*string{r.BackgroundColor, r.TextColor, r.PrimaryTextColor,
		r.WinColor, r.LoseColor, r.ProgressColor, r.ProgressBgColor, r.CapsuleColor} {
		if color != nil && !hexColorPattern.MatchString(*color) {
			return nil, apiErr(422, "Expected overlay color in #RRGGBB or #RRGGBBAA format")
		}
	}
	patch := r.patch()
	if len(patch) == 0 {
		return nil, apiErr(422, "No overlay settings provided")
	}

	saved, err := a.deps.Store.SaveOverlaySettings(ctx, user.ID, patch)
	if err != nil {
		a.log.Error("failed to save overlay settings", "error", err)
		return nil, apiErr(500, "Internal server error while saving overlay settings")
	}

	a.log.Info("Overlay settings saved", "user_id", user.ID)
	return &overlaySettingsBody{Body: overlaySettingsResponse{
		Message:  "Overlay settings saved successfully",
		Settings: overlaySettingsMap(saved),
	}}, nil
}
