import { request } from "./httpClient";
import type { WeightEntry } from "../lib/types";

export function addWeight(input: { value: number; bodyFat: number | null }) {
  return request<WeightEntry>("/weights", { method: "POST", body: JSON.stringify(input) });
}

export function deleteWeight(id: number) {
  return request<void>(`/weights/${id}`, { method: "DELETE" });
}
