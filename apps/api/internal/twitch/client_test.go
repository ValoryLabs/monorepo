package twitch

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/ValoryLabs/monorepo/apps/api/internal/config"
)

func testConfig() config.Config {
	return config.Config{
		TwitchClientID:          "oauth-client-id",
		TwitchClientSecret:      "oauth-client-secret",
		TwitchClientIDForClient: "app-client-id",
		TwitchAccessToken:       "app-access-token",
	}
}

// newTestClient wires a Client against httptest servers.
func newTestClient(t *testing.T, oauthHandler, helixHandler http.HandlerFunc) (*Client, *httptest.Server, *httptest.Server) {
	t.Helper()
	var oauthSrv, helixSrv *httptest.Server
	if oauthHandler != nil {
		oauthSrv = httptest.NewServer(oauthHandler)
		t.Cleanup(oauthSrv.Close)
	}
	if helixHandler != nil {
		helixSrv = httptest.NewServer(helixHandler)
		t.Cleanup(helixSrv.Close)
	}
	oauthBase, helixBase := "", ""
	if oauthSrv != nil {
		oauthBase = oauthSrv.URL
	}
	if helixSrv != nil {
		helixBase = helixSrv.URL
	}
	return New(nil, oauthBase, helixBase, testConfig()), oauthSrv, helixSrv
}

func TestAuthorizeURL(t *testing.T) {
	c, _, _ := newTestClient(t, nil, nil)
	url := c.AuthorizeURL("state123", "https://backend.example/api/auth/callback")
	for _, want := range []string{
		"response_type=code",
		"client_id=oauth-client-id",
		"redirect_uri=https%3A%2F%2Fbackend.example%2Fapi%2Fauth%2Fcallback",
		"state=state123",
		"scope=user%3Aread%3Aemail",
	} {
		if !strings.Contains(url, want) {
			t.Fatalf("authorize url missing %s: %s", want, url)
		}
	}
}

func TestExchangeTokenSendsForm(t *testing.T) {
	var received map[string]string
	c, _, _ := newTestClient(t, func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseForm(); err != nil {
			t.Fatal(err)
		}
		received = map[string]string{
			"client_id":     r.PostFormValue("client_id"),
			"client_secret": r.PostFormValue("client_secret"),
			"code":          r.PostFormValue("code"),
			"grant_type":    r.PostFormValue("grant_type"),
			"redirect_uri":  r.PostFormValue("redirect_uri"),
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"access_token": "tok123", "refresh_token": "ref"})
	}, nil)

	result, err := c.ExchangeToken(context.Background(), "authcode", "https://backend.example/api/auth/callback")
	if err != nil {
		t.Fatalf("exchange: %v", err)
	}
	if result.AccessToken != "tok123" {
		t.Fatalf("token: %q", result.AccessToken)
	}
	if received["client_id"] != "oauth-client-id" || received["client_secret"] != "oauth-client-secret" ||
		received["code"] != "authcode" || received["grant_type"] != "authorization_code" ||
		received["redirect_uri"] != "https://backend.example/api/auth/callback" {
		t.Fatalf("form wrong: %+v", received)
	}
}

func TestGetAuthorizedUserHeaders(t *testing.T) {
	var gotAuth, gotClientID string
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		gotClientID = r.Header.Get("Client-Id")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"data": []map[string]any{{
				"id": "99123456", "login": "fixtureuser", "display_name": "FixtureUser",
				"profile_image_url": "https://img", "broadcaster_type": "affiliate",
			}},
		})
	})

	user, err := c.GetAuthorizedUser(context.Background(), "user-access-token")
	if err != nil {
		t.Fatalf("get user: %v", err)
	}
	if user == nil || user.ID != "99123456" || user.Login != "fixtureuser" {
		t.Fatalf("user wrong: %+v", user)
	}
	if gotAuth != "Bearer user-access-token" || gotClientID != "oauth-client-id" {
		t.Fatalf("headers wrong: %q %q", gotAuth, gotClientID)
	}
}

func TestGetAuthorizedUserEmptyData(t *testing.T) {
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, _ *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"data": []any{}})
	})
	user, err := c.GetAuthorizedUser(context.Background(), "tok")
	if err != nil || user != nil {
		t.Fatalf("empty data must return nil user without error: %+v %v", user, err)
	}
}

