package httpapi

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"gorm.io/gorm"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/config"
	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
	"github.com/ValoryLabs/monorepo/apps/api/internal/scheduler"
	"github.com/ValoryLabs/monorepo/apps/api/internal/service"
	"github.com/ValoryLabs/monorepo/apps/api/internal/store"
	"github.com/ValoryLabs/monorepo/apps/api/internal/twitch"
)

// pythonJoseFixtureToken is an HS256 token produced by a standard JWT stack
// (python-jose-compatible shape): sub/username/twitch_id/type claims + exp.
const pythonJoseFixtureToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0MiIsInVzZXJuYW1lIjoiZml4dHVyZXVzZXIiLCJ0d2l0Y2hfaWQiOiI5OTEyMzQ1NiIsInR5cGUiOiJhY2Nlc3NfdG9rZW4iLCJleHAiOjk5OTk5OTk5OTl9._v_XrR8wcEIYDyKlO2mLWK-5dJPbCJKRhSOK59rm7Hk"

const fixtureSecret = "fixture-secret"

func testConfig(debug bool) config.Config {
	return config.Config{
		Debug:                   debug,
		SecretKey:               fixtureSecret,
		Algorithm:               "HS256",
		AppFrontend:             "valory.su",
		AppBackend:              "api.valory.su",
		TwitchClientID:          "oauth-client-id",
		TwitchClientSecret:      "oauth-client-secret",
		TwitchClientIDForClient: "app-client-id",
		TwitchAccessToken:       "app-access-token",
	}
}

func discardLogger() *slog.Logger { return slog.New(slog.DiscardHandler) }

// fakeStore implements StoreAPI in memory.
type fakeStore struct {
	mu sync.Mutex

	users    map[int64]*model.User
	overlays map[string]*model.Overlay
	nextID   int64

	createErr error
}

func newFakeStore() *fakeStore {
	return &fakeStore{users: map[int64]*model.User{}, overlays: map[string]*model.Overlay{}, nextID: 1}
}

func (*fakeStore) Ping(context.Context) error { return nil }

func (s *fakeStore) putUser(u *model.User) *model.User {
	s.mu.Lock()
	defer s.mu.Unlock()
	// Re-keying a record (the python-jose fixture aligns the seeded user to
	// sub 42) must not resurrect it under the stale ID.
	for id, existing := range s.users {
		if existing == u && id != u.ID {
			delete(s.users, id)
			// The overlay belongs to the record, not its numeric key.
			for _, o := range s.overlays {
				if o.UserID == id {
					o.UserID = u.ID
				}
			}
		}
	}
	if u.ID == 0 {
		u.ID = s.nextID
		s.nextID++
	}
	s.users[u.ID] = u
	return u
}

func (s *fakeStore) putOverlay(o *model.Overlay) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if o.ID == uuid.Nil {
		o.ID = uuid.New()
	}
	applyOverlayDefaults(o)
	s.overlays[o.ID.String()] = o
}

// applyOverlayDefaults fills zero-value columns with the defaults the
// Postgres schema (001_baseline.sql) applies on insert; the real store relies
// on those column DEFAULTs, the in-memory fake mirrors them.
func applyOverlayDefaults(o *model.Overlay) {
	if o.OverlayStyle == "" {
		o.OverlayStyle = "old"
	}
	if o.Name == "" {
		o.Name = "Main"
	}
	if o.AutoAccentMode == "" {
		o.AutoAccentMode = "off"
	}
	if o.AgentRoleOverride == "" {
		o.AgentRoleOverride = "auto"
	}
	if o.BackgroundColor == "" {
		o.BackgroundColor = "#07090E"
	}
	if o.TextColor == "" {
		o.TextColor = "#f2f2f2"
	}
	if o.PrimaryColor == "" {
		o.PrimaryColor = "#f2f2f2"
	}
	if o.OverlayFont == "" {
		o.OverlayFont = "Inter"
	}
	if o.WinColor == "" {
		o.WinColor = "#00FFE3"
	}
	if o.LoseColor == "" {
		o.LoseColor = "#FF7986"
	}
	if o.ProgressColor == "" {
		o.ProgressColor = "#00FFE3"
	}
	if o.ProgressBgColor == "" {
		o.ProgressBgColor = "#f2f2f2"
	}
	if o.CapsuleColorMode == "" {
		o.CapsuleColorMode = "static"
	}
	if o.CapsuleColor == "" {
		o.CapsuleColor = "#f4f4f6"
	}
	if o.CamBarWidth == 0 {
		o.CamBarWidth = 360
	}
	if o.CornerPosition == "" {
		o.CornerPosition = "top_right"
	}
	if o.OverlayLanguage == "" {
		o.OverlayLanguage = "auto"
	}
}

func (s *fakeStore) FindUserByID(_ context.Context, id int64) (*model.User, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	u, ok := s.users[id]
	if !ok {
		return nil, gorm.ErrRecordNotFound
	}
	return u, nil
}

func (s *fakeStore) FindUserByTwitchID(_ context.Context, twitchID string) (*model.User, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, u := range s.users {
		if u.TwitchID != nil && *u.TwitchID == twitchID {
			return u, nil
		}
	}
	return nil, gorm.ErrRecordNotFound
}

func (s *fakeStore) CreateTwitchUser(_ context.Context, info store.TwitchUser) (*model.User, error) {
	if s.createErr != nil {
		return nil, s.createErr
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	user := &model.User{
		Username:          info.Login,
		AvatarURL:         ptr(info.ProfileImageURL),
		TwitchID:          ptr(info.ID),
		BroadcasterType:   ptr(info.BroadcasterType),
		TwitchDisplayName: ptr(info.DisplayName),
	}
	user.ID = s.nextID
	s.nextID++
	s.users[user.ID] = user
	overlay := store.DefaultOverlay(user.ID)
	overlay.ID = uuid.New()
	applyOverlayDefaults(overlay)
	s.overlays[overlay.ID.String()] = overlay
	return user, nil
}

func (s *fakeStore) SetRiotID(_ context.Context, userID int64, riotID string) (bool, error) {
	return s.setUserField(userID, "RiotID", riotID)
}

func (s *fakeStore) SetHdevAPIKey(_ context.Context, userID int64, key string) (bool, error) {
	return s.setUserField(userID, "HdevAPIKey", key)
}

func (s *fakeStore) setUserField(userID int64, field, value string) (bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	u, ok := s.users[userID]
	if !ok {
		return false, nil
	}
	switch field {
	case "RiotID":
		u.RiotID = ptr(value)
	case "HdevAPIKey":
		u.HdevAPIKey = ptr(value)
	}
	return true, nil
}

func (s *fakeStore) FindOverlayByID(_ context.Context, id uuid.UUID) (*model.Overlay, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	o, ok := s.overlays[id.String()]
	if !ok {
		return nil, gorm.ErrRecordNotFound
	}
	return o, nil
}

func (s *fakeStore) FindOverlayByUserID(_ context.Context, userID int64) (*model.Overlay, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var found []*model.Overlay
	for _, o := range s.overlays {
		if o.UserID == userID {
			found = append(found, o)
		}
	}
	if len(found) == 0 {
		return nil, gorm.ErrRecordNotFound
	}
	if len(found) > 1 {
		return nil, store.ErrMultipleOverlays
	}
	return found[0], nil
}

func (s *fakeStore) FindOverlaysByUserID(_ context.Context, userID int64) ([]*model.Overlay, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var found []*model.Overlay
	for _, o := range s.overlays {
		if o.UserID == userID {
			found = append(found, o)
		}
	}
	return found, nil
}

func (s *fakeStore) CreateOverlayForUser(_ context.Context, userID int64, patch map[string]any) (*model.Overlay, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	o := store.DefaultOverlay(userID)
	o.ID = uuid.New()
	applyOverlayDefaults(o)
	applyOverlayPatch(o, patch)
	s.overlays[o.ID.String()] = o
	return o, nil
}

func (s *fakeStore) SaveOverlaySettingsByID(_ context.Context, userID int64, id uuid.UUID, patch map[string]any) (*model.Overlay, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	o, ok := s.overlays[id.String()]
	if !ok || o.UserID != userID {
		return nil, gorm.ErrRecordNotFound
	}
	applyOverlayPatch(o, patch)
	return o, nil
}

func (s *fakeStore) DeleteOverlayByID(_ context.Context, userID int64, id uuid.UUID) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	o, ok := s.overlays[id.String()]
	if !ok || o.UserID != userID {
		return gorm.ErrRecordNotFound
	}
	delete(s.overlays, id.String())
	return nil
}

