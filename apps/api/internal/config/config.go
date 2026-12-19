// Package config loads backend configuration from the environment and the
// nearest .env file, mirroring the behavior of the previous Python settings.
package config

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/joho/godotenv"
)

// Defaults mirror the previous Python Settings defaults.
const (
	DefaultDatabaseLogin    = "valory_user"
	DefaultDatabasePassword = "valory_password"
	DefaultDatabaseIP       = "localhost"
	DefaultDatabasePort     = 5432
	DefaultDatabaseName     = "valory_db"

	DefaultRedisLogin    = "default"
	DefaultRedisPassword = "valory_password"
	DefaultRedisIP       = "localhost"
	DefaultRedisPort     = 6379
)

// Environment variable names, kept identical to the Python backend.
const (
	EnvSecretKey       = "SECRET_KEY"
	EnvAlgorithm       = "ALGORITHM"
	EnvAppFrontend     = "APP_FRONTEND"
	EnvAppBackend      = "APP_BACKEND"
	EnvTwitchClientID  = "TWITCH_CLIENT_ID"
	EnvTwitchSecret    = "TWITCH_CLIENT_SECRET"
	EnvTwitchClientApp = "TWITCH_CLIENT_ID_FOR_CLIENT"
	EnvTwitchToken     = "TWITCH_ACCESS_TOKEN"
)

// Config is the fully resolved backend configuration.
type Config struct {
	Debug bool

	SecretKey string
	Algorithm string

	AppFrontend string
	AppBackend  string

	TwitchClientID          string
	TwitchClientSecret      string
	TwitchClientIDForClient string
	TwitchAccessToken       string

	DatabaseLogin    string
	DatabasePassword string
	DatabaseIP       string
	DatabasePort     int
	DatabaseName     string

	RedisLogin    string
	RedisPassword string
	RedisIP       string
	RedisPort     int

	AuthCookieDomain string
}

// Load resolves the configuration. envPath optionally forces a specific .env
// file; otherwise the nearest .env walking up from the working directory is
// used (Docker uses the process environment and an optional /app/.env).
// Process environment always takes precedence over file values.
func Load(envPath string) (Config, error) {
	if err := loadDotEnv(envPath); err != nil {
		return Config{}, err
	}

	cfg := Config{}

	debug, err := getBool("DEBUG", false)
	if err != nil {
		return Config{}, err
	}
	cfg.Debug = debug

	cfg.AuthCookieDomain = strings.TrimSpace(os.Getenv("COOKIE_DOMAIN"))

	cfg.SecretKey = getRequiredName(EnvSecretKey)
	cfg.Algorithm = getRequiredName(EnvAlgorithm)
	cfg.AppFrontend, err = appHost(EnvAppFrontend, cfg.oauthScheme())
	if err != nil {
		return Config{}, err
	}
	cfg.AppBackend, err = appHost(EnvAppBackend, cfg.oauthScheme())
	if err != nil {
		return Config{}, err
	}

	cfg.TwitchClientID = getRequiredName(EnvTwitchClientID)
	cfg.TwitchClientSecret = getRequiredName(EnvTwitchSecret)
	cfg.TwitchClientIDForClient = getRequiredName(EnvTwitchClientApp)
	cfg.TwitchAccessToken = getRequiredName(EnvTwitchToken)

	dbPort, err := getPort("DATABASE_PORT", DefaultDatabasePort)
	if err != nil {
		return Config{}, err
	}
	redisPort, err := getPort("REDIS_PORT", DefaultRedisPort)
	if err != nil {
		return Config{}, err
	}
	cfg.DatabasePort = dbPort
	cfg.RedisPort = redisPort

	// An empty value counts as unset and falls back to the default.
	cfg.DatabaseLogin = getDefaulted("DATABASE_LOGIN", DefaultDatabaseLogin)
	cfg.DatabasePassword = getDefaulted("DATABASE_PASSWORD", DefaultDatabasePassword)
	cfg.DatabaseIP = getDefaulted("DATABASE_IP", DefaultDatabaseIP)
	cfg.DatabaseName = getDefaulted("DATABASE_NAME", DefaultDatabaseName)

	cfg.RedisLogin = getDefaulted("REDIS_LOGIN", DefaultRedisLogin)
	cfg.RedisPassword = getDefaulted("REDIS_PASSWORD", DefaultRedisPassword)
	cfg.RedisIP = getDefaulted("REDIS_IP", DefaultRedisIP)

	if err := cfg.validateProduction(); err != nil {
		return Config{}, err
	}

	return cfg, nil
}

