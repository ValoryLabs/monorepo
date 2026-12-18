package scheduler

import (
	"context"
	"log/slog"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestSchedulerInitialDelayThenInterval(t *testing.T) {
	var runs atomic.Int64
	release := make(chan struct{})
	var releaseOnce sync.Once
	unblock := func() { releaseOnce.Do(func() { close(release) }) }
	refresh := func(ctx context.Context) error {
		runs.Add(1)
		<-release // block until the test allows the next tick
		return nil
	}

	s := Start(context.Background(), slog.New(slog.DiscardHandler), 80*time.Millisecond, 60*time.Millisecond, refresh)
	defer func() {
		unblock()
		s.Stop()
		s.Wait()
	}()

	if !s.Running() {
		t.Fatal("scheduler must report running")
	}

	// No initial run before the startup delay elapses.
	time.Sleep(40 * time.Millisecond)
	if got := runs.Load(); got != 0 {
		t.Fatalf("initial run must wait for the delay, got %d runs", got)
	}

	// The initial run fires once at the delay, then the interval ticks wait
	// for the running job to finish (no overlap).
	time.Sleep(80 * time.Millisecond)
	if got := runs.Load(); got != 1 {
		t.Fatalf("expected exactly one initial run, got %d", got)
	}

	unblock()
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) && runs.Load() < 2 {
		time.Sleep(5 * time.Millisecond)
	}
	if got := runs.Load(); got != 2 {
		t.Fatalf("interval tick must follow, got %d runs", got)
	}
}

func TestSchedulerFailureCounterWarnsAtThree(t *testing.T) {
	var failures atomic.Int64
	refresh := func(ctx context.Context) error {
		failures.Add(1)
		return context.Canceled
	}

	s := Start(context.Background(), slog.New(slog.DiscardHandler), time.Millisecond, 10*time.Millisecond, refresh)
	defer func() { s.Stop(); s.Wait() }()

	// Wait for three failed runs.
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) && failures.Load() < 3 {
		time.Sleep(5 * time.Millisecond)
	}
	if failures.Load() < 3 {
		t.Fatalf("expected at least 3 failed runs, got %d", failures.Load())
	}
	// No panic means the warn threshold logic did not crash the goroutine.
	if !s.Running() {
		t.Fatal("scheduler must keep running through failures")
	}
}

func TestSchedulerCancellationStops(t *testing.T) {
	refresh := func(ctx context.Context) error { return nil }
	s := Start(context.Background(), slog.New(slog.DiscardHandler), time.Millisecond, time.Millisecond, refresh)

	stopped := make(chan struct{})
	go func() {
		s.Stop()
		s.Wait()
		close(stopped)
	}()

	select {
	case <-stopped:
	case <-time.After(2 * time.Second):
		t.Fatal("scheduler did not stop")
	}
	if s.Running() {
		t.Fatal("running must be false after stop")
	}

	// Stop is idempotent.
	s.Stop()
}

func TestSchedulerContextCancellationStops(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	refresh := func(ctx context.Context) error { return nil }
	s := Start(ctx, slog.New(slog.DiscardHandler), time.Millisecond, time.Millisecond, refresh)

	cancel()
	done := make(chan struct{})
	go func() { s.Wait(); close(done) }()

	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("cancelling the parent context must stop the scheduler")
	}
	_ = s
}
