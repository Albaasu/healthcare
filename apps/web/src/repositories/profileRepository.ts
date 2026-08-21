import { request } from "./httpClient";
import type { Profile } from "../lib/types";

export function updateProfile(input: Profile) {
  return request<Profile>("/profile", { method: "PUT", body: JSON.stringify(input) });
}
