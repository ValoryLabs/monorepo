package httpapi

import (
	"context"
	"fmt"
	"strconv"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gofiber/fiber/v2"

	"github.com/ValoryLabs/monorepo/apps/api/internal/service"
)

// registerStreamers registers the six streamer endpoints.
func registerStreamers(api huma.API, a *API) {
	huma.Register(api, huma.Operation{
		OperationID: "get-online-streamers",
		Method:      fiber.MethodGet,
		Path:        "/api/streamers/online",
		Summary:     "Get online streamers",
		Tags:        []string{"Streamers"},
	}, a.getOnlineStreamers)

	huma.Register(api, huma.Operation{
		OperationID: "get-all-streamers",
		Method:      fiber.MethodGet,
		Path:        "/api/streamers/",
		Summary:     "Get all streamers",
		Tags:        []string{"Streamers"},
	}, a.getAllStreamers)

	huma.Register(api, huma.Operation{
		OperationID: "get-streamers-stats",
		Method:      fiber.MethodGet,
		Path:        "/api/streamers/stats",
		Summary:     "Get streamers statistics",
		Tags:        []string{"Streamers"},
	}, a.getStreamersStats)

	huma.Register(api, huma.Operation{
		OperationID: "get-sorted-streamers",
		Method:      fiber.MethodGet,
		Path:        "/api/streamers/sorted",
		Summary:     "Get sorted streamers",
		Tags:        []string{"Streamers"},
	}, a.getSortedStreamers)

	huma.Register(api, huma.Operation{
		OperationID: "get-top-streamers",
		Method:      fiber.MethodGet,
		Path:        "/api/streamers/top",
		Summary:     "Get top streamers",
		Tags:        []string{"Streamers"},
	}, a.getTopStreamers)

	huma.Register(api, huma.Operation{
		OperationID: "get-mixed-sorted-streamers",
		Method:      fiber.MethodGet,
		Path:        "/api/streamers/mixed-sort",
		Summary:     "Get streamers with mixed sorting",
		Tags:        []string{"Streamers"},
	}, a.getMixedSortedStreamers)
}

// streamerItem is the wire shape of one streamer entry (the cache-only game
// and title fields are stripped, matching the previous response model).
type streamerItem struct {
	Username  string `json:"username"`
	Followers string `json:"followers"`
	Img       string `json:"img"`
	Live      bool   `json:"live"`
	Verified  bool   `json:"verified"`
	Viewers   *int   `json:"viewers"`
}

// streamerList renders a non-nil JSON array.
type streamerList struct {
	Body []streamerItem
}

func toItems(data []service.Streamer) []streamerItem {
	out := make([]streamerItem, 0, len(data))
	for _, s := range data {
		out = append(out, streamerItem{
			Username:  s.Username,
			Followers: s.Followers,
			Img:       s.Img,
			Live:      s.Live,
			Verified:  s.Verified,
			Viewers:   s.Viewers,
		})
	}
	return out
}

// loadStreamers fetches the shared cache/refresh data.
func (a *API) loadStreamers(ctx context.Context, refresh bool) ([]service.Streamer, error) {
	if a.deps.Streamers == nil {
		return nil, service.ErrStreamersUnavailable
	}
	return a.deps.Streamers.GetData(ctx, refresh)
}

func boolPtr(v bool) *bool { return &v }

// limitError renders the FastAPI 422 validation detail for a bad limit.
func limitError(max int) error {
	return validationErr([]validationItem{{
		Loc:  []string{"query", "limit"},
		Msg:  fmt.Sprintf("Input should be between 1 and %d", max),
		Type: "value_error",
	}})
}

// parseLimit mirrors the previous Optional[int] Query(None, ge=1, le=N)
// constraints: an absent parameter allows everything; a non-integer value or
// one outside the range is a FastAPI-style 422. Huma rejects pointer query
// parameters, so the limit arrives as its raw string.
func parseLimit(raw string, max int) (*int, error) {
	if raw == "" {
		return nil, nil
	}
	value, err := strconv.Atoi(raw)
	if err != nil {
		return nil, validationErr([]validationItem{{
			Loc:  []string{"query", "limit"},
			Msg:  "Input should be a valid integer, unable to parse string as an integer",
			Type: "int_parsing",
		}})
	}
	if value < 1 || value > max {
		return nil, limitError(max)
	}
	return &value, nil
}

// withLimitDefault applies a default to an absent limit (the previous
// backend's Query(10, ...) semantics).
func withLimitDefault(value *int, def int) *int {
	if value == nil {
		return &def
	}
	return value
}

func (a *API) getOnlineStreamers(ctx context.Context, input *struct {
	Limit        string `query:"limit"`
	VerifiedOnly bool   `query:"verified_only"`
	RefreshCache bool   `query:"refresh_cache"`
}) (out *streamerList, err error) {
	defer catch(&err, "Failed to get online streamers")

	limit, err := parseLimit(input.Limit, 100)
	if err != nil {
		return nil, err
	}

	data, err := a.loadStreamers(ctx, input.RefreshCache)
	if err != nil {
		return nil, err
	}
	online := service.SortOnline(service.FilterStreamers(data, boolPtr(input.VerifiedOnly), boolPtr(true)))
	items := toItems(service.LimitStreamers(online, limit))
	return &streamerList{Body: items}, nil
}

