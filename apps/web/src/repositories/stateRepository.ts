import { request } from "./httpClient";
import type { AppState } from "../lib/types";

export function getState() {
  return request<AppState>("/state");
}
