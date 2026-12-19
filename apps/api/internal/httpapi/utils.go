package httpapi

import (
	"context"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gofiber/fiber/v2"
)

// registerUtils registers the health endpoints.
func registerUtils(api huma.API, a *API) {
	huma.Register(api, huma.Operation{
		OperationID: "ping",
		Method:      fiber.MethodGet,
		Path:        "/api/utils/ping",
		Summary:     "Проверить работоспособность сервиса",
		Tags:        []string{"Utilities"},
	}, a.ping)
	huma.Register(api, huma.Operation{
		OperationID: "ready",
		Method:      fiber.MethodGet,
		Path:        "/api/utils/ready",
		Summary:     "Проверить доступность PostgreSQL",
		Tags:        []string{"Utilities"},
	}, a.ready)
}

type readyBody struct {
	Body struct {
		Status string `json:"status"`
	}
}

func (a *API) ready(ctx context.Context, _ *struct{}) (*readyBody, error) {
	ctx, cancel := context.WithTimeout(ctx, time.Second)
	defer cancel()
	if a.deps.Store == nil || a.deps.Store.Ping(ctx) != nil {
		return nil, apiErr(503, "Database unavailable")
	}
	out := &readyBody{}
	out.Body.Status = "healthy"
	return out, nil
}

// pingOutput mirrors the previous /utils/ping payload. uptime stays the epoch
// timestamp of the previous time.time() semantics.
type pingOutput struct {
	Ping             string  `json:"ping"`
	StatusValue      string  `json:"status"`
	Timestamp        string  `json:"timestamp"`
	Uptime           float64 `json:"uptime"`
	SchedulerRunning bool    `json:"scheduler_running"`
	RedisConnected   bool    `json:"redis_connected"`
}

// pingBody is the huma output wrapper; without a Body field huma treats the
// response as contentless (204) and dumps fields into headers.
type pingBody struct {
	Body pingOutput
}

// isoformat renders a Python datetime.now().isoformat()-style timestamp:
// local time without timezone, with a six-digit microsecond fraction only
// when microseconds are non-zero.
func isoformat(t time.Time) string {
	t = t.Truncate(time.Microsecond)
	base := t.Format("2006-01-02T15:04:05")
	if t.Nanosecond()/1000 == 0 {
		return base
	}
	return base + "." + t.Format(".000000")[1:]
}

func (a *API) ping(ctx context.Context, _ *struct{}) (*pingBody, error) {
	now := a.deps.Clock()

	redisConnected := false
	if a.deps.Cache != nil {
		pingCtx, cancel := context.WithTimeout(ctx, time.Second)
		redisConnected = a.deps.Cache.Ping(pingCtx) == nil
		cancel()
	}

	return &pingBody{Body: pingOutput{
		Ping:             "pong!",
		StatusValue:      "healthy",
		Timestamp:        isoformat(now),
		Uptime:           float64(now.UnixNano()) / 1e9,
		SchedulerRunning: a.deps.Scheduler.Running(),
		RedisConnected:   redisConnected,
	}}, nil
}
