package service

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/twitch"
)

func TestFormatFollowerCountMatchesPython(t *testing.T) {
	cases := map[int]string{
		999:      "999",
		1000:     "1.0k",
		1234:     "1.2k",
		1500:     "1.5k",
		999_999:  "1000.0k", // float formatting of the previous backend
		1_000_000: "1.0M",
		1_234_567: "1.2M",
		2_500_000: "2.5M",
	}
	for count, want := range cases {
		if got := FormatFollowerCount(count); got != want {
			t.Fatalf("FormatFollowerCount(%d) = %q, want %q", count, got, want)
		}
	}
}

func TestParseFollowerCount(t *testing.T) {
	cases := map[string]int{
		"1.2k":    1200,
		"900":     900,
		"1.0M":    1_000_000,
		"2.5M":    2_500_000,
		"":        0,
		"garbage": 0,
	}
	for in, want := range cases {
		if got := ParseFollowerCount(in); got != want {
			t.Fatalf("ParseFollowerCount(%q) = %d, want %d", in, got, want)
		}
	}
}

func TestRoundTo2MatchesPython(t *testing.T) {
	cases := map[float64]float64{
		45.161290322580644: 45.16,
		0:                  0,
		100:                100,
		2.675:              2.67, // Python round(2.675, 2) == 2.67 (binary float)
		1.005:              1.0,
	}
	for in, want := range cases {
		if got := RoundTo2(in); got != want {
			t.Fatalf("RoundTo2(%v) = %v, want %v", in, got, want)
		}
	}
}

func fixtureData() []Streamer {
	v100 := 100
	v20 := 20
	vNil := (*int)(nil)
	game := "VALORANT"
	return []Streamer{
		{Username: "liveVerified", Followers: "1.2k", Img: "https://img/1", Live: true, Verified: true, Viewers: &v100, Game: &game, Title: &game},
		{Username: "livePlain", Followers: "900", Img: "https://img/2", Live: true, Verified: false, Viewers: &v20},
		{Username: "offlineVerified", Followers: "1.0M", Img: "https://img/3", Live: false, Verified: true, Viewers: vNil},
		{Username: "OfflinePlain", Followers: "999", Img: "https://img/4", Live: false, Verified: false, Viewers: vNil},
	}
}

func usernames(data []Streamer) []string {
	out := make([]string, 0, len(data))
	for _, s := range data {
		out = append(out, s.Username)
	}
	return out
}

func TestSortOnline(t *testing.T) {
	got := usernames(SortOnline(fixtureData()))
	want := []string{"liveVerified", "livePlain", "offlineVerified", "OfflinePlain"}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("sort online: got %v want %v", got, want)
		}
	}
}

func TestSortLiveFirstOfflineByFollowers(t *testing.T) {
	got := usernames(SortLiveFirst(fixtureData()))
	want := []string{"liveVerified", "livePlain", "offlineVerified", "OfflinePlain"}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("sort live first: got %v want %v", got, want)
		}
	}
}

func TestSortByFieldUsernameCaseInsensitive(t *testing.T) {
	data := []Streamer{
		{Username: "b_streamer"},
		{Username: "A_streamer"},
		{Username: "c_streamer"},
	}
	asc := usernames(SortByField(data, SortUsername, SortAsc))
	if asc[0] != "A_streamer" || asc[2] != "c_streamer" {
		t.Fatalf("username asc: %v", asc)
	}
	desc := usernames(SortByField(data, SortUsername, SortDesc))
	if desc[0] != "c_streamer" || desc[2] != "A_streamer" {
		t.Fatalf("username desc: %v", desc)
	}
}

func TestSortStabilityForTies(t *testing.T) {
	data := []Streamer{
		{Username: "first", Followers: "100"},
		{Username: "second", Followers: "100"},
		{Username: "third", Followers: "100"},
	}
	got := usernames(SortByField(data, SortFollowers, SortDesc))
	want := []string{"first", "second", "third"}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("stable ties expected, got %v", got)
		}
	}
}

func TestSortMixedTupleDirection(t *testing.T) {
	got := usernames(SortMixed(fixtureData(), SortLiveStatus, SortFollowers, SortDesc))
	// live first by viewers desc, then offline by followers desc.
	want := []string{"liveVerified", "livePlain", "offlineVerified", "OfflinePlain"}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("mixed sort desc: got %v want %v", got, want)
		}
	}
	asc := usernames(SortMixed(fixtureData(), SortLiveStatus, SortFollowers, SortAsc))
	if asc[0] != "OfflinePlain" {
		t.Fatalf("mixed sort asc must flip both components: %v", asc)
	}
}

