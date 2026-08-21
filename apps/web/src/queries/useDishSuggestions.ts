import { useQuery } from "@tanstack/react-query";
import { searchDishes } from "../repositories/mealsRepository";

export function useDishSuggestions(query: string, enabled: boolean) {
  const trimmed = query.trim();
  const result = useQuery({
    queryKey: ["dishSuggestions", trimmed],
    queryFn: () => searchDishes(trimmed),
    enabled: enabled && trimmed.length > 0,
  });
  return result.data ?? [];
}
