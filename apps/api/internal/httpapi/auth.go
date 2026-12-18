package httpapi

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"math/big"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"gorm.io/gorm"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
	"github.com/ValoryLabs/monorepo/apps/api/internal/store"
	"github.com/ValoryLabs/monorepo/apps/api/internal/twitch"
)

// OAuth and session cache keys/TTLs from the previous backend.
const (
	oauthStateTTL       = 600 * time.Second
	oauthCodeTTL        = 300 * time.Second
	twitchUserTTL       = 600 * time.Second
	twitchTokenTTL      = 3600 * time.Second
	sessionTTLSeconds   = 2592000 // 30 days
	loginCountTTL       = 24 * time.Hour
	accessTokenTTL      = 30 * 24 * time.Hour
	sessionCookieMaxAge = 2592000
)

const (
	twitchStateCookie = "twitch_state"
	authCookie        = "Authorization"
)

// setCookieHeader appends a Set-Cookie header with canonical attribute
// casing (Domain, Path, Expires, Max-Age, Secure, SameSite). Fiber serializes
// through fasthttp, which emits lowercase attributes (max-age, domain,
// secure), and net/http's Cookie.String strips a cookie domain's leading
// dot; the previous FastAPI backend emitted the canonical form with the dot
// preserved, which browsers observe either way but clients assert.
func setCookieHeader(c *fiber.Ctx, name, value, domain, path string, maxAge int, expires time.Time, secure bool, sameSite string) {
	var b strings.Builder
	b.WriteString(name)
	b.WriteByte('=')
	b.WriteString(value)
	if domain != "" {
		b.WriteString("; Domain=")
		b.WriteString(domain)
	}
	if path != "" {
		b.WriteString("; Path=")
		b.WriteString(path)
	}
	if !expires.IsZero() {
		b.WriteString("; Expires=")
		b.WriteString(expires.UTC().Format(http.TimeFormat))
	}
	if maxAge > 0 {
		b.WriteString("; Max-Age=")
		b.WriteString(strconv.Itoa(maxAge))
	}
	if secure {
		b.WriteString("; Secure")
	}
	if sameSite != "" {
		b.WriteString("; SameSite=")
		b.WriteString(sameSite)
	}
	c.Append(fiber.HeaderSetCookie, b.String())
}

// errMissingSub marks a valid token whose payload lacks the sub claim.
var errMissingSub = errors.New("token payload does not contain 'sub' field")

// registerAuth registers the Twitch OAuth endpoints.
func registerAuth(api huma.API, a *API) {
	huma.Register(api, huma.Operation{
		OperationID: "twitch-login",
		Method:      fiber.MethodGet,
		Path:        "/api/auth/login/twitch",
		Summary:     "Initiate Twitch OAuth login",
		Tags:        []string{"Auth"},
	}, a.twitchLogin)

	huma.Register(api, huma.Operation{
		OperationID: "twitch-callback",
		Method:      fiber.MethodGet,
		Path:        "/api/auth/callback",
		Summary:     "Handle Twitch OAuth callback",
		Tags:        []string{"Auth"},
	}, a.twitchCallback)
}

// stateAlphabet is the alphanumeric state alphabet of the previous backend.
const stateAlphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

// generateState returns a cryptographically random alphanumeric state.
func generateState(length int) (string, error) {
	out := make([]byte, length)
	for i := range out {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(stateAlphabet))))
		if err != nil {
			return "", err
		}
		out[i] = stateAlphabet[n.Int64()]
	}
	return string(out), nil
}

func (a *API) twitchLogin(ctx context.Context, _ *struct{}) (out *redirectOutput, err error) {
	defer catch(&err, "Failed to initiate OAuth login")

	fiberCtx := fiberFromCtx(ctx)

	state, err := generateState(32)
	if err != nil {
		return nil, apiErr(500, "Failed to initiate OAuth login")
	}

	if a.deps.Cache != nil {
		if setErr := a.deps.Cache.SetEx(ctx, "oauth_state:"+state, "valid", oauthStateTTL); setErr != nil {
			a.log.Warn("failed to cache OAuth state", "error", setErr)
		}
	} else {
		a.log.Warn("Redis cache not available, continuing without state caching")
	}

	setCookieHeader(fiberCtx, twitchStateCookie, state, a.cfg.CookieDomain(), "/",
		int(oauthStateTTL.Seconds()), time.Time{}, !a.cfg.Debug, "Lax")

	a.log.Info("Initiated Twitch OAuth login")
	return &redirectOutput{
		Status:   fiber.StatusFound,
		Location: a.deps.Twitch.AuthorizeURL(state, a.cfg.RedirectURI()),
	}, nil
}