// ValidateSecrets ensures the settings required to serve traffic are present.
// The migrate command does not need Twitch credentials or signing keys.
func (c Config) ValidateSecrets() error {
	var missing []string
	for _, name := range []string{
		EnvSecretKey, EnvAlgorithm, EnvAppFrontend, EnvAppBackend,
		EnvTwitchClientID, EnvTwitchSecret, EnvTwitchClientApp, EnvTwitchToken,
	} {
		if os.Getenv(name) == "" {
			missing = append(missing, name)
		}
	}
	if len(missing) > 0 {
		return fmt.Errorf("missing required environment variables: %s", strings.Join(missing, ", "))
	}
	if _, _, err := c.JWTKeys(); err != nil {
		return err
	}
	return nil
}

// validateProduction rejects default database and Redis values when DEBUG is
// disabled. DATABASE_IP and REDIS_IP are exempt because they legitimately stay
// at localhost / container defaults.
func (c Config) validateProduction() error {
	if c.Debug {
		return nil
	}

	type check struct {
		name     string
		value    any
		defValue any
	}
	checks := []check{
		{"DATABASE_LOGIN", c.DatabaseLogin, DefaultDatabaseLogin},
		{"DATABASE_PASSWORD", c.DatabasePassword, DefaultDatabasePassword},
		{"DATABASE_NAME", c.DatabaseName, DefaultDatabaseName},
		{"DATABASE_PORT", c.DatabasePort, DefaultDatabasePort},
		{"REDIS_LOGIN", c.RedisLogin, DefaultRedisLogin},
		{"REDIS_PASSWORD", c.RedisPassword, DefaultRedisPassword},
		{"REDIS_PORT", c.RedisPort, DefaultRedisPort},
	}

	var violations []string
	for _, ch := range checks {
		if ch.value == ch.defValue {
			violations = append(violations, ch.name)
		}
	}
	if len(violations) > 0 {
		return fmt.Errorf(
			"when DEBUG=False these must not use default values: %s",
			strings.Join(violations, ", "),
		)
	}
	return nil
}

// appHost accepts either host[:port] or an origin matching the deployment mode.
func appHost(name, scheme string) (string, error) {
	raw := strings.TrimSpace(os.Getenv(name))
	if raw == "" {
		return "", nil
	}
	u, err := url.Parse(scheme + strings.TrimPrefix(raw, scheme))
	if err != nil || u.Hostname() == "" || u.User != nil || (u.Path != "" && u.Path != "/") || u.RawQuery != "" || u.Fragment != "" {
		return "", fmt.Errorf("%s must be a host or a %s origin", name, scheme)
	}
	return u.Host, nil
}

// oauthScheme is https in production and http in DEBUG, where the backend is
// exposed directly without a TLS-terminating reverse proxy.
func (c Config) oauthScheme() string {
	if c.Debug {
		return "http://"
	}
	return "https://"
}

// RedirectURI is the OAuth redirect URI registered in the Twitch developer
// setting: <oauthScheme><APP_BACKEND>/api/auth/callback.
func (c Config) RedirectURI() string {
	return c.oauthScheme() + c.AppBackend + "/api/auth/callback"
}

// FrontendCallbackURL is where OAuth success redirects the browser. The
// scheme follows the frontend itself: https in production, http in DEBUG,
// where the dev frontend serves plain HTTP.
func (c Config) FrontendCallbackURL() string {
	return c.oauthScheme() + c.AppFrontend + "/callback"
}

// DatabaseDSN builds a postgres connection URL. Credentials are passed through
// url.UserPassword so special characters are percent-encoded.
func (c Config) DatabaseDSN() string {
	u := url.URL{
		Scheme: "postgres",
		User:   url.UserPassword(c.DatabaseLogin, c.DatabasePassword),
		Host:   c.DatabaseIP + ":" + strconv.Itoa(c.DatabasePort),
		Path:   "/" + c.DatabaseName,
	}
	q := u.Query()
	q.Set("sslmode", "disable")
	u.RawQuery = q.Encode()
	return u.String()
}

// RedisAddr returns host:port for the Redis client.
func (c Config) RedisAddr() string {
	return c.RedisIP + ":" + strconv.Itoa(c.RedisPort)
}

// RedisUsername returns the ACL username, or an empty string for the default
// user (matching the previous REDIS_URL builder which omitted the username).
func (c Config) RedisUsername() string {
	if c.RedisLogin == "" || c.RedisLogin == "default" {
		return ""
	}
	return c.RedisLogin
}

