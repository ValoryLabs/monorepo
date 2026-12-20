package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"strconv"
	"strings"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humafiber"
	"github.com/gofiber/fiber/v2"

	"github.com/ValoryLabs/monorepo/apps/api/internal/cache"
	"github.com/ValoryLabs/monorepo/apps/api/internal/config"
	"github.com/ValoryLabs/monorepo/apps/api/internal/model"
	"github.com/ValoryLabs/monorepo/apps/api/internal/scheduler"
	"github.com/ValoryLabs/monorepo/apps/api/internal/service"
	"github.com/ValoryLabs/monorepo/apps/api/internal/store"
	"github.com/ValoryLabs/monorepo/apps/api/internal/twitch"
	"github.com/google/uuid"
)

// API metadata pinned in code (the Python settings exposed them as defaults).
const (
	apiTitle       = "VALORY.SU"
	apiDescription = "API"
	apiVersion     = "1.0.0"
)

// StoreAPI is the persistence surface used by the handlers.
type StoreAPI interface {
	Ping(context.Context) error
	FindUserByID(ctx context.Context, id int64) (*model.User, error)
	FindUserByTwitchID(ctx context.Context, twitchID string) (*model.User, error)
	CreateTwitchUser(ctx context.Context, info store.TwitchUser) (*model.User, error)
	SetRiotID(ctx context.Context, userID int64, riotID string) (bool, error)
	SetHdevAPIKey(ctx context.Context, userID int64, key string) (bool, error)
	FindOverlayByID(ctx context.Context, id uuid.UUID) (*model.Overlay, error)
	FindOverlayByUserID(ctx context.Context, userID int64) (*model.Overlay, error)
	FindOverlaysByUserID(ctx context.Context, userID int64) ([]*model.Overlay, error)
	CreateOverlayForUser(ctx context.Context, userID int64, patch map[string]any) (*model.Overlay, error)
	SaveOverlaySettings(ctx context.Context, userID int64, patch map[string]any) (*model.Overlay, error)
	SaveOverlaySettingsByID(ctx context.Context, userID int64, id uuid.UUID, patch map[string]any) (*model.Overlay, error)
	DeleteOverlayByID(ctx context.Context, userID int64, id uuid.UUID) error
}

// Dependencies carries everything the handlers need. The scheduler may be nil
// (tests disable it); the cache may be nil (degrade to DB-only behavior).
type Dependencies struct {
	Store     StoreAPI
	Cache     cache.Client
	Twitch    *twitch.Client
	Streamers *service.StreamersService
	Scheduler *scheduler.Scheduler
	Clock     func() time.Time
}

// API holds the app configuration and dependencies.
type API struct {
	cfg  config.Config
	deps Dependencies
	log  *slog.Logger
}

// fiberCtxKey carries the raw *fiber.Ctx into the handler context.
type fiberCtxKey struct{}

// fiberFromCtx returns the raw Fiber context attached by the middleware.
func fiberFromCtx(ctx context.Context) *fiber.Ctx {
	raw, _ := ctx.Value(fiberCtxKey{}).(*fiber.Ctx)
	return raw
}

// New builds the Fiber application with all routes registered.
func New(cfg config.Config, deps Dependencies, log *slog.Logger) (*fiber.App, error) {
	if log == nil {
		log = slog.Default()
	}
	if deps.Clock == nil {
		deps.Clock = time.Now
	}
	installHumaErrorModel()

	app := fiber.New(fiber.Config{
		AppName:      apiTitle,
		ErrorHandler: fiberErrorHandler,
	})

	app.Use(corsMiddleware(cfg))
	app.Use(processTimeMiddleware)
	app.Use(loggingMiddleware(log))

	// FastAPI auto-redirects /api/streamers to /api/streamers/ with 307,
	// preserving the query string.
	app.Use(func(c *fiber.Ctx) error {
		if c.Method() == fiber.MethodGet && c.Path() == "/api/streamers" {
			location := "/api/streamers/"
			if query := string(c.Request().URI().QueryString()); query != "" {
				location += "?" + query
			}
			return c.Redirect(location, fiber.StatusTemporaryRedirect)
		}
		return c.Next()
	})

	humaConfig := huma.DefaultConfig(apiTitle, apiVersion)
	humaConfig.Info.Description = apiDescription
	humaConfig.OpenAPIPath = "/openapi"
	humaConfig.DocsPath = ""
	humaConfig.SchemasPath = ""
	// DefaultConfig's create hook unconditionally registers a transformer
	// that injects a $schema field and Link header into every response; the
	// hook runs inside New, so it must be dropped here to keep bodies plain
	// FastAPI-style JSON.
	humaConfig.CreateHooks = nil
	humaConfig.Transformers = nil
	humaConfig.OnAddOperation = nil
	api := humafiber.New(app, humaConfig)

	// Expose the raw Fiber context to typed handlers through the request
	// context (cookies, redirects).
	api.UseMiddleware(func(hctx huma.Context, next func(huma.Context)) {
		next(huma.WithValue(hctx, fiberCtxKey{}, humafiber.Unwrap(hctx)))
	})

	a := &API{cfg: cfg, deps: deps, log: log}
	registerUtils(api, a)
	registerAuth(api, a)
	registerUsers(api, a)
	registerOverlay(api, a)
	registerStreamers(api, a)

	// Scalar API reference, always available (FastAPI /sdocs).
	app.Get("/sdocs", scalarDocsHandler())
	if cfg.Debug {
		app.Get("/docs", scalarDocsHandler())
		app.Get("/redoc", redocHandler())
	}

	return app, nil
}

