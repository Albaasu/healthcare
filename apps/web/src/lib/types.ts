export type MealEntry = {
  id: number;
  date: string;
  mealType: string;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
};

export type WeightEntry = {
  id: number;
  date: string;
  value: number;
  bodyFat: number | null;
};

export type Profile = {
  height: number;
  age: number;
  weight: number;
};

export type Goals = {
  weight: number;
};

export type Dish = {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
};

export type AppState = {
  meals: MealEntry[];
  weights: WeightEntry[];
  profile: Profile;
  goals: Goals;
};

export type Tab = "home" | "log" | "analytics" | "goals";
export type LogType = "meal" | "weight";
export type MealType = "朝食" | "昼食" | "夕食" | "間食";
export type AnalyticsType = "calories" | "protein" | "fat" | "carbs" | "weight";