func (s *fakeStore) SaveOverlaySettings(_ context.Context, userID int64, patch map[string]any) (*model.Overlay, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, o := range s.overlays {
		if o.UserID == userID {
			applyOverlayPatch(o, patch)
			return o, nil
		}
	}
	o := store.DefaultOverlay(userID)
	o.ID = uuid.New()
	applyOverlayPatch(o, patch)
	s.overlays[o.ID.String()] = o
	return o, nil
}

// applyOverlayPatch maps DB column names onto model fields.
func applyOverlayPatch(o *model.Overlay, patch map[string]any) {
	for k, v := range patch {
		switch k {
		case "overlay_style":
			o.OverlayStyle = v.(string)
		case "name":
			o.Name = v.(string)
		case "auto_accent_mode":
			o.AutoAccentMode = v.(string)
		case "animations_enabled":
			o.AnimationsEnabled = v.(bool)
		case "disabled_shield_indicator":
			o.DisabledShieldIndicator = v.(bool)
		case "agent_role_override":
			o.AgentRoleOverride = v.(string)
		case "capsule_color_mode":
			o.CapsuleColorMode = v.(string)
		case "capsule_color":
			o.CapsuleColor = v.(string)
		case "cam_bar_width":
			o.CamBarWidth = v.(int)
		case "corner_position":
			o.CornerPosition = v.(string)
		case "disabled_accent_bar":
			o.DisabledAccentBar = v.(bool)
		case "background_color":
			o.BackgroundColor = v.(string)
		case "disabled_background":
			o.DisabledBackground = v.(bool)
		case "disabled_border":
			o.DisabledBorder = v.(bool)
		case "disabled_blur":
			o.DisabledBlur = v.(bool)
		case "disabled_shadow":
			o.DisabledShadow = v.(bool)
		case "disabled_background_gradient":
			o.DisabledBackgroundGradient = v.(bool)
		case "disabled_glow_effect":
			o.DisabledGlowEffect = v.(bool)
		case "disabled_peak_rank_icon":
			o.DisabledPeakRankIcon = v.(bool)
		case "disabled_leaderboard_place":
			o.DisabledLeaderboardPlace = v.(bool)
		case "disabled_peak_rr":
			o.DisabledPeakRR = v.(bool)
		case "text_color":
			o.TextColor = v.(string)
		case "primary_color":
			o.PrimaryColor = v.(string)
		case "overlay_font":
			o.OverlayFont = v.(string)
		case "overlay_language":
			o.OverlayLanguage = v.(string)
		case "win_color":
			o.WinColor = v.(string)
		case "lose_color":
			o.LoseColor = v.(string)
		case "disabled_win_lose":
			o.DisabledWinLose = v.(bool)
		case "disabled_last_match_points":
			o.DisabledLastMatchPoints = v.(bool)
		case "disabled_slot_underline":
			o.DisabledSlotUnderline = v.(bool)
		case "disabled_progress":
			o.DisabledProgress = v.(bool)
		case "progress_color":
			o.ProgressColor = v.(string)
		case "progress_bg_color":
			o.ProgressBgColor = v.(string)
		}
	}
}

func ptr(v string) *string {
	if v == "" {
		return nil
	}
	return &v
}

func strPtr(v string) *string { return &v }

// fakeCache implements cache.Client and records writes.
type fakeCache struct {
	mu    sync.Mutex
	store map[string]string
	ttls  map[string]time.Duration
}

func newFakeCache() *fakeCache {
	return &fakeCache{store: map[string]string{}, ttls: map[string]time.Duration{}}
}

func (c *fakeCache) Get(_ context.Context, key string) (string, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	v, ok := c.store[key]
	if !ok {
		return "", cache.ErrMiss
	}
	return v, nil
}

func (c *fakeCache) SetEx(_ context.Context, key, value string, ttl time.Duration) error {
	c.mu.Lock()
	c.store[key] = value
	c.ttls[key] = ttl
	c.mu.Unlock()
	return nil
}

func (c *fakeCache) Del(_ context.Context, keys ...string) error {
	c.mu.Lock()
	for _, k := range keys {
		delete(c.store, k)
		delete(c.ttls, k)
	}
	c.mu.Unlock()
	return nil
}

func (c *fakeCache) Incr(_ context.Context, key string) (int64, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	n, _ := strconv.ParseInt(c.store[key], 10, 64)
	n++
	c.store[key] = strconv.FormatInt(n, 10)
	return n, nil
}

func (c *fakeCache) Expire(_ context.Context, key string, ttl time.Duration) error {
	c.mu.Lock()
	c.ttls[key] = ttl
	c.mu.Unlock()
	return nil
}

func (c *fakeCache) Ping(context.Context) error { return nil }

// testAPI wires a full app with httptest-backed Twitch servers.
type testAPI struct {
	app     *fiber.App
	cfg     config.Config
	st      *fakeStore
	cache   *fakeCache
	oauth   *httptest.Server
	helix   *httptest.Server
	exchN   int
	exchMut sync.Mutex
}

func newTestAPI(t *testing.T, debug bool, mutate func(*testAPI)) *testAPI {
	t.Helper()

	ta := &testAPI{
		cfg:   testConfig(debug),
		st:    newFakeStore(),
		cache: newFakeCache(),
	}

	// Twitch fixtures.
	ta.oauth = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		ta.exchMut.Lock()
		ta.exchN++
		ta.exchMut.Unlock()
		_ = json.NewEncoder(w).Encode(map[string]any{"access_token": "user-access-token-1"})
	}))
	t.Cleanup(ta.oauth.Close)

	ta.helix = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/helix/users" && r.Header.Get("Authorization") == "Bearer user-access-token-1" {
			_ = json.NewEncoder(w).Encode(map[string]any{
				"data": []map[string]any{{
					"id": "99123456", "login": "fixtureuser", "display_name": "FixtureUser",
					"profile_image_url": "https://img.example/fixture", "broadcaster_type": "affiliate",
				}},
			})
			return
		}
		if strings.HasSuffix(r.URL.Path, "/helix/streams") || strings.HasSuffix(r.URL.Path, "/helix/users") {
			_ = json.NewEncoder(w).Encode(map[string]any{"data": []any{}})
			return
		}
		if strings.HasSuffix(r.URL.Path, "/helix/channels/followers") {
			_ = json.NewEncoder(w).Encode(map[string]any{"total": 0})
			return
		}
		w.WriteHeader(http.StatusNotFound)
	}))
	t.Cleanup(ta.helix.Close)

	if mutate != nil {
		mutate(ta)
	}

	client := twitch.New(nil, ta.oauth.URL, ta.helix.URL, ta.cfg)
	streamersSvc := service.NewStreamers(client, ta.cache, discardLogger(), []string{"alpha", "beta"})

	app, err := New(ta.cfg, Dependencies{
		Store:     ta.st,
		Cache:     ta.cache,
		Twitch:    client,
		Streamers: streamersSvc,
		Scheduler: nil,
		Clock:     func() time.Time { return time.Unix(1765432100, 123456000).UTC() },
	}, discardLogger())
	if err != nil {
		t.Fatal(err)
	}
	ta.app = app
	return ta
}