// fiberErrorHandler renders unmatched routes and framework errors as FastAPI
// style {"detail": ...} bodies.
func fiberErrorHandler(c *fiber.Ctx, err error) error {
	code := fiber.StatusInternalServerError
	var fe *fiber.Error
	if errors.As(err, &fe) {
		code = fe.Code
	}
	switch code {
	case fiber.StatusNotFound:
		return c.Status(code).JSON(map[string]any{"detail": "Not Found"})
	case fiber.StatusMethodNotAllowed:
		return c.Status(code).JSON(map[string]any{"detail": "Method Not Allowed"})
	default:
		log := slog.Default()
		log.Error("unhandled request error", "path", c.Path(), "error", err)
		return c.Status(code).JSON(map[string]any{"detail": "Internal server error"})
	}
}

// corsMiddleware mirrors the previous Starlette CORS configuration:
// credentials allowed, a fixed method/header list, and in DEBUG the request
// origin is echoed (the Python "*" wildcard with credentials is not legal).
func corsMiddleware(cfg config.Config) fiber.Handler {
	allowMethods := "GET,POST,PUT,DELETE,OPTIONS"
	allowHeaders := "Authorization,Content-Type,Accept,Origin,X-Requested-With"
	allowOrigin := "https://" + cfg.AppFrontend

	return func(c *fiber.Ctx) error {
		origin := c.Get("Origin")
		isPreflight := c.Method() == fiber.MethodOptions && c.Get("Access-Control-Request-Method") != ""

		allowed := false
		if origin != "" {
			if cfg.Debug {
				allowed = true
			} else {
				allowed = strings.EqualFold(origin, allowOrigin)
			}
		}

		if !allowed {
			if isPreflight {
				// Starlette responds 400 to disallowed preflights.
				return c.SendStatus(fiber.StatusBadRequest)
			}
			return c.Next()
		}

		c.Set("Access-Control-Allow-Origin", origin)
		c.Set("Access-Control-Allow-Credentials", "true")
		c.Set("Vary", "Origin")
		if isPreflight {
			c.Set("Access-Control-Allow-Methods", allowMethods)
			if requested := c.Get("Access-Control-Request-Headers"); requested != "" {
				c.Set("Access-Control-Allow-Headers", requested)
			} else {
				c.Set("Access-Control-Allow-Headers", allowHeaders)
			}
			c.Set("Access-Control-Max-Age", "600")
			return c.SendStatus(fiber.StatusNoContent)
		}
		return c.Next()
	}
}

// processTimeMiddleware adds the X-Process-Time header in seconds.
func processTimeMiddleware(c *fiber.Ctx) error {
	start := time.Now()
	err := c.Next()
	elapsed := time.Since(start).Seconds()
	c.Set("X-Process-Time", strconv.FormatFloat(elapsed, 'g', -1, 64))
	return err
}

// loggingMiddleware logs one line per request without query strings, cookies
// or headers so codes, tokens and states never end up in logs.
func loggingMiddleware(log *slog.Logger) fiber.Handler {
	return func(c *fiber.Ctx) error {
		start := time.Now()
		err := c.Next()
		log.Info("request",
			"method", c.Method(),
			"path", c.Path(),
			"status", c.Response().StatusCode(),
			"duration_ms", float64(time.Since(start).Microseconds())/1000,
		)
		return err
	}
}

// scalarDocsHandler serves the Scalar API reference wired to /openapi.json.
func scalarDocsHandler() fiber.Handler {
	return func(c *fiber.Ctx) error {
		c.Set("Content-Type", "text/html")
		return c.SendString(`<!doctype html>
<html>
<head>
    <title>Valory API Documentation</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>body { margin: 0; }</style>
</head>
<body>
    <script
        id="api-reference"
        data-url="/openapi.json"
        data-configuration='{"theme": "alternate"}'></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body>
</html>`)
	}
}

// redocHandler serves the Redoc reference (DEBUG only).
func redocHandler() fiber.Handler {
	return func(c *fiber.Ctx) error {
		c.Set("Content-Type", "text/html")
		return c.SendString(`<!doctype html>
<html>
<head>
    <title>Valory API Documentation</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body>
    <redoc spec-url="/openapi.json"></redoc>
    <script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"></script>
</body>
</html>`)
	}
}

// catch turns a handler panic into the given 500 detail, replicating the
// per-route try/except of the Python handlers. Use with a named error return:
//
//	defer catch(&err, "Internal server error ...")
func catch(errp *error, detail string) {
	if r := recover(); r != nil {
		slog.Error("handler panic", "panic", r)
		*errp = apiErr(500, detail)
	}
}

// redirectOutput is a 302 response carrying a Location header.
type redirectOutput struct {
	Status   int    `json:"-"`
	Location string `header:"Location"`
}