// CookieDomain is the cookie domain used by the auth endpoints.
func (c Config) CookieDomain() string {
	if c.AuthCookieDomain != "" {
		return c.AuthCookieDomain
	}
	if c.Debug {
		return "localhost"
	}
	frontend := (&url.URL{Host: c.AppFrontend}).Hostname()
	backend := (&url.URL{Host: c.AppBackend}).Hostname()
	if frontend != "" && strings.HasSuffix(backend, "."+frontend) {
		return "." + frontend
	}
	return ""
}

// JWTKeys derives the signing and verification keys for the configured
// ALGORITHM. HMAC algorithms use SECRET_KEY bytes; RSA and ECDSA algorithms
// expect a PEM key in SECRET_KEY and expose the public half for verification.
func (c Config) JWTKeys() (signingKey any, verifyKey any, err error) {
	switch c.Algorithm {
	case "HS256", "HS384", "HS512":
		key := []byte(c.SecretKey)
		return key, key, nil
	case "RS256", "RS384", "RS512":
		private, err := jwt.ParseRSAPrivateKeyFromPEM([]byte(c.SecretKey))
		if err != nil {
			return nil, nil, fmt.Errorf("ALGORITHM=%s requires an RSA private key PEM in SECRET_KEY: %w", c.Algorithm, err)
		}
		return private, &private.PublicKey, nil
	case "ES256", "ES384", "ES512":
		private, err := jwt.ParseECPrivateKeyFromPEM([]byte(c.SecretKey))
		if err != nil {
			return nil, nil, fmt.Errorf("ALGORITHM=%s requires an EC private key PEM in SECRET_KEY: %w", c.Algorithm, err)
		}
		return private, &private.PublicKey, nil
	default:
		return nil, nil, fmt.Errorf("unsupported ALGORITHM %q", c.Algorithm)
	}
}

// loadDotEnv loads the nearest .env file. The process environment always wins
// because godotenv.Load does not override existing variables. A missing file
// is not an error; a file that exists but cannot be read or parsed is.
func loadDotEnv(envPath string) error {
	if os.Getenv("DOCKER_ENV") != "" {
		// In Docker the process environment is authoritative; the optional
		// /app/.env file may still provide additional values.
		return loadExisting("/app/.env")
	}

	if envPath != "" {
		if err := loadExisting(envPath); err != nil {
			return err
		}
		return nil
	}

	dir, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("resolve working directory: %w", err)
	}
	for {
		candidate := filepath.Join(dir, ".env")
		if _, statErr := os.Stat(candidate); statErr == nil {
			return loadExisting(candidate)
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			// Reached the filesystem root without finding a .env file.
			return nil
		}
		dir = parent
	}
}

func loadExisting(path string) error {
	if _, statErr := os.Stat(path); errors.Is(statErr, os.ErrNotExist) {
		// A missing file is not an error; the process environment wins.
		return nil
	}
	if err := godotenv.Load(path); err != nil {
		return fmt.Errorf("load %s: %w", path, err)
	}
	return nil
}

// getRequiredName returns the raw environment value; empty strings are treated
// as unset by the callers that need defaults, and ValidateSecrets reports
// required values that are missing entirely.
func getRequiredName(name string) string {
	return os.Getenv(name)
}

// getDefaulted returns the environment value, or defValue when the variable is
// missing or set to an empty string.
func getDefaulted(name, defValue string) string {
	if v := os.Getenv(name); v != "" {
		return v
	}
	return defValue
}

func getInt(name string, defValue int) (int, error) {
	raw := os.Getenv(name)
	if raw == "" {
		return defValue, nil
	}
	v, err := strconv.Atoi(raw)
	if err != nil {
		return 0, fmt.Errorf("%s must be an integer, got %q", name, raw)
	}
	return v, nil
}

func getPort(name string, defValue int) (int, error) {
	v, err := getInt(name, defValue)
	if err != nil {
		return 0, err
	}
	if v < 1 || v > 65535 {
		return 0, fmt.Errorf("%s must be between 1 and 65535, got %d", name, v)
	}
	return v, nil
}

func getBool(name string, defValue bool) (bool, error) {
	raw := os.Getenv(name)
	if raw == "" {
		return defValue, nil
	}
	switch strings.ToLower(raw) {
	case "1", "t", "true", "y", "yes", "on":
		return true, nil
	case "0", "f", "false", "n", "no", "off":
		return false, nil
	default:
		return false, fmt.Errorf("%s must be a boolean, got %q", name, raw)
	}
}