// get issues a GET request against the test app.
func (ta *testAPI) get(t *testing.T, url string) *http.Response {
	t.Helper()
	return ta.do(t, http.MethodGet, url, nil, nil)
}

func (ta *testAPI) do(t *testing.T, method, url string, body []byte, cookies map[string]string) *http.Response {
	t.Helper()
	req := httptest.NewRequest(method, url, bytes.NewReader(body))
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for k, v := range cookies {
		req.AddCookie(&http.Cookie{Name: k, Value: v})
	}
	resp, err := ta.app.Test(req)
	if err != nil {
		t.Fatalf("%s %s: %v", method, url, err)
	}
	return resp
}

// body reads and unmarshals a JSON response body.
func body(t *testing.T, resp *http.Response) map[string]any {
	t.Helper()
	var out map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		t.Fatalf("invalid JSON body: %v", err)
	}
	return out
}

func detail(t *testing.T, resp *http.Response) string {
	t.Helper()
	return fmt.Sprint(body(t, resp)["detail"])
}

// issueToken signs a token the way the production code does.
func issueToken(t *testing.T, cfg config.Config, alg string, userID int64, exp time.Time) string {
	t.Helper()
	return mustToken(t, cfg, strconv.FormatInt(userID, 10), alg, exp)
}

// mustToken signs a token with an arbitrary sub and algorithm.
func mustToken(t *testing.T, cfg config.Config, sub, alg string, exp time.Time) string {
	t.Helper()
	signingKey, _, err := cfg.JWTKeys()
	if err != nil {
		t.Fatal(err)
	}
	claims := jwt.MapClaims{"sub": sub, "username": "fixtureuser", "type": "access_token", "exp": exp.Unix()}
	signed, err := jwt.NewWithClaims(jwt.GetSigningMethod(alg), claims).SignedString(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	return signed
}

// seedUser creates a user with one overlay.
func seedUser(t *testing.T, ta *testAPI) (*model.User, *model.Overlay) {
	t.Helper()
	user := ta.st.putUser(&model.User{
		Username:          "fixtureuser",
		TwitchID:          strPtr("99123456"),
		TwitchDisplayName: strPtr("FixtureUser"),
	})
	overlay := &model.Overlay{ID: uuid.New(), UserID: user.ID, OverlayType: "valorant", OverlayStyle: "old"}
	ta.st.putOverlay(overlay)
	return user, overlay
}

func TestUsersMeMissingCookie(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	resp := ta.get(t, "/api/users/me")
	if resp.StatusCode != http.StatusUnauthorized {
		t.Fatalf("status: %d", resp.StatusCode)
	}
	if d := detail(t, resp); d != "Token is missing in cookies" {
		t.Fatalf("detail: %q", d)
	}
}

func TestUsersMePythonJoseFixtureAccepted(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, _ := seedUser(t, ta)
	// The fixture token carries sub "42"; align the store record.
	user.ID = 42
	ta.st.putUser(user)

	resp := ta.do(t, "GET", "/api/users/me", nil, map[string]string{"Authorization": pythonJoseFixtureToken})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("python-jose compatible token must be accepted, got %d: %s", resp.StatusCode, detail(t, resp))
	}
	profile := body(t, resp)
	if profile["id"].(float64) != 42 || profile["username"] != "fixtureuser" {
		t.Fatalf("profile wrong: %+v", profile)
	}
	// Nullable fields must serialize as explicit null, not be omitted.
	if v, ok := profile["broadcaster_type"]; !ok || v != nil {
		t.Fatalf("broadcaster_type must be explicit null: %v %v", v, ok)
	}
	if v, ok := profile["avatar_url"]; !ok || v != nil {
		t.Fatalf("avatar_url must be explicit null: %v %v", v, ok)
	}
	if _, err := uuid.Parse(profile["overlay_id"].(string)); err != nil {
		t.Fatalf("overlay_id must be a UUID: %v", err)
	}
}

func TestUsersMeAuthFailures(t *testing.T) {
	cfg := testConfig(true)
	ta := newTestAPI(t, true, nil)
	seedUser(t, ta)

	expired := issueToken(t, cfg, "HS256", 1, time.Now().Add(-time.Minute))
	badSignature := issueToken(t, cfg, "HS256", 1, time.Now().Add(time.Hour)) + "x"
	wrongAlg := mustToken(t, cfg, "1", "HS512", time.Now().Add(time.Hour))

	cases := []struct {
		name   string
		token  string
		status int
		want   string
	}{
		{"expired", expired, 401, "JWT token has expired"},
		{"bad signature", badSignature, 401, "JWT decode error"},
		{"garbage", "not.a.token", 401, "JWT decode error"},
		{"wrong algorithm", wrongAlg, 401, "JWT decode error"},
		{"non-numeric sub", mustToken(t, cfg, "abc", "HS256", time.Now().Add(time.Hour)), 401, "JWT decode error"},
	}
	for _, tc := range cases {
		resp := ta.do(t, "GET", "/api/users/me", nil, map[string]string{"Authorization": tc.token})
		if resp.StatusCode != tc.status {
			t.Fatalf("%s: status %d", tc.name, resp.StatusCode)
		}
		if d := detail(t, resp); d != tc.want {
			t.Fatalf("%s: detail %q want %q", tc.name, d, tc.want)
		}
	}
}

func TestUsersMeDeletedUser(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	token := issueToken(t, ta.cfg, "HS256", 999, time.Now().Add(time.Hour))
	resp := ta.do(t, "GET", "/api/users/me", nil, map[string]string{"Authorization": token})
	if resp.StatusCode != 401 || detail(t, resp) != "User not found" {
		t.Fatalf("deleted user: %d %s", resp.StatusCode, detail(t, resp))
	}
}

func TestUsersMeMissingOverlayFails(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user := ta.st.putUser(&model.User{Username: "nooverlay"})
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))
	resp := ta.do(t, "GET", "/api/users/me", nil, map[string]string{"Authorization": token})
	if resp.StatusCode != 500 {
		t.Fatalf("missing overlay must fail: %d", resp.StatusCode)
	}
}

