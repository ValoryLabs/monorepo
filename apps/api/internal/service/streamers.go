// Package service holds the business services shared by the HTTP layer and
// background jobs.
package service

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"sort"
	"strconv"
	"strings"
	"time"

	"golang.org/x/sync/singleflight"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/twitch"
)

// Streamers cache key and TTL, mirroring the previous backend.
const (
	StreamersCacheKey = "streamers:live_data"
	StreamersCacheTTL = 300 * time.Second
)

// STREAMER_USERNAMES preserved verbatim from the Python router (order matters:
// it defines the stable base order for ties).
var StreamerUsernames = []string{
	"hardywtffell",
	"akakiryuuu",
	"akaira",
	"samuraj",
	"pa1ka",
	"hiemo0",
	"averash1",
	"MAGICXcmd",
	"TimoshkaXgenius",
	"kirisaa",
	"mplatooo",
	"sharrny",
	"Sindics",
	"asyouwisxh",
	"hytaim",
	"d3nzvlr",
	"keilaqt",
	"poluvme",
	"kkkayten",
	"ssshapa",
	"pyrolll",
	"batujnax",
	"q1ngvl",
	"4min21sec",
	"ka1davl",
	"kospa1n",
	"callmeakumu",
	"yoh7zzz",
	"pholmys",
	"dukynho",
	"digisaka",
}

// Streamer is one entry of the shared cache. The JSON shape matches the
// Python cache (viewers/game/title are null when the streamer is offline).
type Streamer struct {
	Username  string  `json:"username"`
	Followers string  `json:"followers"`
	Img       string  `json:"img"`
	Live      bool    `json:"live"`
	Verified  bool    `json:"verified"`
	Viewers   *int    `json:"viewers"`
	Game      *string `json:"game"`
	Title     *string `json:"title"`
}

// SortBy enumerates the sortable streamer fields.
type SortBy string

const (
	SortFollowers   SortBy = "followers"
	SortViewers     SortBy = "viewers"
	SortUsername    SortBy = "username"
	SortLiveStatus  SortBy = "live_status"
)

// SortOrder enumerates the sort directions.
type SortOrder string

const (
	SortAsc  SortOrder = "asc"
	SortDesc SortOrder = "desc"
)

// TwitchClient is the Helix surface the service consumes; *twitch.Client
// satisfies it and tests inject fakes.
type TwitchClient interface {
	GetStreamsStatus(ctx context.Context, usernames []string) map[string]twitch.StreamInfo
	GetUsersInfo(ctx context.Context, usernames []string) map[string]twitch.UserInfo
}

// StreamersService fetches, caches and sorts streamer data.
type StreamersService struct {
	client    TwitchClient
	cache     cache.Client
	usernames []string
	log       *slog.Logger

	group singleflight.Group
}

// NewStreamers builds the service. usernames defaults to StreamerUsernames;
// tests inject smaller fixtures.
func NewStreamers(client TwitchClient, cacheClient cache.Client, log *slog.Logger, usernames ...[]string) *StreamersService {
	if log == nil {
		log = slog.Default()
	}
	list := StreamerUsernames
	if len(usernames) > 0 {
		list = usernames[0]
	}
	return &StreamersService{
		client:    client,
		cache:     cacheClient,
		usernames: list,
		log:       log,
	}
}

// ErrStreamersUnavailable is returned when no streamers service is wired.
var ErrStreamersUnavailable = errors.New("streamers service is not available")

// GetData returns the cached streamer data, refreshing it on miss, corruption
// or when an explicit refresh was requested.
func (s *StreamersService) GetData(ctx context.Context, refresh bool) ([]Streamer, error) {
	if !refresh && s.cache != nil {
		raw, err := s.cache.Get(ctx, StreamersCacheKey)
		switch {
		case err == nil && raw != "":
			var data []Streamer
			if jsonErr := json.Unmarshal([]byte(raw), &data); jsonErr == nil {
				return data, nil
			} else {
				s.log.Warn("corrupt streamers cache entry, refetching", "error", jsonErr)
			}
		case err != nil && !errors.Is(err, cache.ErrMiss):
			s.log.Warn("streamers cache read error, refetching", "error", err)
		}
	}
	return s.Update(ctx), nil
}

// Update fetches fresh data from Twitch and rewrites the cache. Twitch
// failures degrade to zero-value entries exactly like the previous client;
// the returned slice is always the full configured list.
func (s *StreamersService) Update(ctx context.Context) []Streamer {
	result, _, _ := s.group.Do("update", func() (any, error) {
		return s.update(ctx), nil
	})
	data, _ := result.([]Streamer)
	return data
}

