package httpapi

import (
	"context"
	"errors"
	"regexp"
	"strings"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// registerOverlay registers the public overlay endpoint.
func registerOverlay(api huma.API, a *API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-overlay",
		Method:      fiber.MethodGet,
		Path:        "/api/overlay/{overlay_id}",
		Summary:     "Retrieves a specific overlay by its ID",
		Tags:        []string{"Overlay"},
	}, a.getOverlay)
}

// overlayResponse is the GET /api/overlay/{id} wire shape: 19 snake_case
// setting fields plus id, riot_id and hdev_api_key (no user_id), matching the
// previous SOverlayResponse.
type overlayResponse struct {
	ID                         uuid.UUID `json:"id"`
	Name                       string    `json:"name"`
	OverlayType                string    `json:"overlay_type"`
	GoalTier                   int       `json:"goal_tier"`
	TickerMask                 int       `json:"ticker_mask"`
	CapsuleColorMode           string    `json:"capsule_color_mode"`
	CapsuleColor               string    `json:"capsule_color"`
	AutoAccentMode             string    `json:"auto_accent_mode"`
	AnimationsEnabled          bool      `json:"animations_enabled"`
	DisabledShieldIndicator    bool      `json:"disabled_shield_indicator"`
	AgentRoleOverride          string    `json:"agent_role_override"`
	CamBarWidth                int       `json:"cam_bar_width"`
	CornerPosition             string    `json:"corner_position"`
	DisabledAccentBar          bool      `json:"disabled_accent_bar"`
	OverlayStyle               string    `json:"overlay_style"`
	BackgroundColor            string    `json:"background_color"`
	DisabledBackground         bool      `json:"disabled_background"`
	DisabledBorder             bool      `json:"disabled_border"`
	DisabledBlur               bool      `json:"disabled_blur"`
	DisabledShadow             bool      `json:"disabled_shadow"`
	DisabledBackgroundGradient bool      `json:"disabled_background_gradient"`
	DisabledGlowEffect         bool      `json:"disabled_glow_effect"`
	DisabledPeakRankIcon       bool      `json:"disabled_peak_rank_icon"`
	DisabledLeaderboardPlace   bool      `json:"disabled_leaderboard_place"`
	DisabledPeakRR             bool      `json:"disabled_peak_rr"`
	TextColor                  string    `json:"text_color"`
	PrimaryColor               string    `json:"primary_color"`
	OverlayFont                string    `json:"overlay_font"`
	OverlayLanguage            string    `json:"overlay_language"`
	WinColor                   string    `json:"win_color"`
	LoseColor                  string    `json:"lose_color"`
	DisabledWinLose            bool      `json:"disabled_win_lose"`
	DisabledLastMatchPoints    bool      `json:"disabled_last_match_points"`
	DisabledSlotUnderline      bool      `json:"disabled_slot_underline"`
	DisabledProgress           bool      `json:"disabled_progress"`
	ProgressColor              string    `json:"progress_color"`
	ProgressBgColor            string    `json:"progress_bg_color"`
	RiotID                     *string   `json:"riot_id"`
	HdevAPIKey                 *string   `json:"hdev_api_key"`
}

// overlayBody is the huma output wrapper.
type overlayBody struct {
	Body overlayResponse
}

// hexColorPattern validates the color fields of a serialized overlay.
var hexColorPattern = regexp.MustCompile(`^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$`)

// allowedFonts is the whitelist of the previous SOverlay response validator.
var allowedFonts = map[string]bool{
	"Roboto": true, "Open Sans": true, "Montserrat": true, "Lato": true,
	"Poppins": true, "Inter": true, "DM Sans": true, "Public Sans": true,
	"Manrope": true, "Sora": true, "Outfit": true, "Urbanist": true,
	"Space Grotesk": true, "Geist": true, "Inter Tight": true, "JetBrains Mono": true, "Space Mono": true,
	"Geist Mono": true, "Lora": true, "Rajdhani": true, "Gabarito": true,
	"Oxanium": true, "Russo one": true, "Bricolage Grotesque": true, "Onest": true,
}

