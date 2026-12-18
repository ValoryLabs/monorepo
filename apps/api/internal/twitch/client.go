// Package twitch wraps the Twitch HTTP APIs: the Helix endpoints used by the
// streamers feature and the OAuth endpoints used by the login flow.
package twitch

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"log/slog"
	"net/url"
	"strings"
	"time"

	"github.com/ValoryLabs/monorepo/apps/api/internal/config"
)

const (
	defaultOAuthBaseURL = "https://id.twitch.tv"
	defaultHelixBaseURL = "https://api.twitch.tv"

	defaultHTTPTimeout  = 30 * time.Second
	defaultDialTimeout  = 10 * time.Second
	chunkSize           = 100
	chunkDelay          = 100 * time.Millisecond
	followerDelay       = 50 * time.Millisecond
)

// ErrTransport maps to the 502 "Failed to connect to external service"
// response of the previous backend; everything else maps to the 500
// "Internal server error during external request" catch-all.
var (
	ErrTransport = errors.New("twitch transport failure")
	ErrExternal  = errors.New("twitch request failed")
)

// StreamInfo is one streamer's live state as used by the streamers cache.
type StreamInfo struct {
	Live      bool
	Viewers   *int
	Game      string
	Title     string
	StartedAt string
}

// UserInfo is one streamer's profile as used by the streamers cache.
type UserInfo struct {
	ID              string
	Login           string
	DisplayName     string
	ProfileImageURL string
	BroadcasterType string
	Verified        bool
	Followers       int
}

// AuthUser is the profile of the authorizing Twitch user.
type AuthUser struct {
	ID              string
	Login           string
	DisplayName     string
	ProfileImageURL string
	BroadcasterType string
}

// Client talks to Twitch over a shared HTTP client.
type Client struct {
	httpClient   *http.Client
	clientID     string     // TWITCH_CLIENT_ID: OAuth client and user authorization
	clientSecret string     // TWITCH_CLIENT_SECRET: token exchange
	appClientID  string     // TWITCH_CLIENT_ID_FOR_CLIENT: Helix app requests
	appToken     string     // TWITCH_ACCESS_TOKEN
	oauthBaseURL string
	helixBaseURL string
}

// New builds a client. Empty base URLs fall back to the production endpoints;
// tests inject httptest URLs through the adapter parameters.
func New(httpClient *http.Client, oauthBaseURL, helixBaseURL string, cfg config.Config) *Client {
	if httpClient == nil {
		transport := &http.Transport{
			DialContext: (&net.Dialer{Timeout: defaultDialTimeout}).DialContext,
			TLSHandshakeTimeout:   defaultDialTimeout,
			MaxConnsPerHost:       5,
			MaxIdleConns:          10,
			MaxIdleConnsPerHost:   5,
			IdleConnTimeout:       30 * time.Second,
		}
		httpClient = &http.Client{Transport: transport, Timeout: defaultHTTPTimeout}
	}
	if oauthBaseURL == "" {
		oauthBaseURL = defaultOAuthBaseURL
	}
	if helixBaseURL == "" {
		helixBaseURL = defaultHelixBaseURL
	}
	return &Client{
		httpClient:   httpClient,
		clientID:     cfg.TwitchClientID,
		clientSecret: cfg.TwitchClientSecret,
		appClientID:  cfg.TwitchClientIDForClient,
		appToken:     cfg.TwitchAccessToken,
		oauthBaseURL: strings.TrimRight(oauthBaseURL, "/"),
		helixBaseURL: strings.TrimRight(helixBaseURL, "/"),
	}
}

// AuthorizeURL builds the Twitch OAuth consent screen URL. The consent screen
// always lives on the production Twitch domain; oauthBaseURL exists so tests
// can fake the token-exchange endpoint without pointing the browser consent
// screen at it.
func (c *Client) AuthorizeURL(state, redirectURI string) string {
	params := url.Values{
		"response_type": {"code"},
		"client_id":     {c.clientID},
		"redirect_uri":  {redirectURI},
		"state":         {state},
		"scope":         {"user:read:email"},
	}
	return defaultOAuthBaseURL + "/oauth2/authorize?" + params.Encode()
}

