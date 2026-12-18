// Package cache provides a minimal shared cache interface with a Redis
// adapter and a no-op fallback. Missing keys are reported as ErrMiss; all
// other errors are surfaced so callers can log and degrade.
package cache

import (
	"context"
	"errors"
	"time"

	"github.com/redis/go-redis/v9"
)

// ErrMiss reports a missing key.
var ErrMiss = errors.New("cache miss")

// ErrNotConnected reports an unusable cache backend.
var ErrNotConnected = errors.New("cache not connected")

// Client is the subset of cache operations the backend needs.
type Client interface {
	Get(ctx context.Context, key string) (string, error)
	SetEx(ctx context.Context, key, value string, ttl time.Duration) error
	Del(ctx context.Context, keys ...string) error
	Incr(ctx context.Context, key string) (int64, error)
	Expire(ctx context.Context, key string, ttl time.Duration) error
	Ping(ctx context.Context) error
}

// Redis adapts a go-redis client.
type Redis struct {
	rdb *redis.Client
}

// NewRedis wraps a go-redis client.
func NewRedis(rdb *redis.Client) *Redis { return &Redis{rdb: rdb} }

func (c *Redis) Get(ctx context.Context, key string) (string, error) {
	v, err := c.rdb.Get(ctx, key).Result()
	if errors.Is(err, redis.Nil) {
		return "", ErrMiss
	}
	return v, err
}

func (c *Redis) SetEx(ctx context.Context, key, value string, ttl time.Duration) error {
	return c.rdb.SetEx(ctx, key, value, ttl).Err()
}

func (c *Redis) Del(ctx context.Context, keys ...string) error {
	if len(keys) == 0 {
		return nil
	}
	return c.rdb.Del(ctx, keys...).Err()
}

// Ping verifies the server is reachable.
func (c *Redis) Ping(ctx context.Context) error {
	return c.rdb.Ping(ctx).Err()
}

// Incr increments the counter at key.
func (c *Redis) Incr(ctx context.Context, key string) (int64, error) {
	return c.rdb.Incr(ctx, key).Result()
}

// Expire sets a TTL on an existing key.
func (c *Redis) Expire(ctx context.Context, key string, ttl time.Duration) error {
	return c.rdb.Expire(ctx, key, ttl).Err()
}

// Noop is a cache that never stores anything. Reads miss, writes are dropped.
type Noop struct{}

// Get always misses.
func (Noop) Get(context.Context, string) (string, error) { return "", ErrMiss }

// SetEx discards the value.
func (Noop) SetEx(context.Context, string, string, time.Duration) error { return nil }

// Del discards the keys.
func (Noop) Del(context.Context, ...string) error { return nil }

// Ping always fails: the no-op cache has no backend.
func (Noop) Ping(context.Context) error { return ErrNotConnected }

// Incr always fails: the no-op cache has no backend.
func (Noop) Incr(context.Context, string) (int64, error) { return 0, ErrNotConnected }

// Expire always fails: the no-op cache has no backend.
func (Noop) Expire(context.Context, string, time.Duration) error { return ErrNotConnected }