type callbackInput struct {
	Code  string `query:"code"`
	State string `query:"state"`
	Error string `query:"error"`
}

func (a *API) twitchCallback(ctx context.Context, input *callbackInput) (out *redirectOutput, err error) {
	defer catch(&err, "Internal server error during authentication")

	fiberCtx := fiberFromCtx(ctx)

	if input.Error != "" {
		a.log.Warn("OAuth error received", "error", input.Error)
		return nil, apiErr(400, "OAuth authorization failed: "+input.Error)
	}
	if input.Code == "" || input.State == "" {
		a.log.Warn("Missing code or state parameter in OAuth callback")
		return nil, apiErr(400, "Missing required OAuth parameters")
	}

	cookieState := fiberCtx.Cookies(twitchStateCookie)
	if cookieState == "" || subtle.ConstantTimeCompare([]byte(input.State), []byte(cookieState)) != 1 {
		a.log.Warn("State mismatch")
		return nil, apiErr(400, "Invalid state parameter")
	}

	// Redis state validation is advisory, exactly as before.
	if a.deps.Cache != nil {
		_, stateErr := a.deps.Cache.Get(ctx, "oauth_state:"+input.State)
		switch {
		case errors.Is(stateErr, cache.ErrMiss):
			a.log.Info("Continuing without Redis state validation")
		case stateErr != nil:
			a.log.Warn("OAuth state not found in cache or expired")
		default:
			if delErr := a.deps.Cache.Del(ctx, "oauth_state:"+input.State); delErr != nil {
				a.log.Warn("failed to delete consumed OAuth state", "error", delErr)
			}
		}
	} else {
		a.log.Warn("Redis cache not available, skipping state validation")
	}

	tokenResp, err := a.exchangeTokenCached(ctx, input.Code)
	if err != nil {
		return nil, err
	}

	accessToken := tokenResp.AccessToken
	if accessToken == "" {
		a.log.Error("No access token received from Twitch")
		return nil, apiErr(400, "Failed to obtain access token")
	}

	userInfo, err := a.fetchUserInfoCached(ctx, accessToken)
	if err != nil {
		return nil, err
	}
	if userInfo == nil {
		a.log.Error("Failed to fetch user information from Twitch")
		return nil, apiErr(400, "Failed to fetch user information")
	}

	user, err := a.authenticateUser(ctx, userInfo)
	if err != nil {
		return nil, err
	}
	if user == nil {
		a.log.Error("User authentication failed")
		return nil, apiErr(401, "Authentication failed")
	}

	a.recordAuthSideEffects(ctx, user, accessToken)

	token, expiresAt, err := a.createAccessToken(user)
	if err != nil {
		a.log.Error("failed to create access token", "error", err)
		return nil, apiErr(500, "Internal server error during authentication")
	}

	setCookieHeader(fiberCtx, authCookie, token, a.cfg.CookieDomain(), "/",
		sessionCookieMaxAge, expiresAt, !a.cfg.Debug, "Lax")

	// Clear the state cookie with the same domain it was set with.
	setCookieHeader(fiberCtx, twitchStateCookie, "", a.cfg.CookieDomain(), "/",
		0, time.Unix(0, 0), false, "")

	a.log.Info("Successfully authenticated user via Twitch OAuth")
	return &redirectOutput{
		Status:   fiber.StatusFound,
		Location: a.cfg.FrontendCallbackURL(),
	}, nil
}