// ExchangeTokenResult is the relevant subset of the OAuth token response.
type ExchangeTokenResult struct {
	AccessToken string `json:"access_token"`
}

// ExchangeToken exchanges an authorization code for an access token via the
// Twitch OAuth2 token endpoint.
func (c *Client) ExchangeToken(ctx context.Context, code, redirectURI string) (ExchangeTokenResult, error) {
	form := url.Values{
		"client_id":     {c.clientID},
		"client_secret": {c.clientSecret},
		"code":          {code},
		"grant_type":    {"authorization_code"},
		"redirect_uri":  {redirectURI},
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.oauthBaseURL+"/oauth2/token", strings.NewReader(form.Encode()))
	if err != nil {
		return ExchangeTokenResult{}, err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	var tokenResp struct {
		AccessToken string `json:"access_token"`
	}
	if err := c.doJSON(req, &tokenResp); err != nil {
		return ExchangeTokenResult{}, err
	}
	return ExchangeTokenResult{AccessToken: tokenResp.AccessToken}, nil
}

// GetAuthorizedUser fetches the Twitch profile of the bearer-token owner.
// An empty data array is not an error; the caller decides how to treat it.
func (c *Client) GetAuthorizedUser(ctx context.Context, accessToken string) (*AuthUser, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.helixBaseURL+"/helix/users", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	req.Header.Set("Client-Id", c.clientID)

	var resp struct {
		Data []struct {
			ID              string `json:"id"`
			Login           string `json:"login"`
			DisplayName     string `json:"display_name"`
			ProfileImageURL string `json:"profile_image_url"`
			BroadcasterType string `json:"broadcaster_type"`
		} `json:"data"`
	}
	if err := c.doJSON(req, &resp); err != nil {
		return nil, err
	}
	if len(resp.Data) == 0 {
		return nil, nil
	}
	u := resp.Data[0]
	return &AuthUser{
		ID:              u.ID,
		Login:           u.Login,
		DisplayName:     u.DisplayName,
		ProfileImageURL: u.ProfileImageURL,
		BroadcasterType: u.BroadcasterType,
	}, nil
}

// GetStreamsStatus returns live-state data for the given usernames. Failures
// are logged and reported through zero values so the caller can degrade the
// same way the previous backend did.
func (c *Client) GetStreamsStatus(ctx context.Context, usernames []string) map[string]StreamInfo {
	result := make(map[string]StreamInfo, len(usernames))
	for _, name := range usernames {
		result[name] = StreamInfo{}
	}
	if len(usernames) == 0 {
		return result
	}

	headers := http.Header{
		"Client-Id":    {c.appClientID},
		"Authorization": {"Bearer " + c.appToken},
	}

	for start := 0; start < len(usernames); start += chunkSize {
		end := start + chunkSize
		if end > len(usernames) {
			end = len(usernames)
		}
		chunk := usernames[start:end]

		q := url.Values{}
		for _, name := range chunk {
			q.Add("user_login", name)
		}
		req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.helixBaseURL+"/helix/streams?"+q.Encode(), nil)
		if err != nil {
			logTwitchFailure(err)
			return result
		}
		req.Header = headers

		var resp struct {
			Data []struct {
				UserLogin   string `json:"user_login"`
				ViewerCount int    `json:"viewer_count"`
				GameName    string `json:"game_name"`
				Title       string `json:"title"`
				StartedAt   string `json:"started_at"`
			} `json:"data"`
		}
		if err := c.doJSON(req, &resp); err != nil {
			logTwitchFailure(err)
			return result
		}

		for _, stream := range resp.Data {
			name := stream.UserLogin
			v := stream.ViewerCount
			result[name] = StreamInfo{
				Live:      true,
				Viewers:   &v,
				Game:      stream.GameName,
				Title:     stream.Title,
				StartedAt: stream.StartedAt,
			}
		}

		if end < len(usernames) {
			select {
			case <-ctx.Done():
				return result
			case <-time.After(chunkDelay):
			}
		}
	}
	return result
}

