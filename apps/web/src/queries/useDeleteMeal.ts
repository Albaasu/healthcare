import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMeal } from "../repositories/mealsRepository";
import { appStateQueryKey } from "./useAppState";

export function useDeleteMeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appStateQueryKey }),
  });
}
