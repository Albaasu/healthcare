import { useMutation } from "@tanstack/react-query";
import { photoEstimate } from "../repositories/mealsRepository";

export function usePhotoEstimate() {
  return useMutation({ mutationFn: photoEstimate });
}
