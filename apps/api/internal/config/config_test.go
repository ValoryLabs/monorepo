package config

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// setEnv installs a full process environment for a test.
func setEnv(t *testing.T, env map[string]string) {
	t.Helper()
	for k, v := range env {
		t.Setenv(k, v)
	}
}

func baseEnv(debug string) map[string]string {
	return map[string]string{
		"DEBUG":                     debug,
		"SECRET_KEY":                "fixture-secret",
		"ALGORITHM":                 "HS256",
		"APP_FRONTEND":              "valory.su",
		"APP_BACKEND":               "api.valory.su",
		"TWITCH_CLIENT_ID":          "cid",
		"TWITCH_CLIENT_SECRET":      "csec",
		"TWITCH_CLIENT_ID_FOR_CLIENT": "cid2",
		"TWITCH_ACCESS_TOKEN":       "tok",
		// Production-safe non-default DB/Redis values.
		"DATABASE_LOGIN":    "prod_user",
		"DATABASE_PASSWORD": "prod_password",
		"DATABASE_IP":       "localhost",
		"DATABASE_PORT":     "5433",
		"DATABASE_NAME":     "prod_db",
		"REDIS_LOGIN":       "acl_user",
		"REDIS_PASSWORD":    "prod_password",
		"REDIS_IP":          "localhost",
		"REDIS_PORT":        "6380",
	}
}

func loadWithEnv(t *testing.T, env map[string]string) (Config, error) {
	t.Helper()
	setEnv(t, env)
	return Load(filepath.Join(t.TempDir(), "absent.env"))
}

// devEnv returns the required variables plus DEBUG; DB/Redis values are
// removed so the defaults apply.
func devEnv() map[string]string {
	env := baseEnv("True")
	for _, name := range []string{
		"DATABASE_LOGIN", "DATABASE_PASSWORD", "DATABASE_IP", "DATABASE_PORT", "DATABASE_NAME",
		"REDIS_LOGIN", "REDIS_PASSWORD", "REDIS_IP", "REDIS_PORT",
	} {
		delete(env, name)
	}
	return env
}

func TestDevDefaultsWhenBlank(t *testing.T) {
	// Every DB/Redis variable unset → defaults apply under DEBUG=True.
	cfg, err := loadWithEnv(t, devEnv())
	if err != nil {
		t.Fatalf("load: %v", err)
	}
	if !cfg.Debug {
		t.Fatal("expected DEBUG=true")
	}
	if cfg.DatabaseLogin != DefaultDatabaseLogin ||
		cfg.DatabasePassword != DefaultDatabasePassword ||
		cfg.DatabaseIP != DefaultDatabaseIP ||
		cfg.DatabasePort != DefaultDatabasePort ||
		cfg.DatabaseName != DefaultDatabaseName {
		t.Fatalf("database defaults wrong: %+v", cfg)
	}
	if cfg.RedisLogin != DefaultRedisLogin ||
		cfg.RedisPassword != DefaultRedisPassword ||
		cfg.RedisIP != DefaultRedisIP ||
		cfg.RedisPort != DefaultRedisPort {
		t.Fatalf("redis defaults wrong: %+v", cfg)
	}
	if cfg.CacheTTL != DefaultCacheTTL {
		t.Fatalf("cache ttl default wrong: %d", cfg.CacheTTL)
	}
	if cfg.SchedulerUpdateInterval != DefaultSchedulerUpdateInterval || !cfg.SchedulerEnabled {
		t.Fatalf("scheduler defaults wrong: %+v", cfg)
	}
}

func TestBlankValuesFallBackToDefaults(t *testing.T) {
	env := devEnv()
	env["DATABASE_LOGIN"] = ""
	env["DATABASE_PORT"] = ""
	env["REDIS_PASSWORD"] = ""
	cfg, err := loadWithEnv(t, env)
	if err != nil {
		t.Fatalf("load: %v", err)
	}
	if cfg.DatabaseLogin != DefaultDatabaseLogin || cfg.DatabasePort != DefaultDatabasePort || cfg.RedisPassword != DefaultRedisPassword {
		t.Fatalf("blank values did not fall back: %+v", cfg)
	}
}