// GetUsersInfo returns profile and follower data for the given usernames.
// Failures are logged and reported through zero values.
func (c *Client) GetUsersInfo(ctx context.Context, usernames []string) map[string]UserInfo {
	result := make(map[string]UserInfo, len(usernames))
	if len(usernames) == 0 {
		return result
	}

	headers := http.Header{
		"Client-ID":     {c.appClientID},
		"Authorization": {"Bearer " + c.appToken},
	}

	for start := 0; start < len(usernames); start += chunkSize {
		end := start + chunkSize
		if end > len(usernames) {
			end = len(usernames)
		}
		chunk := usernames[start:end]

		q := url.Values{}
		for _, name := range chunk {
			q.Add("login", name)
		}
		req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.helixBaseURL+"/helix/users?"+q.Encode(), nil)
		if err != nil {
			logTwitchFailure(err)
			return result
		}
		req.Header = headers

		var resp struct {
			Data []struct {
				ID              string `json:"id"`
				Login           string `json:"login"`
				DisplayName     string `json:"display_name"`
				ProfileImageURL string `json:"profile_image_url"`
				BroadcasterType string `json:"broadcaster_type"`
			} `json:"data"`
		}
		if err := c.doJSON(req, &resp); err != nil {
			logTwitchFailure(err)
			return result
		}

		for _, u := range resp.Data {
			result[u.Login] = UserInfo{
				ID:              u.ID,
				Login:           u.Login,
				DisplayName:     u.DisplayName,
				ProfileImageURL: u.ProfileImageURL,
				BroadcasterType: u.BroadcasterType,
				Verified:        u.BroadcasterType == "partner",
			}
		}

		if end < len(usernames) {
			select {
			case <-ctx.Done():
				return result
			case <-time.After(chunkDelay):
			}
		}
	}

	c.getFollowerCounts(ctx, result, headers)
	return result
}

func (c *Client) getFollowerCounts(ctx context.Context, users map[string]UserInfo, headers http.Header) {
	for name, user := range users {
		if user.ID == "" {
			continue
		}
		q := url.Values{"broadcaster_id": {user.ID}}
		req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.helixBaseURL+"/helix/channels/followers?"+q.Encode(), nil)
		if err != nil {
			logTwitchFailure(err)
			return
		}
		req.Header = headers

		var resp struct {
			Total int `json:"total"`
		}
		if err := c.doJSON(req, &resp); err != nil {
			logTwitchFailure(err)
			return
		}
		user.Followers = resp.Total
		users[name] = user

		select {
		case <-ctx.Done():
			return
		case <-time.After(followerDelay):
		}
	}
}

// doJSON performs the request and decodes a JSON body, mapping errors to the
// transport/external taxonomy of the previous backend.
func (c *Client) doJSON(req *http.Request, out any) error {
	resp, err := c.httpClient.Do(req)
	if err != nil {
		var netErr net.Error
		if errors.As(err, &netErr) && netErr.Timeout() {
			return fmt.Errorf("%w: timeout: %v", ErrExternal, err)
		}
		return fmt.Errorf("%w: %v", ErrTransport, err)
	}
	defer func() { _ = resp.Body.Close() }()

	body, readErr := io.ReadAll(io.LimitReader(resp.Body, 10<<20))
	if readErr != nil {
		return fmt.Errorf("%w: read body: %v", ErrExternal, readErr)
	}

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("%w: unexpected status %d for %s", ErrExternal, resp.StatusCode, safeURL(req.URL))
	}

	if err := json.Unmarshal(body, out); err != nil {
		return fmt.Errorf("%w: invalid JSON response: %v", ErrExternal, err)
	}
	return nil
}

// safeURL strips credentials from logged URLs (Twitch URLs carry none, but
// this keeps the helper safe for reuse).
func safeURL(u *url.URL) string {
	cleared := *u
	cleared.User = nil
	return cleared.Redacted()
}

func logTwitchFailure(err error) {
	// Failures degrade to zero values, mirroring the previous client; the
	// scheduler keeps its own failure counter.
	slog.Warn("twitch request failed", "error", err)
}
