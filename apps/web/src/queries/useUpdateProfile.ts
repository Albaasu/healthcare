import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "../repositories/profileRepository";
import { appStateQueryKey } from "./useAppState";

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appStateQueryKey }),
  });
}
