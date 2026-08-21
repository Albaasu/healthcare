import { useQuery } from "@tanstack/react-query";
import { getState } from "../repositories/stateRepository";

export const appStateQueryKey = ["appState"] as const;

export function useAppState(enabled = true) {
  return useQuery({ queryKey: appStateQueryKey, queryFn: getState, enabled });
}