func TestRiotIDAndHdevEndpoints(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, _ := seedUser(t, ta)
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))
	authz := map[string]string{"Authorization": token}

	// Missing body field → 422 validation.
	resp := ta.do(t, "POST", "/api/users/me/riotid", []byte(`{}`), authz)
	if resp.StatusCode != 422 {
		t.Fatalf("missing field status: %d", resp.StatusCode)
	}

	// Empty value → 400.
	resp = ta.do(t, "POST", "/api/users/me/riotid", []byte(`{"riot_id":""}`), authz)
	if resp.StatusCode != 400 || detail(t, resp) != "Riot ID is empty" {
		t.Fatalf("empty riot id: %d %s", resp.StatusCode, detail(t, resp))
	}

	resp = ta.do(t, "POST", "/api/users/me/riotid", []byte(`{"riot_id":"tenz#EUW"}`), authz)
	if resp.StatusCode != 200 || body(t, resp)["message"] != "Riot ID set successfully" {
		t.Fatalf("riot id save: %d", resp.StatusCode)
	}

	resp = ta.do(t, "POST", "/api/users/me/hdev_api_key", []byte(`{"hdev_api_key":""}`), authz)
	if resp.StatusCode != 400 || detail(t, resp) != "HDEV API key is empty" {
		t.Fatalf("empty hdev key: %d %s", resp.StatusCode, detail(t, resp))
	}

	resp = ta.do(t, "POST", "/api/users/me/hdev_api_key", []byte(`{"hdev_api_key":"HDEV-KEY-1"}`), authz)
	if resp.StatusCode != 200 || body(t, resp)["message"] != "HDEV API key set successfully" {
		t.Fatalf("hdev key save: %d", resp.StatusCode)
	}
}

func TestOverlayPostPatchAndShape(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, overlay := seedUser(t, ta)
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))
	authz := map[string]string{"Authorization": token}

	resp := ta.do(t, "POST", "/api/users/me/overlay", []byte(`{
		"overlayStyle": "new_v2",
		"backgroundColor": "#aabbcc",
		"disabledBackground": true,
		"disabledBorder": false,
		"primaryTextColor": "#112233",
		"unknownField": true
	}`), authz)
	if resp.StatusCode != 200 {
		t.Fatalf("overlay post: %d %s", resp.StatusCode, detail(t, resp))
	}
	payload := body(t, resp)
	if payload["message"] != "Overlay settings saved successfully" {
		t.Fatalf("message: %v", payload["message"])
	}
	settings := payload["settings"].(map[string]any)
	if settings["overlayStyle"] != "new_v2" || settings["backgroundColor"] != "#aabbcc" ||
		settings["disabledBackground"] != true || settings["disabledBorder"] != false ||
		settings["primaryTextColor"] != "#112233" {
		t.Fatalf("settings wrong: %+v", settings)
	}
	if settings["id"] != overlay.ID.String() || settings["user_id"].(float64) != float64(user.ID) {
		t.Fatalf("system fields wrong: %+v", settings)
	}
	if _, ok := settings["is_active"]; ok {
		t.Fatalf("is_active must not be in settings: %+v", settings)
	}

	// Unmodified fields keep their prior/default values; false must persist.
	got, err := ta.st.FindOverlayByUserID(context.Background(), user.ID)
	if err != nil {
		t.Fatal(err)
	}
	if got.BackgroundColor != "#aabbcc" || got.DisabledBackground != true || got.DisabledBorder != false ||
		got.WinColor != "#00FFE3" || got.PrimaryColor != "#112233" {
		t.Fatalf("overlay state wrong: %+v", got)
	}
}

