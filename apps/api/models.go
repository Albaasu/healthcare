package main

type MealEntry struct {
	ID       int     `json:"id"`
	Date     string  `json:"date"`
	MealType string  `json:"mealType"`
	Name     string  `json:"name"`
	Calories float64 `json:"calories"`
	Protein  float64 `json:"protein"`
	Fat      float64 `json:"fat"`
	Carbs    float64 `json:"carbs"`
}

type WeightEntry struct {
	ID      int      `json:"id"`
	Date    string   `json:"date"`
	Value   float64  `json:"value"`
	BodyFat *float64 `json:"bodyFat"`
}

type Profile struct {
	Height float64 `json:"height"`
	Age    int     `json:"age"`
	Weight float64 `json:"weight"`
}

type Goals struct {
	Weight float64 `json:"weight"`
}

type Dish struct {
	Name     string  `json:"name"`
	Calories float64 `json:"calories"`
	Protein  float64 `json:"protein"`
	Fat      float64 `json:"fat"`
	Carbs    float64 `json:"carbs"`
}

type State struct {
	Meals   []MealEntry   `json:"meals"`
	Weights []WeightEntry `json:"weights"`
	Profile Profile       `json:"profile"`
	Goals   Goals         `json:"goals"`
}
