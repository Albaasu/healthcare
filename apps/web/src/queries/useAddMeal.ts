import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addMeal } from "../repositories/mealsRepository";
import { appStateQueryKey } from "./useAppState";

export function useAddMeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addMeal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appStateQueryKey }),
  });
}