// recordAuthSideEffects stores the twitch token, session record and login
// counter; cache failures only log.
func (a *API) recordAuthSideEffects(ctx context.Context, user *model.User, accessToken string) {
	if a.deps.Cache == nil {
		return
	}
	userID := strconv.FormatInt(user.ID, 10)

	if err := a.deps.Cache.SetEx(ctx, "twitch_token:"+userID, accessToken, twitchTokenTTL); err != nil {
		a.log.Warn("failed to cache twitch token", "error", err)
	}

	sessionInfo, _ := json.Marshal(map[string]any{
		"user_id":    user.ID,
		"username":   user.Username,
		"twitch_id":  user.TwitchID,
		"login_time": a.deps.Clock().UTC().Format(time.RFC3339),
	})
	if err := a.deps.Cache.SetEx(ctx, "user_session:"+userID, string(sessionInfo), time.Duration(sessionTTLSeconds)*time.Second); err != nil {
		a.log.Warn("failed to cache user session", "error", err)
	}

	if _, err := a.deps.Cache.Incr(ctx, "login_count:"+userID); err != nil {
		a.log.Warn("failed to increment login counter", "error", err)
	} else if err := a.deps.Cache.Expire(ctx, "login_count:"+userID, loginCountTTL); err != nil {
		a.log.Warn("failed to reset login counter TTL", "error", err)
	}
}

// exchangeTokenCached exchanges the authorization code for tokens, reusing a
// cached token response for the same code.
func (a *API) exchangeTokenCached(ctx context.Context, code string) (twitch.ExchangeTokenResult, error) {
	cacheKey := "oauth_code:" + code

	if a.deps.Cache != nil {
		raw, getErr := a.deps.Cache.Get(ctx, cacheKey)
		switch {
		case getErr == nil && raw != "":
			var cached map[string]any
			if jsonErr := json.Unmarshal([]byte(raw), &cached); jsonErr == nil {
				if tok, ok := cached["access_token"].(string); ok {
					a.log.Info("Using cached token for code")
					return twitch.ExchangeTokenResult{AccessToken: tok}, nil
				}
			}
		case getErr != nil && !errors.Is(getErr, cache.ErrMiss):
			a.log.Warn("oauth code cache read failed", "error", getErr)
		}
	}

	result, err := a.deps.Twitch.ExchangeToken(ctx, code, a.cfg.RedirectURI())
	if err != nil {
		return twitch.ExchangeTokenResult{}, mapTwitchError(err)
	}

	if a.deps.Cache != nil {
		raw, _ := json.Marshal(result)
		if err := a.deps.Cache.SetEx(ctx, cacheKey, string(raw), oauthCodeTTL); err != nil {
			a.log.Warn("failed to cache token response", "error", err)
		}
	}
	return result, nil
}

// fetchUserInfoCached fetches the Twitch profile of the token owner, reusing
// the cached profile for the same token prefix.
func (a *API) fetchUserInfoCached(ctx context.Context, accessToken string) (*twitch.AuthUser, error) {
	prefix := accessToken
	if len(prefix) > 20 {
		prefix = prefix[:20]
	}
	cacheKey := "twitch_user:" + prefix

	if a.deps.Cache != nil {
		raw, getErr := a.deps.Cache.Get(ctx, cacheKey)
		switch {
		case getErr == nil && raw != "":
			var cached twitch.AuthUser
			if jsonErr := json.Unmarshal([]byte(raw), &cached); jsonErr == nil && cached.ID != "" {
				return &cached, nil
			}
		case getErr != nil && !errors.Is(getErr, cache.ErrMiss):
			a.log.Warn("twitch user cache read failed", "error", getErr)
		}
	}

	userInfo, err := a.deps.Twitch.GetAuthorizedUser(ctx, accessToken)
	if err != nil {
		return nil, mapTwitchError(err)
	}

	if a.deps.Cache != nil && userInfo != nil {
		if raw, jsonErr := json.Marshal(userInfo); jsonErr == nil {
			if err := a.deps.Cache.SetEx(ctx, cacheKey, string(raw), twitchUserTTL); err != nil {
				a.log.Warn("failed to cache twitch user info", "error", err)
			}
		}
	}
	return userInfo, nil
}

