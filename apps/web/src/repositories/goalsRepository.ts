import { request } from "./httpClient";
import type { Goals } from "../lib/types";

export function updateGoals(input: Goals) {
  return request<Goals>("/goals", { method: "PUT", body: JSON.stringify(input) });
}