func TestProcessEnvOverridesDotenv(t *testing.T) {
	dir := t.TempDir()
	envFile := filepath.Join(dir, ".env")
	if err := os.WriteFile(envFile, []byte("DATABASE_LOGIN=file_user\nSECRET_KEY=file-secret\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	t.Setenv("DATABASE_LOGIN", "process_user")
	t.Setenv("DEBUG", "True")
	t.Cleanup(func() {
		// godotenv mutates the process environment beyond t.Setenv's reach.
		os.Unsetenv("SECRET_KEY")
		os.Unsetenv("DATABASE_LOGIN")
	})
	cfg, err := Load(envFile)
	if err != nil {
		t.Fatalf("load: %v", err)
	}
	if cfg.DatabaseLogin != "process_user" {
		t.Fatalf("process env must win: %q", cfg.DatabaseLogin)
	}
	// Values the process environment does not define come from the file.
	if cfg.SecretKey != "file-secret" {
		t.Fatalf("dotenv value must apply when unset in process env: %q", cfg.SecretKey)
	}
}

func TestMissingEnvFileIsFine(t *testing.T) {
	if _, err := loadWithEnv(t, baseEnv("True")); err != nil {
		t.Fatalf("missing .env must not fail: %v", err)
	}
}

func TestProductionRejectsDefaultsPerField(t *testing.T) {
	for _, name := range []string{
		"DATABASE_LOGIN", "DATABASE_PASSWORD", "DATABASE_NAME",
		"DATABASE_PORT", "REDIS_LOGIN", "REDIS_PASSWORD", "REDIS_PORT",
	} {
		env := baseEnv("False")
		// Replace the production value with the default one.
		switch name {
		case "DATABASE_LOGIN":
			env[name] = DefaultDatabaseLogin
		case "DATABASE_PASSWORD":
			env[name] = DefaultDatabasePassword
		case "DATABASE_NAME":
			env[name] = DefaultDatabaseName
		case "DATABASE_PORT":
			env[name] = "5432"
		case "REDIS_LOGIN":
			env[name] = DefaultRedisLogin
		case "REDIS_PASSWORD":
			env[name] = DefaultRedisPassword
		case "REDIS_PORT":
			env[name] = "6379"
		}
		_, err := loadWithEnv(t, env)
		if err == nil {
			t.Fatalf("expected error for default %s", name)
		}
		if !strings.Contains(err.Error(), name) {
			t.Fatalf("error must name %s: %v", name, err)
		}
	}
}

func TestProductionRejectsAllDefaultsWithSingleError(t *testing.T) {
	env := baseEnv("False")
	for _, k := range []string{"DATABASE_LOGIN", "DATABASE_PASSWORD", "DATABASE_NAME", "DATABASE_PORT", "REDIS_LOGIN", "REDIS_PASSWORD", "REDIS_PORT"} {
		delete(env, k)
	}
	_, err := loadWithEnv(t, env)
	if err == nil {
		t.Fatal("expected production validation error")
	}
	for _, name := range []string{"DATABASE_LOGIN", "DATABASE_NAME", "REDIS_LOGIN", "REDIS_PORT"} {
		if !strings.Contains(err.Error(), name) {
			t.Fatalf("error must list all violations, missing %s: %v", name, err)
		}
	}
}

func TestProductionAllowsLocalhostIPs(t *testing.T) {
	// Non-default values with localhost IPs must load fine.
	if _, err := loadWithEnv(t, baseEnv("False")); err != nil {
		t.Fatalf("localhost IPs must be allowed: %v", err)
	}
}

func TestInvalidValuesRejected(t *testing.T) {
	env := baseEnv("True")
	env["DATABASE_PORT"] = "not-a-port"
	if _, err := loadWithEnv(t, env); err == nil {
		t.Fatal("invalid port must fail")
	}

	env = baseEnv("True")
	env["DEBUG"] = "not-a-bool"
	if _, err := loadWithEnv(t, env); err == nil {
		t.Fatal("invalid bool must fail")
	}

	env = baseEnv("True")
	env["REDIS_PORT"] = "0"
	if _, err := loadWithEnv(t, env); err == nil {
		t.Fatal("port 0 must fail")
	}
}

func TestSpecialCharactersInPassword(t *testing.T) {
	env := baseEnv("True")
	env["DATABASE_PASSWORD"] = "p@ss:word/with#special"
	cfg, err := loadWithEnv(t, env)
	if err != nil {
		t.Fatalf("load: %v", err)
	}
	dsn := cfg.DatabaseDSN()
	if !strings.Contains(dsn, "p%40ss%3Aword%2Fwith%23special") {
		t.Fatalf("password must be URL-encoded in DSN: %s", dsn)
	}
}

func TestComputedValues(t *testing.T) {
	cfg, err := loadWithEnv(t, baseEnv("True"))
	if err != nil {
		t.Fatal(err)
	}
	if got := cfg.RedirectURI(); got != "https://api.valory.su/api/auth/callback" {
		t.Fatalf("redirect uri: %s", got)
	}
	if got := cfg.FrontendCallbackURL(); got != "https://valory.su/callback" {
		t.Fatalf("frontend callback: %s", got)
	}
	if got := cfg.CookieDomain(); got != "valory.localhost" {
		t.Fatalf("debug cookie domain: %s", got)
	}

	prod := baseEnv("False")
	prod["DEBUG"] = "False"
	cfg, err = loadWithEnv(t, prod)
	if err != nil {
		t.Fatal(err)
	}
	if got := cfg.CookieDomain(); got != ".valory.su" {
		t.Fatalf("prod cookie domain: %s", got)
	}
	if cfg.RedisUsername() != "acl_user" {
		t.Fatalf("redis username: %s", cfg.RedisUsername())
	}
}

func TestJWTKeysHMAC(t *testing.T) {
	cfg, err := loadWithEnv(t, baseEnv("True"))
	if err != nil {
		t.Fatal(err)
	}
	signing, verify, err := cfg.JWTKeys()
	if err != nil {
		t.Fatalf("hmac keys: %v", err)
	}
	if string(signing.([]byte)) != "fixture-secret" || string(verify.([]byte)) != "fixture-secret" {
		t.Fatal("hmac key must be SECRET_KEY bytes")
	}

	bad := baseEnv("True")
	bad["ALGORITHM"] = "NOTREAL"
	cfg, _ = loadWithEnv(t, bad)
	if _, _, err := cfg.JWTKeys(); err == nil {
		t.Fatal("unknown algorithm must fail")
	}
}

func TestValidateSecretsReportsMissing(t *testing.T) {
	env := baseEnv("True")
	delete(env, "SECRET_KEY")
	setEnv(t, env)
	cfg, err := Load(filepath.Join(t.TempDir(), "absent.env"))
	if err != nil {
		t.Fatalf("load must not require secrets: %v", err)
	}
	err = cfg.ValidateSecrets()
	if err == nil || !strings.Contains(err.Error(), "SECRET_KEY") {
		t.Fatalf("ValidateSecrets must report SECRET_KEY: %v", err)
	}
}
