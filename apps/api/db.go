package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func newPool(ctx context.Context) *pgxpool.Pool {
	connString := os.Getenv("DATABASE_URL")
	if connString == "" {
		log.Fatal("DATABASE_URL is not set")
	}

	config, err := pgxpool.ParseConfig(connString)
	if err != nil {
		log.Fatalf("invalid DATABASE_URL: %v", err)
	}
	// Supabase's Supavisor pooler (transaction mode) doesn't support session-level
	// prepared statement caching across pooled connections, so pgx must fall back
	// to the simple query protocol instead of its default extended/prepared mode.
	config.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeSimpleProtocol
	config.MaxConns = 4

	pool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		log.Fatalf("unable to create connection pool: %v", err)
	}
	if err := pool.Ping(ctx); err != nil {
		log.Fatalf("unable to reach database: %v", err)
	}
	return pool
}

// user_id columns reference Supabase Auth's own auth.users table (managed by
// GoTrue) instead of a local users table, since Supabase Auth owns signup/login.
const schema = `
CREATE TABLE IF NOT EXISTS profiles (
	user_id UUID PRIMARY KEY REFERENCES auth.users(id),
	height DOUBLE PRECISION NOT NULL,
	age INTEGER NOT NULL,
	weight DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS goals (
	user_id UUID PRIMARY KEY REFERENCES auth.users(id),
	weight DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS meal_entries (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	user_id UUID NOT NULL REFERENCES auth.users(id),
	date TEXT NOT NULL,
	meal_type TEXT NOT NULL,
	name TEXT NOT NULL,
	calories DOUBLE PRECISION NOT NULL,
	protein DOUBLE PRECISION NOT NULL,
	fat DOUBLE PRECISION NOT NULL,
	carbs DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS weight_entries (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	user_id UUID NOT NULL REFERENCES auth.users(id),
	date TEXT NOT NULL,
	value DOUBLE PRECISION NOT NULL,
	body_fat DOUBLE PRECISION
);
`

func migrate(ctx context.Context, pool *pgxpool.Pool) error {
	if _, err := pool.Exec(ctx, schema); err != nil {
		return fmt.Errorf("migrate: %w", err)
	}
	return nil
}
