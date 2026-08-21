package main

import (
	"context"
	"math/rand"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Store struct {
	pool *pgxpool.Pool
}
//仮
var dishDB = []Dish{
	{"鶏の唐揚げ定食", 750, 35, 30, 80},
	{"焼き鮭定食", 600, 32, 18, 70},
	{"豚汁", 180, 10, 8, 15},
	{"牛丼", 700, 25, 20, 95},
	{"カレーライス", 800, 18, 25, 110},
	{"サラダチキン", 120, 25, 2, 1},
	{"豆腐サラダ", 150, 12, 8, 8},
	{"味噌汁", 60, 4, 2, 6},
	{"ラーメン", 550, 20, 20, 65},
	{"おにぎり(鮭)", 180, 4, 2, 38},
	{"卵焼き", 150, 10, 11, 2},
	{"焼き魚定食", 580, 34, 16, 60},
}

func dateStr(offset int) string {
	return time.Now().AddDate(0, 0, -offset).Format("2006-01-02")
}

func NewStore(pool *pgxpool.Pool) *Store {
	return &Store{pool: pool}
}

// EnsureUser makes sure a profile row exists for this Supabase-authenticated
// user, seeding sensible defaults and a week of demo data the first time it's
// called for a given userID. This replaces a signup hook: Supabase Auth
// creates the user, not us, so there's no Go-side signup step to hang this on.
func (s *Store) EnsureUser(ctx context.Context, userID string) error {
	var exists bool
	if err := s.pool.QueryRow(ctx,
		`SELECT EXISTS (SELECT 1 FROM profiles WHERE user_id = $1)`, userID,
	).Scan(&exists); err != nil {
		return err
	}
	if exists {
		return nil
	}
	return s.seedNewUser(ctx, userID)
}

// seedNewUser sets up a freshly-seen user's profile/goals defaults and
// backfills a week of demo meal/weight entries, so the app doesn't open to an
// empty dashboard (mirrors the original in-memory mock's seed data).
func (s *Store) seedNewUser(ctx context.Context, userID string) error {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(ctx,
		`INSERT INTO profiles (user_id, height, age, weight) VALUES ($1, $2, $3, $4)`,
		userID, 165.0, 30, 65.7,
	); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx,
		`INSERT INTO goals (user_id, weight) VALUES ($1, $2)`,
		userID, 65.0,
	); err != nil {
		return err
	}

	calBase := []float64{2100, 1950, 2300, 1880, 2050, 2400, 1900}
	proteinBase := []float64{78, 65, 90, 60, 72, 95, 68}
	fatBase := []float64{62, 55, 70, 50, 58, 75, 52}
	carbBase := []float64{260, 240, 280, 230, 250, 300, 235}
	wtBase := []float64{66.4, 66.3, 66.1, 66.2, 66.0, 65.8, 65.7}

	for i := 6; i >= 0; i-- {
		idx := 6 - i
		d := dateStr(i)
		if _, err := tx.Exec(ctx,
			`INSERT INTO meal_entries (user_id, date, meal_type, name, calories, protein, fat, carbs)
			 VALUES ($1, $2, '合計', '', $3, $4, $5, $6)`,
			userID, d, calBase[idx], proteinBase[idx], fatBase[idx], carbBase[idx],
		); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx,
			`INSERT INTO weight_entries (user_id, date, value, body_fat) VALUES ($1, $2, $3, NULL)`,
			userID, d, wtBase[idx],
		); err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}