func (s *StreamersService) update(ctx context.Context) []Streamer {
	s.log.Info("Updating streamers cache from Twitch API")

	streams := s.client.GetStreamsStatus(ctx, s.usernames)
	users := s.client.GetUsersInfo(ctx, s.usernames)

	combined := make([]Streamer, 0, len(s.usernames))
	for _, name := range s.usernames {
		stream := streams[name]
		user := users[name]

		viewers := stream.Viewers
		if !stream.Live {
			viewers = nil
		}
		game := stream.Game
		title := stream.Title
		combined = append(combined, Streamer{
			Username:  name,
			Followers: FormatFollowerCount(user.Followers),
			Img:       user.ProfileImageURL,
			Live:      stream.Live,
			Verified:  user.Verified,
			Viewers:   viewers,
			Game:      strPtr(game),
			Title:     strPtr(title),
		})
	}

	if s.cache != nil {
		if raw, err := json.Marshal(combined); err == nil {
			if err := s.cache.SetEx(ctx, StreamersCacheKey, string(raw), StreamersCacheTTL); err != nil {
				s.log.Warn("failed to write streamers cache", "error", err)
			}
		} else {
			s.log.Warn("failed to serialize streamers cache", "error", err)
		}
	}
	return combined
}

func strPtr(v string) *string {
	if v == "" {
		return nil
	}
	return &v
}

// FormatFollowerCount renders a human-readable follower string the same way
// the previous backend did: "1.2M", "3.4k", or the plain integer.
func FormatFollowerCount(count int) string {
	switch {
	case count >= 1_000_000:
		return strconv.FormatFloat(float64(count)/1_000_000, 'f', 1, 64) + "M"
	case count >= 1000:
		return strconv.FormatFloat(float64(count)/1000, 'f', 1, 64) + "k"
	default:
		return strconv.Itoa(count)
	}
}

// ParseFollowerCount converts a formatted follower string back into a number.
func ParseFollowerCount(followers string) int {
	if followers == "" {
		return 0
	}
	switch {
	case strings.HasSuffix(followers, "M"):
		v, err := strconv.ParseFloat(strings.TrimSuffix(followers, "M"), 64)
		if err != nil {
			return 0
		}
		return int(v * 1_000_000)
	case strings.HasSuffix(followers, "k"):
		v, err := strconv.ParseFloat(strings.TrimSuffix(followers, "k"), 64)
		if err != nil {
			return 0
		}
		return int(v * 1000)
	default:
		v, err := strconv.Atoi(followers)
		if err != nil {
			return 0
		}
		return v
	}
}

// FilterStreamers applies the verified_only / live_only filters (nil slices
// disable the filter).
func FilterStreamers(data []Streamer, verifiedOnly, liveOnly *bool) []Streamer {
	filtered := data
	if verifiedOnly != nil && *verifiedOnly {
		keep := filtered[:0:0]
		for _, item := range filtered {
			if item.Verified {
				keep = append(keep, item)
			}
		}
		filtered = keep
	}
	if liveOnly != nil && *liveOnly {
		keep := filtered[:0:0]
		for _, item := range filtered {
			if item.Live {
				keep = append(keep, item)
			}
		}
		filtered = keep
	}
	return filtered
}

// LimitStreamers truncates the slice; an optional limit of 0 returns everything.
func LimitStreamers(data []Streamer, limit *int) []Streamer {
	if limit == nil || *limit <= 0 || *limit >= len(data) {
		return data
	}
	return data[:*limit]
}

// SortOnline returns the live streamers sorted by viewers, descending.
func SortOnline(data []Streamer) []Streamer {
	sorted := cloneStreamers(data)
	sort.SliceStable(sorted, func(i, j int) bool {
		return viewerValue(sorted[i]) > viewerValue(sorted[j])
	})
	return sorted
}

// SortLiveFirst returns streamers with live ones first (viewers desc) and
// offline ones after, sorted by parsed follower count, descending.
func SortLiveFirst(data []Streamer) []Streamer {
	sorted := cloneStreamers(data)
	sort.SliceStable(sorted, func(i, j int) bool {
		a, b := sorted[i], sorted[j]
		if a.Live != b.Live {
			return a.Live
		}
		if a.Live {
			return viewerValue(a) > viewerValue(b)
		}
		return ParseFollowerCount(a.Followers) > ParseFollowerCount(b.Followers)
	})
	return sorted
}

// SortByField sorts by one criterion in the requested direction.
func SortByField(data []Streamer, by SortBy, order SortOrder) []Streamer {
	sorted := cloneStreamers(data)
	reverse := order == SortDesc
	sort.SliceStable(sorted, func(i, j int) bool {
		c := compareBy(sorted[i], sorted[j], by)
		if reverse {
			return c > 0
		}
		return c < 0
	})
	return sorted
}