func TestBuildStats(t *testing.T) {
	stats := BuildStats(fixtureData(), false)
	if stats.TotalStreamers != 4 || stats.OnlineStreamers != 2 || stats.OfflineStreamers != 2 ||
		stats.VerifiedStreamers != 2 || stats.VerifiedOnline != 1 {
		t.Fatalf("counts wrong: %+v", stats)
	}
	if stats.TotalViewers != 120 || stats.TotalFollowers != 1_000_000+900+1200+999 {
		t.Fatalf("sums wrong: %+v", stats)
	}
	if stats.OnlinePercentage != 50 || stats.VerifiedPercentage != 50 {
		t.Fatalf("percentages wrong: %+v", stats)
	}
	if stats.LastUpdated != "real-time" || stats.CacheRefreshed {
		t.Fatalf("metadata wrong: %+v", stats)
	}

	empty := BuildStats([]Streamer{}, true)
	if empty.TotalStreamers != 0 || empty.OnlinePercentage != 0 || empty.VerifiedPercentage != 0 || !empty.CacheRefreshed {
		t.Fatalf("empty stats wrong: %+v", empty)
	}
}

func TestToResponseStripsCacheFields(t *testing.T) {
	out := ToResponse(fixtureData())
	raw, err := marshalForTest(out)
	if err != nil {
		t.Fatal(err)
	}
	// Wire response must not include game/title keys.
	if strings.Contains(raw, `"game"`) || strings.Contains(raw, `"title"`) {
		t.Fatalf("cache fields leaked into response: %s", raw)
	}
}

// fakeCache is an in-memory cache client with corruption and failure modes.
type fakeCache struct {
	mu      sync.Mutex
	store   map[string]string
	getErr  error
	failGet bool
	gets    atomic.Int64
	sets    atomic.Int64
}

func newFakeCache() *fakeCache {
	return &fakeCache{store: map[string]string{}}
}

func (c *fakeCache) Get(_ context.Context, key string) (string, error) {
	c.gets.Add(1)
	if c.failGet {
		return "", errors.New("redis down")
	}
	if c.getErr != nil {
		return "", c.getErr
	}
	v, ok := c.store[key]
	if !ok {
		return "", cache.ErrMiss
	}
	return v, nil
}

func (c *fakeCache) SetEx(_ context.Context, key, value string, _ time.Duration) error {
	c.mu.Lock()
	c.store[key] = value
	c.mu.Unlock()
	c.sets.Add(1)
	return nil
}

func (c *fakeCache) Del(_ context.Context, keys ...string) error {
	c.mu.Lock()
	for _, k := range keys {
		delete(c.store, k)
	}
	c.mu.Unlock()
	return nil
}

func (c *fakeCache) Ping(context.Context) error { return nil }

func (c *fakeCache) Incr(context.Context, string) (int64, error) { return 1, nil }

func (c *fakeCache) Expire(context.Context, string, time.Duration) error { return nil }

// fakeTwitch implements the client surface used by the service.
type fakeTwitch struct {
	mu      sync.Mutex
	streams map[string]twitch.StreamInfo
	users   map[string]twitch.UserInfo
	calls   atomic.Int64
	delay   time.Duration
}

func (f *fakeTwitch) slow(ctx context.Context) {
	if f.delay > 0 {
		select {
		case <-time.After(f.delay):
		case <-ctx.Done():
		}
	}
}

func (f *fakeTwitch) GetStreamsStatus(ctx context.Context, names []string) map[string]twitch.StreamInfo {
	f.calls.Add(1)
	f.slow(ctx)
	out := map[string]twitch.StreamInfo{}
	for _, n := range names {
		if s, ok := f.streams[n]; ok {
			out[n] = s
		} else {
			out[n] = twitch.StreamInfo{}
		}
	}
	return out
}

func (f *fakeTwitch) GetUsersInfo(ctx context.Context, names []string) map[string]twitch.UserInfo {
	f.calls.Add(1)
	f.slow(ctx)
	out := map[string]twitch.UserInfo{}
	for _, n := range names {
		if u, ok := f.users[n]; ok {
			out[n] = u
		}
	}
	return out
}

func newTestService(client *fakeTwitch, cacheClient cache.Client) *StreamersService {
	names := []string{"liveVerified", "livePlain", "offlineVerified", "OfflinePlain"}
	return NewStreamers(client, cacheClient, nil, names)
}

func newFakeTwitch() *fakeTwitch {
	v100, v20 := 100, 20
	return &fakeTwitch{
		streams: map[string]twitch.StreamInfo{
			"liveVerified": {Live: true, Viewers: &v100, Game: "VALORANT", Title: "match"},
			"livePlain":    {Live: true, Viewers: &v20},
		},
		users: map[string]twitch.UserInfo{
			"liveVerified":     {ID: "1", Login: "liveVerified", Followers: 1234, Verified: true, ProfileImageURL: "https://img/1", BroadcasterType: "partner"},
			"livePlain":        {ID: "2", Login: "livePlain", Followers: 900, ProfileImageURL: "https://img/2"},
			"offlineVerified":  {ID: "3", Login: "offlineVerified", Followers: 1_000_000, Verified: true, ProfileImageURL: "https://img/3", BroadcasterType: "partner"},
			"OfflinePlain":     {ID: "4", Login: "OfflinePlain", Followers: 999, ProfileImageURL: "https://img/4"},
		},
	}
}