func TestOverlayAlphaRoundTrip(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, overlay := seedUser(t, ta)
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))
	authz := map[string]string{"Authorization": token}
	resp := ta.do(t, "POST", "/api/users/me/overlay", []byte(`{
        "backgroundColor":"#abcdef00", "primaryTextColor":"#112233ff",
        "winColor":"#00ffe381", "progressBgColor":"#f2f2f24c"
    }`), authz)
	if resp.StatusCode != 200 {
		t.Fatalf("save alpha: %d %s", resp.StatusCode, detail(t, resp))
	}
	settings := body(t, resp)["settings"].(map[string]any)
	if settings["backgroundColor"] != "#abcdef00" || settings["winColor"] != "#00ffe381" {
		t.Fatalf("alpha missing from settings: %+v", settings)
	}
	resp = ta.get(t, "/api/overlay/"+overlay.ID.String())
	if resp.StatusCode != 200 {
		t.Fatalf("read alpha: %d %s", resp.StatusCode, detail(t, resp))
	}
	data := body(t, resp)
	if data["background_color"] != "#ABCDEF00" || data["primary_color"] != "#112233FF" ||
		data["win_color"] != "#00FFE381" || data["progress_bg_color"] != "#F2F2F24C" ||
		data["text_color"] != "#F2F2F2" {
		t.Fatal("unexpected public overlay colors")
	}
	for _, color := range []string{"#abcdef0", "#abcdef000", "#abcdefgg", "#1234"} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"loseColor":"`+color+`"}`), authz)
		if resp.StatusCode != 422 {
			t.Fatalf("invalid color %s: got status %d", color, resp.StatusCode)
		}
	}
}

func TestOverlayNewSettingsValidationAndRoundTrip(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, overlay := seedUser(t, ta)
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))
	authz := map[string]string{"Authorization": token}

	// Verify defaults on public GET.
	resp := ta.get(t, "/api/overlay/"+overlay.ID.String())
	if resp.StatusCode != 200 {
		t.Fatalf("overlay get defaults: %d %s", resp.StatusCode, detail(t, resp))
	}
	defaults := body(t, resp)
	if defaults["capsule_color_mode"] != "static" || defaults["capsule_color"] != "#F4F4F6" ||
		defaults["cam_bar_width"].(float64) != 360 || defaults["corner_position"] != "top_right" ||
		defaults["disabled_accent_bar"] != false || defaults["disabled_blur"] != false ||
		defaults["disabled_shadow"] != false || defaults["disabled_slot_underline"] != false ||
		defaults["overlay_language"] != "auto" {
		t.Fatalf("unexpected defaults: %+v", defaults)
	}

	// Save all new fields with valid values.
	resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{
		"overlayStyle": "act_triangle",
		"capsuleColorMode": "streak",
		"capsuleColor": "#12abef80",
		"camBarWidth": 520,
		"cornerPosition": "bottom_left",
		"disabledAccentBar": true,
		"disabledBlur": true,
		"disabledShadow": true,
		"disabledSlotUnderline": true,
		"overlayLanguage": "ru"
	}`), authz)
	if resp.StatusCode != 200 {
		t.Fatalf("save new settings: %d %s", resp.StatusCode, detail(t, resp))
	}
	settings := body(t, resp)["settings"].(map[string]any)
	if settings["overlayStyle"] != "act_triangle" || settings["capsuleColorMode"] != "streak" ||
		settings["capsuleColor"] != "#12abef80" || settings["camBarWidth"].(float64) != 520 ||
		settings["cornerPosition"] != "bottom_left" || settings["disabledAccentBar"] != true ||
		settings["disabledBlur"] != true || settings["disabledShadow"] != true ||
		settings["disabledSlotUnderline"] != true || settings["overlayLanguage"] != "ru" {
		t.Fatalf("unexpected saved settings: %+v", settings)
	}

	// Verify public GET reflects saved values and uppercases capsule_color.
	resp = ta.get(t, "/api/overlay/"+overlay.ID.String())
	if resp.StatusCode != 200 {
		t.Fatalf("get saved settings: %d %s", resp.StatusCode, detail(t, resp))
	}
	data := body(t, resp)
	if data["overlay_style"] != "act_triangle" || data["capsule_color_mode"] != "streak" ||
		data["capsule_color"] != "#12ABEF80" || data["cam_bar_width"].(float64) != 520 ||
		data["corner_position"] != "bottom_left" || data["disabled_accent_bar"] != true ||
		data["disabled_blur"] != true || data["disabled_shadow"] != true ||
		data["disabled_slot_underline"] != true || data["overlay_language"] != "ru" {
		t.Fatalf("unexpected public overlay data: %+v", data)
	}

	// Verify all newly added languages, corner positions, capsule modes, styles, and width bounds.
	for _, lang := range []string{"auto", "en", "ru", "es", "de", "pt", "fr", "tr", "zh", "ja", "ko"} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"overlayLanguage":"`+lang+`"}`), authz)
		if resp.StatusCode != 200 {
			t.Fatalf("language %s: got %d %s", lang, resp.StatusCode, detail(t, resp))
		}
	}
	for _, pos := range []string{"top_right", "top_left", "bottom_right", "bottom_left", "none"} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"cornerPosition":"`+pos+`"}`), authz)
		if resp.StatusCode != 200 {
			t.Fatalf("cornerPosition %s: got %d %s", pos, resp.StatusCode, detail(t, resp))
		}
	}
	for _, mode := range []string{"static", "rank", "accent", "last_match", "session", "streak", "agent"} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"capsuleColorMode":"`+mode+`"}`), authz)
		if resp.StatusCode != 200 {
			t.Fatalf("capsuleColorMode %s: got %d %s", mode, resp.StatusCode, detail(t, resp))
		}
	}
	for _, style := range []string{"delta_split", "act_triangle"} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"overlayStyle":"`+style+`"}`), authz)
		if resp.StatusCode != 200 {
			t.Fatalf("overlayStyle %s: got %d %s", style, resp.StatusCode, detail(t, resp))
		}
	}
	for _, w := range []string{"240", "800"} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"camBarWidth":`+w+`}`), authz)
		if resp.StatusCode != 200 {
			t.Fatalf("camBarWidth %s: got %d %s", w, resp.StatusCode, detail(t, resp))
		}
	}

	// Invalid values must return 422.
	invalidCases := []struct {
		name string
		body string
		msg  string
	}{
		{"unsupported language", `{"overlayLanguage":"it"}`, "Unsupported overlay language"},
		{"camBarWidth below min", `{"camBarWidth":239}`, "Invalid cam bar width"},
		{"camBarWidth above max", `{"camBarWidth":801}`, "Invalid cam bar width"},
		{"invalid cornerPosition", `{"cornerPosition":"center"}`, "Invalid corner position"},
		{"invalid capsuleColorMode", `{"capsuleColorMode":"rainbow"}`, "Invalid capsule color mode"},
		{"invalid capsuleColor", `{"capsuleColor":"not-a-hex"}`, "Expected overlay color in #RRGGBB or #RRGGBBAA format"},
		{"unsupported style", `{"overlayStyle":"unknown_preset"}`, "Unsupported overlay style"},
	}
	for _, tc := range invalidCases {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(tc.body), authz)
		if resp.StatusCode != 422 || detail(t, resp) != tc.msg {
			t.Fatalf("%s: got %d %q, want 422 %q", tc.name, resp.StatusCode, detail(t, resp), tc.msg)
		}
	}
}

func TestOverlayPostRejectsEmptyBody(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, _ := seedUser(t, ta)
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))

	resp := ta.do(t, "POST", "/api/users/me/overlay", []byte(`{}`), map[string]string{"Authorization": token})
	if resp.StatusCode != 422 || detail(t, resp) != "No overlay settings provided" {
		t.Fatalf("empty body contract: %d %s", resp.StatusCode, detail(t, resp))
	}
}

func TestOverlayPublicGet(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, overlay := seedUser(t, ta)
	user.RiotID = strPtr("tenz#EUW")
	user.HdevAPIKey = strPtr("HDEV-KEY-1")

	resp := ta.get(t, "/api/overlay/"+overlay.ID.String())
	if resp.StatusCode != 200 {
		t.Fatalf("overlay get: %d %s", resp.StatusCode, detail(t, resp))
	}
	payload := body(t, resp)
	if _, ok := payload["user_id"]; ok {
		t.Fatalf("user_id must not be exposed: %+v", payload)
	}
	if payload["id"] != overlay.ID.String() || payload["riot_id"] != "tenz#EUW" || payload["hdev_api_key"] != "HDEV-KEY-1" {
		t.Fatalf("identity fields wrong: %+v", payload)
	}
	if payload["background_color"] != "#07090E" || payload["text_color"] != "#F2F2F2" || payload["win_color"] != "#00FFE3" {
		t.Fatalf("colors must be uppercased: %+v", payload)
	}
	if payload["overlay_style"] != "old" || payload["overlay_font"] != "Inter" {
		t.Fatalf("defaults wrong: %+v", payload)
	}

	// Missing overlay → 404.
	resp = ta.get(t, "/api/overlay/"+uuid.New().String())
	if resp.StatusCode != 404 || detail(t, resp) != "Overlay not found" {
		t.Fatalf("missing overlay: %d %s", resp.StatusCode, detail(t, resp))
	}

	// Invalid UUID → 422.
	resp = ta.get(t, "/api/overlay/not-a-uuid")
	if resp.StatusCode != 422 {
		t.Fatalf("invalid uuid: %d", resp.StatusCode)
	}
}

func TestOverlayGetOwnerAbsent(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	_, overlay := seedUser(t, ta)
	resp := ta.get(t, "/api/overlay/"+overlay.ID.String())
	if resp.StatusCode != 200 {
		t.Fatalf("status: %d", resp.StatusCode)
	}
	payload := body(t, resp)
	if v, ok := payload["riot_id"]; !ok || v != nil {
		t.Fatalf("riot_id must be explicit null: %v %v", v, ok)
	}
	if v, ok := payload["hdev_api_key"]; !ok || v != nil {
		t.Fatalf("hdev_api_key must be explicit null: %v %v", v, ok)
	}
}

func TestAuthLoginRedirect(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	resp := ta.get(t, "/api/auth/login/twitch")
	if resp.StatusCode != 302 {
		t.Fatalf("login: %d", resp.StatusCode)
	}
	location := resp.Header.Get("Location")
	for _, want := range []string{
		"https://id.twitch.tv/oauth2/authorize",
		"response_type=code",
		"client_id=oauth-client-id",
		"redirect_uri=http%3A%2F%2Fapi.valory.su%2Fapi%2Fauth%2Fcallback",
		"scope=user%3Aread%3Aemail",
	} {
		if !strings.Contains(location, want) {
			t.Fatalf("authorize url missing %s: %s", want, location)
		}
	}

	var stateCookie string
	for _, c := range resp.Header.Values("Set-Cookie") {
		if strings.HasPrefix(c, "twitch_state=") {
			stateCookie = c
		}
	}
	if stateCookie == "" {
		t.Fatalf("twitch_state cookie missing: %v", resp.Header.Values("Set-Cookie"))
	}
	state := strings.TrimPrefix(strings.Split(stateCookie, ";")[0], "twitch_state=")
	if len(state) != 32 {
		t.Fatalf("state must be 32 chars, got %d", len(state))
	}
	for _, want := range []string{"Max-Age=600", "SameSite=Lax", "Domain=localhost", "; Path=/;"} {
		if !strings.Contains(stateCookie, want) {
			t.Fatalf("cookie attrs missing %s: %s", want, stateCookie)
		}
	}
	if strings.Contains(stateCookie, "Secure") {
		t.Fatalf("DEBUG must not set Secure: %s", stateCookie)
	}
	if strings.Contains(stateCookie, "HttpOnly") {
		t.Fatalf("state cookie must not be HttpOnly: %s", stateCookie)
	}

	// State cached with 600s TTL.
	if v := ta.cache.store["oauth_state:"+state]; v != "valid" {
		t.Fatalf("state not cached: %+v", ta.cache.store)
	}
	if ta.cache.ttls["oauth_state:"+state] != 600*time.Second {
		t.Fatalf("state TTL wrong: %v", ta.cache.ttls)
	}
}

func TestAuthCallbackErrors(t *testing.T) {
	ta := newTestAPI(t, true, nil)

	resp := ta.get(t, "/api/auth/callback?error=access_denied&code=c&state=s")
	if resp.StatusCode != 400 || detail(t, resp) != "OAuth authorization failed: access_denied" {
		t.Fatalf("error param: %d %s", resp.StatusCode, detail(t, resp))
	}

	resp = ta.get(t, "/api/auth/callback?code=c")
	if resp.StatusCode != 400 || detail(t, resp) != "Missing required OAuth parameters" {
		t.Fatalf("missing params: %d %s", resp.StatusCode, detail(t, resp))
	}

	resp = ta.do(t, "GET", "/api/auth/callback?code=c&state=param", nil, map[string]string{"twitch_state": "cookie"})
	if resp.StatusCode != 400 || detail(t, resp) != "Invalid state parameter" {
		t.Fatalf("state mismatch: %d %s", resp.StatusCode, detail(t, resp))
	}
}

func TestAuthCallbackSuccess(t *testing.T) {
	ta := newTestAPI(t, true, nil)

	resp := ta.do(t, "GET", "/api/auth/callback?code=authcode&state=statevalue", nil,
		map[string]string{"twitch_state": "statevalue"})
	if resp.StatusCode != 302 {
		t.Fatalf("callback: %d %s", resp.StatusCode, detail(t, resp))
	}
	if loc := resp.Header.Get("Location"); loc != "http://valory.su/callback" {
		t.Fatalf("redirect target: %s", loc)
	}

	var authCookie string
	for _, c := range resp.Header.Values("Set-Cookie") {
		if strings.HasPrefix(c, "Authorization=") {
			authCookie = c
		}
	}
	if authCookie == "" {
		t.Fatalf("Authorization cookie missing: %v", resp.Header.Values("Set-Cookie"))
	}
	if strings.Contains(authCookie, "HttpOnly") {
		t.Fatalf("Authorization cookie must be readable by JS: %s", authCookie)
	}
	for _, want := range []string{"Max-Age=2592000", "SameSite=Lax", "Domain=localhost", "; Path=/;"} {
		if !strings.Contains(authCookie, want) {
			t.Fatalf("auth cookie attrs missing %s: %s", want, authCookie)
		}
	}

	if len(ta.st.users) != 1 {
		t.Fatalf("user must be created, got %d", len(ta.st.users))
	}
	if len(ta.st.overlays) != 1 {
		t.Fatalf("default overlay must be created, got %d", len(ta.st.overlays))
	}

	// Cache side effects with exact TTLs.
	if ta.cache.store["twitch_token:1"] != "user-access-token-1" {
		t.Fatalf("twitch token cache wrong: %+v", ta.cache.store)
	}
	if ta.cache.ttls["twitch_token:1"] != 3600*time.Second {
		t.Fatalf("twitch token TTL wrong: %v", ta.cache.ttls)
	}
	if _, ok := ta.cache.store["user_session:1"]; !ok {
		t.Fatal("user session must be cached")
	}
	if ta.cache.ttls["user_session:1"] != 2592000*time.Second {
		t.Fatalf("session TTL wrong: %v", ta.cache.ttls)
	}
	if ta.cache.store["login_count:1"] != "1" || ta.cache.ttls["login_count:1"] != 24*time.Hour {
		t.Fatalf("login counter wrong: %+v", ta.cache.store)
	}

	// State consumed from Redis.
	if _, ok := ta.cache.store["oauth_state:statevalue"]; ok {
		t.Fatal("consumed state must be deleted")
	}

	// Replaying the same code must use the cached token response.
	exchangesBefore := ta.exchN
	resp = ta.do(t, "GET", "/api/auth/callback?code=authcode&state=statevalue", nil,
		map[string]string{"twitch_state": "statevalue"})
	if resp.StatusCode != 302 {
		t.Fatalf("replay: %d", resp.StatusCode)
	}
	if ta.exchN != exchangesBefore {
		t.Fatalf("cached code must not re-exchange: %d -> %d", exchangesBefore, ta.exchN)
	}
}

func TestAuthCallbackTwitchNon200(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	ta.oauth.Config.Handler = http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusForbidden)
		_, _ = w.Write([]byte("invalid code"))
	})
	resp := ta.do(t, "GET", "/api/auth/callback?code=c&state=s", nil, map[string]string{"twitch_state": "s"})
	if resp.StatusCode != 500 || detail(t, resp) != "Internal server error during external request" {
		t.Fatalf("non-200 exchange: %d %s", resp.StatusCode, detail(t, resp))
	}
}

func TestAuthCallbackEmptyUsersData(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	ta.helix.Config.Handler = http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"data": []any{}})
	})
	resp := ta.do(t, "GET", "/api/auth/callback?code=c&state=s", nil, map[string]string{"twitch_state": "s"})
	if resp.StatusCode != 400 || detail(t, resp) != "Failed to fetch user information" {
		t.Fatalf("empty users data: %d %s", resp.StatusCode, detail(t, resp))
	}
}

func TestAuthCookieDomainProduction(t *testing.T) {
	ta := newTestAPI(t, false, nil)
	resp := ta.get(t, "/api/auth/login/twitch")
	found := false
	for _, c := range resp.Header.Values("Set-Cookie") {
		if strings.HasPrefix(c, "twitch_state=") {
			found = true
			if !strings.Contains(c, "Domain=.valory.su") || !strings.Contains(c, "Secure") {
				t.Fatalf("production cookie attrs wrong: %s", c)
			}
		}
	}
	if !found {
		t.Fatalf("no state cookie: %v", resp.Header.Values("Set-Cookie"))
	}
}

func TestPing(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	resp := ta.get(t, "/api/utils/ping")
	if resp.StatusCode != 200 {
		t.Fatalf("ping: %d", resp.StatusCode)
	}
	payload := body(t, resp)
	if payload["ping"] != "pong!" || payload["status"] != "healthy" {
		t.Fatalf("ping payload: %+v", payload)
	}
	if _, ok := payload["timestamp"].(string); !ok {
		t.Fatalf("timestamp: %+v", payload)
	}
	if _, ok := payload["uptime"].(float64); !ok {
		t.Fatalf("uptime must be a float epoch: %+v", payload)
	}
	for _, key := range []string{"scheduler_running", "redis_connected"} {
		if _, ok := payload[key].(bool); !ok {
			t.Fatalf("%s must be a bool: %+v", key, payload)
		}
	}
	if resp.Header.Get("X-Process-Time") == "" {
		t.Fatal("X-Process-Time header missing")
	}
}

func TestPingSchedulerFlag(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	s := scheduler.Start(context.Background(), discardLogger(), time.Millisecond, time.Hour, func(context.Context) error { return nil })
	s.Stop()
	s.Wait()

	app, err := New(ta.cfg, Dependencies{
		Store:     ta.st,
		Cache:     ta.cache,
		Scheduler: s,
		Clock:     func() time.Time { return time.Unix(1765432100, 0) },
	}, discardLogger())
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(http.MethodGet, "/api/utils/ping", nil)
	resp, err := app.Test(req)
	if err != nil {
		t.Fatal(err)
	}
	if body(t, resp)["scheduler_running"] != false {
		t.Fatal("stopped scheduler must report false")
	}
}

// streamersFixture is the shared cache dataset for the endpoint tests.
const streamersFixture = `[
	{"username":"liveVerified","followers":"1.2k","img":"https://img/1","live":true,"verified":true,"viewers":100,"game":null,"title":null},
	{"username":"livePlain","followers":"900","img":"https://img/2","live":true,"verified":false,"viewers":20,"game":null,"title":null},
	{"username":"offlineVerified","followers":"1.0M","img":"https://img/3","live":false,"verified":true,"viewers":null,"game":null,"title":null},
	{"username":"OfflinePlain","followers":"999","img":"https://img/4","live":false,"verified":false,"viewers":null,"game":null,"title":null}
]`

func decodeList(t *testing.T, resp *http.Response) []map[string]any {
	t.Helper()
	var out []map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		t.Fatalf("invalid list body: %v", err)
	}
	return out
}

func TestStreamersEndpoints(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	ta.cache.store["streamers:live_data"] = streamersFixture

	resp := ta.get(t, "/api/streamers/online")
	if resp.StatusCode != 200 {
		t.Fatalf("online: %d", resp.StatusCode)
	}
	online := decodeList(t, resp)
	if len(online) != 2 || online[0]["username"] != "liveVerified" || online[1]["username"] != "livePlain" {
		t.Fatalf("online wrong: %+v", online)
	}

	resp = ta.get(t, "/api/streamers/")
	if resp.StatusCode != 200 {
		t.Fatalf("all: %d", resp.StatusCode)
	}
	all := decodeList(t, resp)
	wantOrder := []string{"liveVerified", "livePlain", "offlineVerified", "OfflinePlain"}
	for i, want := range wantOrder {
		if all[i]["username"] != want {
			t.Fatalf("order wrong at %d: %v", i, all)
		}
		if _, ok := all[i]["game"]; ok {
			t.Fatalf("game must be stripped from wire: %v", all[i])
		}
	}

	resp = ta.get(t, "/api/streamers/stats")
	if resp.StatusCode != 200 {
		t.Fatalf("stats: %d", resp.StatusCode)
	}
	stats := body(t, resp)
	if stats["total_streamers"].(float64) != 4 || stats["online_streamers"].(float64) != 2 ||
		stats["offline_streamers"].(float64) != 2 || stats["verified_streamers"].(float64) != 2 ||
		stats["verified_online"].(float64) != 1 || stats["total_viewers"].(float64) != 120 {
		t.Fatalf("stats wrong: %+v", stats)
	}
	if stats["total_followers"].(float64) != float64(1000000+900+1200+999) {
		t.Fatalf("followers sum wrong: %v", stats["total_followers"])
	}
	if stats["online_percentage"].(float64) != 50 || stats["verified_percentage"].(float64) != 50 {
		t.Fatalf("percentages wrong: %+v", stats)
	}
	if stats["last_updated"] != "real-time" || stats["cache_refreshed"] != false {
		t.Fatalf("stats metadata wrong: %+v", stats)
	}

	resp = ta.get(t, "/api/streamers/sorted?sort_by=username&sort_order=asc")
	sorted := decodeList(t, resp)
	// The previous backend sorted by username.lower(); codepoint order puts
	// the lowercase "live*" names first and "offlineVerified" last.
	if sorted[0]["username"] != "livePlain" || sorted[3]["username"] != "offlineVerified" {
		t.Fatalf("username sort wrong: %+v", sorted)
	}

	resp = ta.get(t, "/api/streamers/top")
	top := decodeList(t, resp)
	if len(top) != 4 || top[0]["username"] != "offlineVerified" {
		t.Fatalf("top by followers wrong: %+v", top)
	}

	resp = ta.get(t, "/api/streamers/top?limit=1")
	top1 := decodeList(t, resp)
	if len(top1) != 1 || top1[0]["username"] != "offlineVerified" {
		t.Fatalf("top limit wrong: %+v", top1)
	}

	resp = ta.get(t, "/api/streamers/mixed-sort")
	mixed := decodeList(t, resp)
	for i, want := range wantOrder {
		if mixed[i]["username"] != want {
			t.Fatalf("mixed default order wrong: %+v", mixed)
		}
	}

	for _, url := range []string{
		"/api/streamers/sorted?sort_by=bogus",
		"/api/streamers/sorted?sort_order=sideways",
		"/api/streamers/online?limit=0",
		"/api/streamers/online?limit=101",
		"/api/streamers/top?limit=51",
	} {
		if resp := ta.get(t, url); resp.StatusCode != 422 {
			t.Fatalf("%s must be 422, got %d", url, resp.StatusCode)
		}
	}

	if resp := ta.get(t, "/api/streamers/top?limit=50"); resp.StatusCode != 200 {
		t.Fatalf("top limit 50 must be accepted: %d", resp.StatusCode)
	}
}

func TestStreamersSlashRedirect(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	resp := ta.get(t, "/api/streamers?live_only=true")
	if resp.StatusCode != 307 {
		t.Fatalf("slash redirect: %d", resp.StatusCode)
	}
	if loc := resp.Header.Get("Location"); loc != "/api/streamers/?live_only=true" {
		t.Fatalf("redirect target: %s", loc)
	}
}

func TestOpenAPIAndDocs(t *testing.T) {
	ta := newTestAPI(t, true, nil)

	resp := ta.get(t, "/openapi.json")
	if resp.StatusCode != 200 {
		t.Fatalf("openapi: %d", resp.StatusCode)
	}
	spec := body(t, resp)
	paths := spec["paths"].(map[string]any)
	for _, p := range []string{
		"/api/auth/login/twitch", "/api/auth/callback",
		"/api/users/me", "/api/users/me/riotid", "/api/users/me/hdev_api_key", "/api/users/me/overlay",
		"/api/users/me/overlays", "/api/users/me/overlays/{overlay_id}",
		"/api/overlay/{overlay_id}",
		"/api/utils/ping", "/api/utils/ready",
		"/api/streamers/online", "/api/streamers/", "/api/streamers/stats",
		"/api/streamers/sorted", "/api/streamers/top", "/api/streamers/mixed-sort",
	} {
		if _, ok := paths[p]; !ok {
			t.Fatalf("openapi missing %s", p)
		}
	}
	if len(paths) != 17 {
		t.Fatalf("expected 17 paths, got %d", len(paths))
	}

	if resp = ta.get(t, "/sdocs"); resp.StatusCode != 200 {
		t.Fatalf("sdocs: %d", resp.StatusCode)
	}
	if resp = ta.get(t, "/docs"); resp.StatusCode != 200 {
		t.Fatalf("debug docs: %d", resp.StatusCode)
	}
	if resp = ta.get(t, "/redoc"); resp.StatusCode != 200 {
		t.Fatalf("debug redoc: %d", resp.StatusCode)
	}
}

func TestDocsHiddenInProduction(t *testing.T) {
	ta := newTestAPI(t, false, nil)
	if resp := ta.get(t, "/docs"); resp.StatusCode != 404 {
		t.Fatalf("prod /docs must 404: %d", resp.StatusCode)
	}
	if resp := ta.get(t, "/redoc"); resp.StatusCode != 404 {
		t.Fatalf("prod /redoc must 404: %d", resp.StatusCode)
	}
	if resp := ta.get(t, "/sdocs"); resp.StatusCode != 200 {
		t.Fatalf("prod /sdocs must exist: %d", resp.StatusCode)
	}
}

func TestCORSPreflightEchoesOrigin(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	req := httptest.NewRequest(http.MethodOptions, "/api/users/me", nil)
	req.Header.Set("Origin", "https://anything.example")
	req.Header.Set("Access-Control-Request-Method", "POST")
	req.Header.Set("Access-Control-Request-Headers", "Authorization,Content-Type")
	resp, err := ta.app.Test(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusNoContent {
		t.Fatalf("preflight: %d", resp.StatusCode)
	}
	if resp.Header.Get("Access-Control-Allow-Origin") != "https://anything.example" {
		t.Fatalf("debug CORS must echo origin: %q", resp.Header.Get("Access-Control-Allow-Origin"))
	}
	if resp.Header.Get("Access-Control-Allow-Credentials") != "true" {
		t.Fatal("credentials must be allowed")
	}
	if !strings.Contains(resp.Header.Get("Vary"), "Origin") {
		t.Fatal("Vary: Origin missing")
	}
}

func TestCORSProduction(t *testing.T) {
	ta := newTestAPI(t, false, nil)
	req := httptest.NewRequest(http.MethodGet, "/api/utils/ping", nil)
	req.Header.Set("Origin", "https://evil.example")
	resp, err := ta.app.Test(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.Header.Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("foreign origin must not receive CORS headers in production")
	}

	req = httptest.NewRequest(http.MethodGet, "/api/utils/ping", nil)
	req.Header.Set("Origin", "https://valory.su")
	resp, err = ta.app.Test(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.Header.Get("Access-Control-Allow-Origin") != "https://valory.su" {
		t.Fatal("allowed origin must receive CORS headers")
	}
}

func TestOverlayStage2SettingsAndMultipleOverlaysCRUD(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	user, first := seedUser(t, ta)
	token := issueToken(t, ta.cfg, "HS256", user.ID, time.Now().Add(time.Hour))
	authz := map[string]string{"Authorization": token}

	// Stage 2 presets and settings validation on POST /api/users/me/overlay.
	for _, style := range []string{"map_winrate_strip", "agent_role_badge", "dual_team_scoreboard"} {
		resp := ta.do(t, "POST", "/api/users/me/overlay", []byte(`{"overlayStyle":"`+style+`"}`), authz)
		if resp.StatusCode != 200 {
			t.Fatalf("style %s: got %d %s", style, resp.StatusCode, detail(t, resp))
		}
	}
	resp := ta.do(t, "POST", "/api/users/me/overlay", []byte(`{
		"name": "In-Game",
		"autoAccentMode": "rank",
		"animationsEnabled": false,
		"disabledShieldIndicator": true,
		"agentRoleOverride": "controller"
	}`), authz)
	if resp.StatusCode != 200 {
		t.Fatalf("stage 2 save: %d %s", resp.StatusCode, detail(t, resp))
	}
	settings := body(t, resp)["settings"].(map[string]any)
	if settings["name"] != "In-Game" || settings["autoAccentMode"] != "rank" ||
		settings["animationsEnabled"] != false || settings["disabledShieldIndicator"] != true ||
		settings["agentRoleOverride"] != "controller" {
		t.Fatalf("unexpected stage 2 settings: %+v", settings)
	}

	// Public GET exposes snake_case fields.
	resp = ta.get(t, "/api/overlay/"+first.ID.String())
	if resp.StatusCode != 200 {
		t.Fatalf("public get: %d", resp.StatusCode)
	}
	pub := body(t, resp)
	if pub["name"] != "In-Game" || pub["auto_accent_mode"] != "rank" ||
		pub["animations_enabled"] != false || pub["disabled_shield_indicator"] != true ||
		pub["agent_role_override"] != "controller" {
		t.Fatalf("unexpected public stage 2 payload: %+v", pub)
	}

	// Invalid enum / name values rejected with 422.
	for _, tc := range []struct {
		body string
		msg  string
	}{
		{`{"autoAccentMode":"rainbow"}`, "Invalid auto accent mode"},
		{`{"agentRoleOverride":"healer"}`, "Invalid agent role override"},
		{`{"name":"   "}`, "Overlay name must be 1 to 60 characters"},
	} {
		resp = ta.do(t, "POST", "/api/users/me/overlay", []byte(tc.body), authz)
		if resp.StatusCode != 422 || detail(t, resp) != tc.msg {
			t.Fatalf("%s: got %d %q", tc.body, resp.StatusCode, detail(t, resp))
		}
	}

	// Cannot delete the last remaining overlay.
	resp = ta.do(t, "DELETE", "/api/users/me/overlays/"+first.ID.String(), nil, authz)
	if resp.StatusCode != 422 || detail(t, resp) != "Cannot delete the last overlay" {
		t.Fatalf("delete last overlay: got %d %s", resp.StatusCode, detail(t, resp))
	}

	// Create a second overlay, list both, rename second, delete second.
	resp = ta.do(t, "POST", "/api/users/me/overlays", []byte(`{"name":"Just Chatting","overlayStyle":"cam_frame_bar"}`), authz)
	if resp.StatusCode != 200 {
		t.Fatalf("create second overlay: %d %s", resp.StatusCode, detail(t, resp))
	}
	secondID := body(t, resp)["settings"].(map[string]any)["id"].(string)
	if secondID == first.ID.String() {
		t.Fatal("created overlay must have a distinct UUID")
	}

	resp = ta.do(t, "GET", "/api/users/me/overlays", nil, authz)
	if resp.StatusCode != 200 {
		t.Fatalf("list overlays: %d %s", resp.StatusCode, detail(t, resp))
	}
	list := body(t, resp)["overlays"].([]any)
	if len(list) != 2 {
		t.Fatalf("expected 2 overlays, got %d", len(list))
	}

	resp = ta.do(t, "PATCH", "/api/users/me/overlays/"+secondID, []byte(`{"name":"BRB"}`), authz)
	if resp.StatusCode != 200 {
		t.Fatalf("patch second overlay: %d %s", resp.StatusCode, detail(t, resp))
	}
	if body(t, resp)["settings"].(map[string]any)["name"] != "BRB" {
		t.Fatal("rename did not persist")
	}

	// Cross-user isolation: another user cannot mutate or delete first's overlay.
	other, _ := seedUser(t, ta)
	otherToken := issueToken(t, ta.cfg, "HS256", other.ID, time.Now().Add(time.Hour))
	resp = ta.do(t, "PATCH", "/api/users/me/overlays/"+secondID, []byte(`{"name":"Hacked"}`), map[string]string{"Authorization": otherToken})
	if resp.StatusCode != 404 {
		t.Fatalf("cross-user patch must 404, got %d", resp.StatusCode)
	}

	resp = ta.do(t, "DELETE", "/api/users/me/overlays/"+secondID, nil, authz)
	if resp.StatusCode != 200 {
		t.Fatalf("delete second overlay: %d %s", resp.StatusCode, detail(t, resp))
	}

	resp = ta.do(t, "GET", "/api/users/me/overlays", nil, authz)
	if len(body(t, resp)["overlays"].([]any)) != 1 {
		t.Fatal("expected 1 overlay after delete")
	}
}

func TestUnknownRouteDetail(t *testing.T) {
	ta := newTestAPI(t, true, nil)
	resp := ta.get(t, "/api/does-not-exist")
	if resp.StatusCode != 404 || detail(t, resp) != "Not Found" {
		t.Fatalf("unknown route: %d %s", resp.StatusCode, detail(t, resp))
	}
}