// SortMixed sorts by a (primary, secondary) tuple where both components share
// the requested direction, matching the previous tuple-key sort.
func SortMixed(data []Streamer, primary, secondary SortBy, order SortOrder) []Streamer {
	sorted := cloneStreamers(data)
	reverse := order == SortDesc
	sort.SliceStable(sorted, func(i, j int) bool {
		a, b := sorted[i], sorted[j]
		if c := compareBy(a, b, primary); c != 0 {
			if reverse {
				return c > 0
			}
			return c < 0
		}
		c := compareBy(a, b, secondary)
		if reverse {
			return c > 0
		}
		return c < 0
	})
	return sorted
}

func compareBy(a, b Streamer, by SortBy) int {
	switch by {
	case SortFollowers:
		return cmpInt(ParseFollowerCount(a.Followers), ParseFollowerCount(b.Followers))
	case SortViewers:
		return cmpInt(viewerValue(a), viewerValue(b))
	case SortUsername:
		return strings.Compare(strings.ToLower(a.Username), strings.ToLower(b.Username))
	case SortLiveStatus:
		return cmpInt(boolInt(a.Live), boolInt(b.Live))
	default:
		return 0
	}
}

func viewerValue(s Streamer) int {
	if s.Viewers == nil {
		return 0
	}
	return *s.Viewers
}

func boolInt(v bool) int {
	if v {
		return 1
	}
	return 0
}

func cmpInt(a, b int) int {
	switch {
	case a < b:
		return -1
	case a > b:
		return 1
	default:
		return 0
	}
}

func cloneStreamers(data []Streamer) []Streamer {
	if len(data) == 0 {
		return []Streamer{}
	}
	out := make([]Streamer, len(data))
	copy(out, data)
	return out
}

// RoundTo2 emulates Python's round(value, 2) (round-half-even on the binary
// double) for the statistics percentages.
func RoundTo2(v float64) float64 {
	out, _ := strconv.ParseFloat(strconv.FormatFloat(v, 'f', 2, 64), 64)
	return out
}

// StreamersStats is the payload of GET /api/streamers/stats.
type StreamersStats struct {
	TotalStreamers      int     `json:"total_streamers"`
	OnlineStreamers     int     `json:"online_streamers"`
	OfflineStreamers    int     `json:"offline_streamers"`
	VerifiedStreamers   int     `json:"verified_streamers"`
	VerifiedOnline      int     `json:"verified_online"`
	TotalViewers        int     `json:"total_viewers"`
	TotalFollowers      int     `json:"total_followers"`
	OnlinePercentage    float64 `json:"online_percentage"`
	VerifiedPercentage  float64 `json:"verified_percentage"`
	LastUpdated         string  `json:"last_updated"`
	CacheRefreshed      bool    `json:"cache_refreshed"`
}

// BuildStats computes the statistics payload for the given data.
func BuildStats(data []Streamer, cacheRefreshed bool) StreamersStats {
	total := len(data)
	online := 0
	verified := 0
	verifiedOnline := 0
	totalViewers := 0
	totalFollowers := 0

	for _, item := range data {
		if item.Live {
			online++
			totalViewers += viewerValue(item)
		}
		if item.Verified {
			verified++
			if item.Live {
				verifiedOnline++
			}
		}
		totalFollowers += ParseFollowerCount(item.Followers)
	}

	onlinePct, verifiedPct := 0.0, 0.0
	if total > 0 {
		onlinePct = RoundTo2(float64(online) / float64(total) * 100)
		verifiedPct = RoundTo2(float64(verified) / float64(total) * 100)
	}

	return StreamersStats{
		TotalStreamers:     total,
		OnlineStreamers:    online,
		OfflineStreamers:   total - online,
		VerifiedStreamers:  verified,
		VerifiedOnline:     verifiedOnline,
		TotalViewers:       totalViewers,
		TotalFollowers:     totalFollowers,
		OnlinePercentage:   onlinePct,
		VerifiedPercentage: verifiedPct,
		LastUpdated:        "real-time",
		CacheRefreshed:     cacheRefreshed,
	}
}

// Response is the wire shape of one streamer entry; the cache-only game and
// title fields are stripped, matching the previous StreamerResponse model.
type Response struct {
	Username  string `json:"username"`
	Followers string `json:"followers"`
	Img       string `json:"img"`
	Live      bool   `json:"live"`
	Verified  bool   `json:"verified"`
	Viewers   *int   `json:"viewers"`
}

// ToResponse strips the cache-only fields (game/title).
func ToResponse(data []Streamer) []Response {
	out := make([]Response, len(data))
	for i, item := range data {
		out[i] = Response{
			Username:  item.Username,
			Followers: item.Followers,
			Img:       item.Img,
			Live:      item.Live,
			Verified:  item.Verified,
			Viewers:   item.Viewers,
		}
	}
	return out
}