func TestServiceUpdateBuildsCacheShape(t *testing.T) {
	client := newFakeTwitch()
	mem := newFakeCache()
	svc := newTestService(client, mem)

	data := svc.Update(context.Background())
	if len(data) != 4 {
		t.Fatalf("expected all usernames, got %d", len(data))
	}
	if data[0].Followers != "1.2k" || data[0].Img != "https://img/1" || !data[0].Verified || data[0].Viewers == nil || *data[0].Viewers != 100 {
		t.Fatalf("live verified entry wrong: %+v", data[0])
	}
	if data[1].Verified || data[1].Viewers == nil || *data[1].Viewers != 20 {
		t.Fatalf("live plain entry wrong: %+v", data[1])
	}
	if data[2].Live || data[2].Viewers != nil {
		t.Fatalf("offline entry wrong: %+v", data[2])
	}
	if data[0].Game == nil || data[0].Title == nil {
		t.Fatalf("cache keeps game/title for live streamers: %+v", data[0])
	}
	if data[2].Game != nil || data[2].Title != nil {
		t.Fatalf("offline streamers must have null game/title: %+v", data[2])
	}
	if mem.sets.Load() != 1 || client.calls.Load() != 2 {
		t.Fatalf("cache write / twitch calls wrong: %d/%d", mem.sets.Load(), client.calls.Load())
	}
}

func TestServiceCacheHitSkipsTwitch(t *testing.T) {
	client := newFakeTwitch()
	mem := newFakeCache()
	svc := newTestService(client, mem)
	svc.Update(context.Background())

	callsBefore := client.calls.Load()
	data, err := svc.GetData(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if len(data) != 4 {
		t.Fatalf("cache data wrong: %d", len(data))
	}
	if client.calls.Load() != callsBefore {
		t.Fatal("cache hit must not call Twitch")
	}
}

func TestServiceRefreshBypassesCache(t *testing.T) {
	client := newFakeTwitch()
	mem := newFakeCache()
	svc := newTestService(client, mem)
	svc.Update(context.Background())

	callsBefore := client.calls.Load()
	if _, err := svc.GetData(context.Background(), true); err != nil {
		t.Fatal(err)
	}
	if client.calls.Load() <= callsBefore {
		t.Fatal("refresh_cache=true must hit Twitch")
	}
}

func TestServiceCorruptCacheFallsBack(t *testing.T) {
	client := newFakeTwitch()
	mem := newFakeCache()
	mem.store[StreamersCacheKey] = "{not json"
	svc := newTestService(client, mem)

	data, err := svc.GetData(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if len(data) != 4 {
		t.Fatalf("corrupt cache must fall back to fetch: %d", len(data))
	}
}

func TestServiceCacheDownStillServes(t *testing.T) {
	client := newFakeTwitch()
	mem := newFakeCache()
	mem.failGet = true
	svc := newTestService(client, mem)

	data, err := svc.GetData(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if len(data) != 4 {
		t.Fatalf("cache outage must degrade to fetch: %d", len(data))
	}
}

func TestServiceNoCacheClientStillServes(t *testing.T) {
	client := newFakeTwitch()
	svc := newTestService(client, nil)

	data, err := svc.GetData(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if len(data) != 4 {
		t.Fatalf("no-cache service must still fetch: %d", len(data))
	}
}

func TestServiceSingleFlight(t *testing.T) {
	client := newFakeTwitch()
	mem := newFakeCache()
	svc := newTestService(client, mem)

	client.delay = 50 * time.Millisecond

	var wg sync.WaitGroup
	callsBefore := client.calls.Load()
	for range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			svc.Update(context.Background())
		}()
	}
	wg.Wait()
	if got := client.calls.Load() - callsBefore; got != 2 {
		t.Fatalf("concurrent refreshes must collapse to one fetch (2 twitch calls), got %d", got)
	}
}

func TestStreamerUsernamesIsThirtyOne(t *testing.T) {
	if len(StreamerUsernames) != 31 {
		t.Fatalf("streamer list must stay at 31 entries, got %d", len(StreamerUsernames))
	}
}

// marshalForTest serializes a value for wire-shape assertions.
func marshalForTest(v any) (string, error) {
	raw, err := json.Marshal(v)
	return string(raw), err
}
