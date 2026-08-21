import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteWeight } from "../repositories/weightsRepository";
import { appStateQueryKey } from "./useAppState";

export function useDeleteWeight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteWeight,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appStateQueryKey }),
  });
}
