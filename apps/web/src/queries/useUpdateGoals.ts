import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateGoals } from "../repositories/goalsRepository";
import { appStateQueryKey } from "./useAppState";

export function useUpdateGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateGoals,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appStateQueryKey }),
  });
}