func TestStreamsStatusDefaultsForMissing(t *testing.T) {
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/helix/streams" {
			t.Fatalf("unexpected path %s", r.URL.Path)
		}
		logins := r.URL.Query()["user_login"]
		if len(logins) != 2 || logins[0] != "alice" || logins[1] != "bob" {
			t.Fatalf("user_login params wrong: %v", logins)
		}
		if r.Header.Get("Client-Id") != "app-client-id" || r.Header.Get("Authorization") != "Bearer app-access-token" {
			t.Fatalf("app headers wrong")
		}
		_ = json.NewEncoder(w).Encode(map[string]any{
			"data": []map[string]any{{
				"user_login": "alice", "viewer_count": 42, "game_name": "VALORANT",
				"title": "ranked", "started_at": "2026-12-18T10:00:00Z",
			}},
		})
	})

	status, err := c.GetStreamsStatus(context.Background(), []string{"alice", "bob"})
	if err != nil {
		t.Fatal(err)
	}
	if !status["alice"].Live || status["alice"].Viewers == nil || *status["alice"].Viewers != 42 {
		t.Fatalf("alice stream wrong: %+v", status["alice"])
	}
	if status["bob"].Live || status["bob"].Viewers != nil {
		t.Fatalf("missing streamer must default to offline: %+v", status["bob"])
	}
}

func TestUsersInfoFollowersAndVerified(t *testing.T) {
	followerCalls := 0
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/helix/users":
			_ = json.NewEncoder(w).Encode(map[string]any{
				"data": []map[string]any{
					{"id": "1", "login": "partner", "display_name": "Partner", "profile_image_url": "https://img1", "broadcaster_type": "partner"},
					{"id": "2", "login": "plain", "display_name": "Plain", "profile_image_url": "https://img2", "broadcaster_type": ""},
				},
			})
		case "/helix/channels/followers":
			followerCalls++
			broadcasterID := r.URL.Query().Get("broadcaster_id")
			total := 100
			if broadcasterID == "2" {
				total = 50
			}
			_ = json.NewEncoder(w).Encode(map[string]any{"total": total})
		default:
			t.Fatalf("unexpected path %s", r.URL.Path)
		}
	})

	users, err := c.GetUsersInfo(context.Background(), []string{"partner", "plain"})
	if err != nil {
		t.Fatal(err)
	}
	if followerCalls != 2 {
		t.Fatalf("follower counts need one request per user, got %d", followerCalls)
	}
	if !users["partner"].Verified || users["partner"].Followers != 100 {
		t.Fatalf("partner wrong: %+v", users["partner"])
	}
	if users["plain"].Verified || users["plain"].Followers != 50 {
		t.Fatalf("plain wrong: %+v", users["plain"])
	}
}

func TestNon200AndBadJSONAreExternalErrors(t *testing.T) {
	// Non-200 → ErrExternal.
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusTooManyRequests)
		_, _ = w.Write([]byte("rate limited"))
	})
	_, err := c.GetAuthorizedUser(context.Background(), "tok")
	if !errors.Is(err, ErrExternal) {
		t.Fatalf("non-200 must map to ErrExternal: %v", err)
	}

	// Malformed JSON → ErrExternal.
	c, _, _ = newTestClient(t, nil, func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("{not json"))
	})
	_, err = c.GetAuthorizedUser(context.Background(), "tok")
	if !errors.Is(err, ErrExternal) {
		t.Fatalf("bad JSON must map to ErrExternal: %v", err)
	}
}

func TestTransportFailureIs502Mapped(t *testing.T) {
	// A closed server simulates connection refused → ErrTransport.
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {}))
	url := srv.URL
	srv.Close()

	c := New(nil, url, url, testConfig())
	_, err := c.ExchangeToken(context.Background(), "code", "redirect")
	if !errors.Is(err, ErrTransport) {
		t.Fatalf("connection failure must map to ErrTransport: %v", err)
	}
}

func TestFollowerFailureRejectsPartialSnapshot(t *testing.T) {
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/helix/users" {
			_ = json.NewEncoder(w).Encode(map[string]any{
				"data": []map[string]any{{"id": "7", "login": "one", "profile_image_url": "img"}},
			})
			return
		}
		w.WriteHeader(http.StatusInternalServerError)
	})

	_, err := c.GetUsersInfo(context.Background(), []string{"one"})
	if !errors.Is(err, ErrExternal) {
		t.Fatalf("expected follower request failure, got %v", err)
	}
}

func TestChunkingSplitsOver100(t *testing.T) {
	names := make([]string, 0, 150)
	for i := range 150 {
		names = append(names, fmt.Sprintf("user%03d", i))
	}
	chunks := 0
	c, _, _ := newTestClient(t, nil, func(w http.ResponseWriter, r *http.Request) {
		chunks++
		logins := r.URL.Query()["user_login"]
		if len(logins) > chunkSize {
			t.Fatalf("chunk too large: %d", len(logins))
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"data": []any{}})
	})

	c.GetStreamsStatus(context.Background(), names)
	if chunks != 2 {
		t.Fatalf("150 names must split into 2 chunks, got %d", chunks)
	}
}
