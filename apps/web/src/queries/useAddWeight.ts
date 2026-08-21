import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addWeight } from "../repositories/weightsRepository";
import { updateProfile } from "../repositories/profileRepository";
import { appStateQueryKey } from "./useAppState";
import type { AppState } from "../lib/types";

export function useAddWeight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addWeight,
    onSuccess: async (_result, variables) => {
      // Keep the profile's "current weight" in sync with the latest logged
      // entry, so calorie/macro targets always reflect it without the user
      // having to edit both places (see GoalsPage's "current weight" field).
      const state = queryClient.getQueryData<AppState>(appStateQueryKey);
      if (state) {
        await updateProfile({ ...state.profile, weight: variables.value });
      }
      await queryClient.invalidateQueries({ queryKey: appStateQueryKey });
    },
  });
}
