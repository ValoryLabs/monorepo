// Package scheduler runs the periodic streamers cache refresh in a single
// goroutine: one initial run after the startup delay, then a fixed interval,
// never overlapping executions.
package scheduler

import (
	"context"
	"log/slog"
	"sync"
	"sync/atomic"
	"time"
)

// Default delays mirroring the previous APScheduler job.
const (
	DefaultInitialDelay = 30 * time.Second
	DefaultInterval     = 5 * time.Minute
)

// Scheduler owns the refresh goroutine.
type Scheduler struct {
	running   atomic.Bool
	failures  int64
	maxFailures int64

	cancel  context.CancelFunc
	done    chan struct{}
	cancelOnce sync.Once
}

// Start launches the scheduler. initialDelay schedules the first run; after
// that refresh runs every interval. Executions never overlap: a slow refresh
// delays the next one. Call Stop to terminate; Wait blocks until the
// goroutine has exited.
func Start(ctx context.Context, log *slog.Logger, initialDelay, interval time.Duration, refresh func(context.Context) error) *Scheduler {
	if log == nil {
		log = slog.Default()
	}
	runCtx, cancel := context.WithCancel(ctx)
	s := &Scheduler{
		cancel:      cancel,
		done:        make(chan struct{}),
		maxFailures: 3,
	}
	s.running.Store(true)

	go func() {
		defer close(s.done)
		defer s.running.Store(false)

		// Initial run after the startup delay.
		select {
		case <-runCtx.Done():
			return
		case <-time.After(initialDelay):
		}
		s.execute(runCtx, log, refresh)

		ticker := time.NewTicker(interval)
		defer ticker.Stop()
		for {
			select {
			case <-runCtx.Done():
				return
			case <-ticker.C:
				s.execute(runCtx, log, refresh)
			}
		}
	}()
	return s
}

// execute runs one refresh without overlap, tracking consecutive failures and
// warning after three in a row.
func (s *Scheduler) execute(ctx context.Context, log *slog.Logger, refresh func(context.Context) error) {
	defer func() {
		if r := recover(); r != nil {
			log.Error("streamers refresh panicked", "panic", r)
			s.failures++
			s.warnIfTooMany(log)
		}
	}()

	log.Info("Starting scheduled streamers update")
	if err := refresh(ctx); err != nil {
		log.Error("Failed to update streamers data", "error", err)
		s.failures++
	} else {
		s.failures = 0
	}
	s.warnIfTooMany(log)
}

func (s *Scheduler) warnIfTooMany(log *slog.Logger) {
	if s.failures >= s.maxFailures {
		log.Warn("Too many consecutive failures", "count", s.failures)
	}
}

// Running reports whether the scheduler goroutine is alive.
func (s *Scheduler) Running() bool {
	return s != nil && s.running.Load()
}

// Stop cancels the scheduler; idempotent.
func (s *Scheduler) Stop() {
	if s == nil {
		return
	}
	s.cancelOnce.Do(s.cancel)
}

// Wait blocks until the scheduler goroutine has exited.
func (s *Scheduler) Wait() {
	if s == nil {
		return
	}
	<-s.done
}