// authenticateUser loads or creates the local account for the Twitch profile.
func (a *API) authenticateUser(ctx context.Context, info *twitch.AuthUser) (*model.User, error) {
	if info == nil || info.ID == "" {
		return nil, nil
	}

	user, findErr := a.deps.Store.FindUserByTwitchID(ctx, info.ID)
	if findErr == nil && user != nil {
		return user, nil
	}
	if findErr != nil && !errors.Is(findErr, gorm.ErrRecordNotFound) {
		a.log.Error("failed to look up user by twitch id", "error", findErr)
		return nil, apiErr(500, "Internal server error during authentication")
	}

	created, createErr := a.deps.Store.CreateTwitchUser(ctx, store.TwitchUser{
		ID:              info.ID,
		Login:           info.Login,
		ProfileImageURL: info.ProfileImageURL,
		BroadcasterType: info.BroadcasterType,
		DisplayName:     info.DisplayName,
	})
	if createErr != nil {
		a.log.Error("failed to create user from twitch profile", "error", createErr)
		return nil, apiErr(500, "Internal server error during authentication")
	}
	return created, nil
}

// createAccessToken signs the JWT with the configured algorithm and returns
// it with its expiry timestamp.
func (a *API) createAccessToken(user *model.User) (string, time.Time, error) {
	signingKey, _, err := a.cfg.JWTKeys()
	if err != nil {
		return "", time.Time{}, err
	}
	method := jwt.GetSigningMethod(a.cfg.Algorithm)
	if method == nil {
		return "", time.Time{}, errors.New("unsupported JWT algorithm: " + a.cfg.Algorithm)
	}

	expiresAt := a.deps.Clock().Add(accessTokenTTL)
	claims := jwt.MapClaims{
		"sub":      strconv.FormatInt(user.ID, 10),
		"username": user.Username,
		"twitch_id": user.TwitchID,
		"type":     "access_token",
		"exp":      expiresAt.Unix(),
	}
	token := jwt.NewWithClaims(method, claims)
	signed, err := token.SignedString(signingKey)
	if err != nil {
		return "", time.Time{}, err
	}
	return signed, expiresAt, nil
}

// currentUser resolves the authenticated user from the Authorization cookie.
func (a *API) currentUser(ctx context.Context, fiberCtx *fiber.Ctx) (*model.User, error) {
	token := fiberCtx.Cookies(authCookie)
	if token == "" {
		a.log.Warn("Token is missing in cookies")
		return nil, apiErr(401, "Token is missing in cookies")
	}

	userID, authErr := a.decodeAccessToken(token)
	switch {
	case errors.Is(authErr, jwt.ErrTokenExpired):
		a.log.Warn("JWT token has expired")
		return nil, apiErr(401, "JWT token has expired")
	case errors.Is(authErr, errMissingSub):
		a.log.Warn("Token payload does not contain 'sub' field")
		return nil, apiErr(401, "Token payload does not contain 'sub' field")
	case authErr != nil:
		a.log.Warn("JWT decode error")
		return nil, apiErr(401, "JWT decode error")
	}

	user, err := a.deps.Store.FindUserByID(ctx, userID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		a.log.Warn("User not found in database")
		return nil, apiErr(401, "User not found")
	}
	if err != nil {
		a.log.Error("user lookup failed", "error", err)
		return nil, apiErr(500, "Internal server error")
	}
	return user, nil
}

// decodeAccessToken verifies the JWT and returns the numeric subject.
func (a *API) decodeAccessToken(token string) (int64, error) {
	_, verifyKey, err := a.cfg.JWTKeys()
	if err != nil {
		return 0, err
	}

	parser := jwt.NewParser(jwt.WithValidMethods([]string{a.cfg.Algorithm}))
	parsed, err := parser.Parse(token, func(*jwt.Token) (any, error) {
		return verifyKey, nil
	})
	if err != nil {
		return 0, err
	}
	if !parsed.Valid {
		return 0, errors.New("invalid token")
	}

	claims, ok := parsed.Claims.(jwt.MapClaims)
	if !ok {
		return 0, errors.New("unexpected claims type")
	}
	subAny, present := claims["sub"]
	if !present || subAny == nil {
		return 0, errMissingSub
	}
	sub, ok := subAny.(string)
	if !ok {
		return 0, errors.New("sub is not a string")
	}
	userID, convErr := strconv.ParseInt(sub, 10, 64)
	if convErr != nil {
		return 0, errors.New("sub is not numeric")
	}
	return userID, nil
}

// mapTwitchError converts transport/request failures into the HTTP detail
// errors of the previous make_request catch-all.
func mapTwitchError(err error) error {
	if errors.Is(err, twitch.ErrTransport) {
		return apiErr(502, "Failed to connect to external service")
	}
	return apiErr(500, "Internal server error during external request")
}
