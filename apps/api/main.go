// Command api is the VALORY backend entry point.
//
// Usage:
//
//	api            serve HTTP on :8000 (default)
//	api serve      same as the default
//	api migrate    apply the baseline database schema
//	api healthcheck  probe the local ping endpoint (container healthcheck)
package main

import (
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/redis/go-redis/v9"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/config"
	"github.com/ValoryLabs/monorepo/apps/api/internal/httpapi"
	"github.com/ValoryLabs/monorepo/apps/api/internal/scheduler"
	"github.com/ValoryLabs/monorepo/apps/api/internal/service"
	"github.com/ValoryLabs/monorepo/apps/api/internal/store"
	"github.com/ValoryLabs/monorepo/apps/api/internal/twitch"
)

//go:embed migrations/001_baseline.sql
var baselineSQL string

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	command := "serve"
	if len(args) > 0 {
		command = args[0]
	}

	cfg, err := config.Load("")
	if err != nil {
		return err
	}

	switch command {
	case "serve":
		return serve(cfg)
	case "migrate":
		return migrate(cfg)
	case "healthcheck":
		return healthcheck()
	case "help", "-h", "--help":
		printUsage()
		return nil
	default:
		printUsage()
		return fmt.Errorf("unknown command %q", command)
	}
}

func printUsage() {
	fmt.Fprint(os.Stderr, `usage: api [serve|migrate|healthcheck]

  serve        run the HTTP server on :8000 (default)
  migrate      apply the baseline database schema
  healthcheck  probe http://127.0.0.1:8000/api/utils/ping
`)
}

// loadRedis builds the cache client. Failures surface lazily through logged
// cache errors, mirroring the degrade-gracefully cache of the old backend.
func loadRedis(cfg config.Config) *redis.Client {
	return redis.NewClient(&redis.Options{
		Addr:     cfg.RedisAddr(),
		Username: cfg.RedisUsername(),
		Password: cfg.RedisPassword,
		DB:       0,
	})
}

// migrate connects to the database and applies the baseline schema.
func migrate(cfg config.Config) error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	db, err := store.Open(ctx, cfg, nil, slog.Default())
	if err != nil {
		return err
	}
	defer func() { _ = db.Close() }()

	if err := db.Migrate(ctx, baselineSQL); err != nil {
		return err
	}
	fmt.Println("database schema is up to date")
	return nil
}

// serve runs the HTTP server until SIGINT/SIGTERM.
func serve(cfg config.Config) error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	log := slog.Default()

	if err := cfg.ValidateSecrets(); err != nil {
		return err
	}

	redisClient := loadRedis(cfg)
	cacheClient := cache.NewRedis(redisClient)

	db, err := store.Open(ctx, cfg, cacheClient, log)
	if err != nil {
		_ = redisClient.Close()
		return err
	}
	defer func() { _ = db.Close() }()

	if err := db.EnsureTables(ctx); err != nil {
		return err
	}

	twitchClient := twitch.New(nil, "", "", cfg)
	streamersService := service.NewStreamers(twitchClient, cacheClient, log)

	sched := scheduler.Start(ctx, log, scheduler.DefaultInitialDelay, scheduler.DefaultInterval, func(schedCtx context.Context) error {
		streamersService.Update(schedCtx)
		return nil
	})

	app, err := httpapi.New(cfg, httpapi.Dependencies{
		Store:     db,
		Cache:     cacheClient,
		Twitch:    twitchClient,
		Streamers: streamersService,
		Scheduler: sched,
	}, log)
	if err != nil {
		sched.Stop()
		sched.Wait()
		_ = redisClient.Close()
		return err
	}

	listenErr := make(chan error, 1)
	go func() {
		listenErr <- app.Listen(":8000")
	}()

	log.Info("server started", "addr", ":8000", "debug", cfg.Debug)

	select {
	case err := <-listenErr:
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			return err
		}
	case <-ctx.Done():
	}

	// Bounded graceful shutdown: stop the scheduler first, then the HTTP
	// server, then the connections.
	sched.Stop()
	sched.Wait()

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = app.ShutdownWithContext(shutdownCtx)

	_ = redisClient.Close()
	log.Info("server stopped")
	return nil
}

// healthcheck probes the local ping endpoint; a non-200 status or an
// unhealthy payload fails the container healthcheck.
func healthcheck() error {
	client := &http.Client{Timeout: 3 * time.Second}
	resp, err := client.Get("http://127.0.0.1:8000/api/utils/ping")
	if err != nil {
		return fmt.Errorf("healthcheck request failed: %w", err)
	}
	defer func() { _ = resp.Body.Close() }()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("healthcheck got status %d", resp.StatusCode)
	}

	var payload struct {
		Status string `json:"status"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		return fmt.Errorf("healthcheck payload is not valid JSON: %w", err)
	}
	if payload.Status != "healthy" {
		return fmt.Errorf("healthcheck reported status %q", payload.Status)
	}
	return nil
}
