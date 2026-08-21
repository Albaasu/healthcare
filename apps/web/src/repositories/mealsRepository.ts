import { request } from "./httpClient";
import type { Dish, MealEntry } from "../lib/types";

export function addMeal(input: {
  mealType: string;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}) {
  return request<MealEntry>("/meals", { method: "POST", body: JSON.stringify(input) });
}

export function deleteMeal(id: number) {
  return request<void>(`/meals/${id}`, { method: "DELETE" });
}

export function searchDishes(q: string) {
  return request<Dish[]>(`/dishes?q=${encodeURIComponent(q)}`);
}

export function photoEstimate() {
  return request<Dish>("/meals/photo-estimate", { method: "POST" });
}