func (s *Store) Snapshot(ctx context.Context, userID string) (State, error) {
	var state State

	if err := s.EnsureUser(ctx, userID); err != nil {
		return state, err
	}

	mealRows, err := s.pool.Query(ctx,
		`SELECT id, date, meal_type, name, calories, protein, fat, carbs
		 FROM meal_entries WHERE user_id = $1 ORDER BY id`, userID)
	if err != nil {
		return state, err
	}
	state.Meals, err = pgx.CollectRows(mealRows, pgx.RowToStructByPos[MealEntry])
	if err != nil {
		return state, err
	}

	weightRows, err := s.pool.Query(ctx,
		`SELECT id, date, value, body_fat FROM weight_entries WHERE user_id = $1 ORDER BY id`, userID)
	if err != nil {
		return state, err
	}
	state.Weights, err = pgx.CollectRows(weightRows, pgx.RowToStructByPos[WeightEntry])
	if err != nil {
		return state, err
	}

	err = s.pool.QueryRow(ctx,
		`SELECT height, age, weight FROM profiles WHERE user_id = $1`, userID,
	).Scan(&state.Profile.Height, &state.Profile.Age, &state.Profile.Weight)
	if err != nil {
		return state, err
	}

	err = s.pool.QueryRow(ctx,
		`SELECT weight FROM goals WHERE user_id = $1`, userID,
	).Scan(&state.Goals.Weight)
	if err != nil {
		return state, err
	}

	return state, nil
}

func (s *Store) AddMeal(ctx context.Context, userID string, m MealEntry) (MealEntry, error) {
	m.Date = dateStr(0)
	err := s.pool.QueryRow(ctx,
		`INSERT INTO meal_entries (user_id, date, meal_type, name, calories, protein, fat, carbs)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
		userID, m.Date, m.MealType, m.Name, m.Calories, m.Protein, m.Fat, m.Carbs,
	).Scan(&m.ID)
	return m, err
}

func (s *Store) DeleteMeal(ctx context.Context, userID string, id int) (bool, error) {
	tag, err := s.pool.Exec(ctx,
		`DELETE FROM meal_entries WHERE id = $1 AND user_id = $2`, id, userID)
	if err != nil {
		return false, err
	}
	return tag.RowsAffected() > 0, nil
}

func (s *Store) AddWeight(ctx context.Context, userID string, w WeightEntry) (WeightEntry, error) {
	w.Date = dateStr(0)
	err := s.pool.QueryRow(ctx,
		`INSERT INTO weight_entries (user_id, date, value, body_fat)
		 VALUES ($1, $2, $3, $4) RETURNING id`,
		userID, w.Date, w.Value, w.BodyFat,
	).Scan(&w.ID)
	return w, err
}

func (s *Store) DeleteWeight(ctx context.Context, userID string, id int) (bool, error) {
	tag, err := s.pool.Exec(ctx,
		`DELETE FROM weight_entries WHERE id = $1 AND user_id = $2`, id, userID)
	if err != nil {
		return false, err
	}
	return tag.RowsAffected() > 0, nil
}

func (s *Store) UpdateProfile(ctx context.Context, userID string, p Profile) (Profile, error) {
	_, err := s.pool.Exec(ctx,
		`INSERT INTO profiles (user_id, height, age, weight) VALUES ($1, $2, $3, $4)
		 ON CONFLICT (user_id) DO UPDATE SET height = $2, age = $3, weight = $4`,
		userID, p.Height, p.Age, p.Weight,
	)
	return p, err
}

func (s *Store) UpdateGoals(ctx context.Context, userID string, g Goals) (Goals, error) {
	_, err := s.pool.Exec(ctx,
		`INSERT INTO goals (user_id, weight) VALUES ($1, $2)
		 ON CONFLICT (user_id) DO UPDATE SET weight = $2`,
		userID, g.Weight,
	)
	return g, err
}

// EstimateFromPhoto is a mock stand-in for a real vision-model call: it
// returns a plausible dish estimate with some random jitter so the UI has
// something to react to, without calling out to any external API.
func EstimateFromPhoto() Dish {
	base := dishDB[rand.Intn(len(dishDB))]
	jitter := func(v float64, pct float64) float64 {
		delta := v * pct * (rand.Float64()*2 - 1)
		return v + delta
	}
	return Dish{
		Name:     base.Name,
		Calories: float64(int(jitter(base.Calories, 0.1))),
		Protein:  float64(int(jitter(base.Protein, 0.1))),
		Fat:      float64(int(jitter(base.Fat, 0.1))),
		Carbs:    float64(int(jitter(base.Carbs, 0.1))),
	}
}