func (a *API) getAllStreamers(ctx context.Context, input *struct {
	LiveOnly     bool   `query:"live_only"`
	VerifiedOnly bool   `query:"verified_only"`
	Limit        string `query:"limit"`
	RefreshCache bool   `query:"refresh_cache"`
}) (out *streamerList, err error) {
	defer catch(&err, "Failed to get streamers")

	limit, err := parseLimit(input.Limit, 100)
	if err != nil {
		return nil, err
	}

	data, err := a.loadStreamers(ctx, input.RefreshCache)
	if err != nil {
		return nil, err
	}
	filtered := service.FilterStreamers(data, boolPtr(input.VerifiedOnly), boolPtr(input.LiveOnly))
	items := toItems(service.LimitStreamers(service.SortLiveFirst(filtered), limit))
	return &streamerList{Body: items}, nil
}

// statsBody is the huma output wrapper.
type statsBody struct {
	Body service.StreamersStats
}

func (a *API) getStreamersStats(ctx context.Context, input *struct {
	RefreshCache bool `query:"refresh_cache"`
}) (out *statsBody, err error) {
	defer catch(&err, "Failed to get streamers statistics")

	data, err := a.loadStreamers(ctx, input.RefreshCache)
	if err != nil {
		return out, err
	}
	stats := service.BuildStats(data, input.RefreshCache)
	return &statsBody{Body: stats}, nil
}

func (a *API) getSortedStreamers(ctx context.Context, input *struct {
	SortBy       service.SortBy    `query:"sort_by" enum:"followers,viewers,username,live_status" default:"followers"`
	SortOrder    service.SortOrder `query:"sort_order" enum:"asc,desc" default:"desc"`
	LiveOnly     bool              `query:"live_only"`
	VerifiedOnly bool              `query:"verified_only"`
	Limit        string            `query:"limit"`
	RefreshCache bool              `query:"refresh_cache"`
}) (out *streamerList, err error) {
	defer catch(&err, "Failed to get sorted streamers")

	limit, err := parseLimit(input.Limit, 100)
	if err != nil {
		return nil, err
	}

	data, err := a.loadStreamers(ctx, input.RefreshCache)
	if err != nil {
		return nil, err
	}
	filtered := service.FilterStreamers(data, boolPtr(input.VerifiedOnly), boolPtr(input.LiveOnly))
	sorted := service.SortByField(filtered, input.SortBy, input.SortOrder)
	items := toItems(service.LimitStreamers(sorted, limit))
	return &streamerList{Body: items}, nil
}

func (a *API) getTopStreamers(ctx context.Context, input *struct {
	By           service.SortBy `query:"by" enum:"followers,viewers,username,live_status" default:"followers"`
	Limit        string         `query:"limit"`
	LiveOnly     bool           `query:"live_only"`
	VerifiedOnly bool           `query:"verified_only"`
	RefreshCache bool           `query:"refresh_cache"`
}) (out *streamerList, err error) {
	defer catch(&err, "Failed to get top streamers")

	limit, err := parseLimit(input.Limit, 50)
	if err != nil {
		return nil, err
	}

	data, err := a.loadStreamers(ctx, input.RefreshCache)
	if err != nil {
		return nil, err
	}
	filtered := service.FilterStreamers(data, boolPtr(input.VerifiedOnly), boolPtr(input.LiveOnly))
	// "top" is always descending regardless of an order parameter.
	limit = withLimitDefault(limit, 10)
	sorted := service.SortByField(filtered, input.By, service.SortDesc)
	items := toItems(service.LimitStreamers(sorted, limit))
	return &streamerList{Body: items}, nil
}

func (a *API) getMixedSortedStreamers(ctx context.Context, input *struct {
	PrimarySort   service.SortBy    `query:"primary_sort" enum:"followers,viewers,username,live_status" default:"live_status"`
	SecondarySort service.SortBy    `query:"secondary_sort" enum:"followers,viewers,username,live_status" default:"followers"`
	SortOrder     service.SortOrder `query:"sort_order" enum:"asc,desc" default:"desc"`
	VerifiedOnly  bool              `query:"verified_only"`
	Limit         string            `query:"limit"`
	RefreshCache  bool              `query:"refresh_cache"`
}) (out *streamerList, err error) {
	defer catch(&err, "Failed to get mixed sorted streamers")

	limit, err := parseLimit(input.Limit, 100)
	if err != nil {
		return nil, err
	}

	data, err := a.loadStreamers(ctx, input.RefreshCache)
	if err != nil {
		return nil, err
	}
	filtered := service.FilterStreamers(data, boolPtr(input.VerifiedOnly), nil)
	sorted := service.SortMixed(filtered, input.PrimarySort, input.SecondarySort, input.SortOrder)
	items := toItems(service.LimitStreamers(sorted, limit))
	return &streamerList{Body: items}, nil
}