// Older records could contain arbitrary font names.
func displayFont(font string) string {
	if !allowedFonts[font] {
		return "Inter"
	}
	return font
}

func (a *API) getOverlay(ctx context.Context, input *struct {
	OverlayID uuid.UUID `path:"overlay_id"`
}) (out *overlayBody, err error) {
	defer catch(&err, "Internal server error")

	overlay, err := a.deps.Store.FindOverlayByID(ctx, input.OverlayID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, apiErr(404, "Overlay not found")
	}
	if err != nil {
		a.log.Error("overlay lookup failed", "error", err)
		return nil, apiErr(500, "Internal server error")
	}

	for _, color := range []string{
		overlay.BackgroundColor, overlay.TextColor, overlay.PrimaryColor,
		overlay.WinColor, overlay.LoseColor, overlay.ProgressColor, overlay.ProgressBgColor,
		overlay.CapsuleColor,
	} {
		if !hexColorPattern.MatchString(color) {
			a.log.Error("overlay response validation failed", "reason", "invalid color", "value", color)
			return nil, apiErr(500, "Internal server error")
		}
	}

	var riotID, hdevAPIKey *string
	user, userErr := a.deps.Store.FindUserByID(ctx, overlay.UserID)
	if userErr != nil {
		a.log.Error("overlay owner lookup failed", "error", userErr)
		return nil, apiErr(500, "Internal server error")
	}
	if user != nil {
		riotID = user.RiotID
		hdevAPIKey = user.HdevAPIKey
	}

	return &overlayBody{Body: overlayResponse{
		ID:                         overlay.ID,
		Name:                       overlay.Name,
		OverlayType:                overlay.OverlayType,
		GoalTier:                   overlay.GoalTier,
		TickerMask:                 overlay.TickerMask,
		CapsuleColorMode:           overlay.CapsuleColorMode,
		CapsuleColor:               strings.ToUpper(overlay.CapsuleColor),
		AutoAccentMode:             overlay.AutoAccentMode,
		AnimationsEnabled:          overlay.AnimationsEnabled,
		DisabledShieldIndicator:    overlay.DisabledShieldIndicator,
		AgentRoleOverride:          overlay.AgentRoleOverride,
		CamBarWidth:                overlay.CamBarWidth,
		CornerPosition:             overlay.CornerPosition,
		DisabledAccentBar:          overlay.DisabledAccentBar,
		OverlayStyle:               overlay.OverlayStyle,
		BackgroundColor:            strings.ToUpper(overlay.BackgroundColor),
		DisabledBackground:         overlay.DisabledBackground,
		DisabledBorder:             overlay.DisabledBorder,
		DisabledBlur:               overlay.DisabledBlur,
		DisabledShadow:             overlay.DisabledShadow,
		DisabledBackgroundGradient: overlay.DisabledBackgroundGradient,
		DisabledGlowEffect:         overlay.DisabledGlowEffect,
		DisabledPeakRankIcon:       overlay.DisabledPeakRankIcon,
		DisabledLeaderboardPlace:   overlay.DisabledLeaderboardPlace,
		DisabledPeakRR:             overlay.DisabledPeakRR,
		TextColor:                  strings.ToUpper(overlay.TextColor),
		PrimaryColor:               strings.ToUpper(overlay.PrimaryColor),
		OverlayFont:                displayFont(overlay.OverlayFont),
		OverlayLanguage:            overlay.OverlayLanguage,
		WinColor:                   strings.ToUpper(overlay.WinColor),
		LoseColor:                  strings.ToUpper(overlay.LoseColor),
		DisabledWinLose:            overlay.DisabledWinLose,
		DisabledLastMatchPoints:    overlay.DisabledLastMatchPoints,
		DisabledSlotUnderline:      overlay.DisabledSlotUnderline,
		DisabledProgress:           overlay.DisabledProgress,
		ProgressColor:              strings.ToUpper(overlay.ProgressColor),
		ProgressBgColor:            strings.ToUpper(overlay.ProgressBgColor),
		RiotID:                     riotID,
		HdevAPIKey:                 hdevAPIKey,
	}}, nil
}
