import { useAppState } from "../../queries/useAppState";
import { adviceFor, last7Dates, sumByDate, targets } from "../../lib/calc";

export function useHomePage() {
  // HomePage only ever renders once App has confirmed appState is loaded.
  const state = useAppState().data!;

  const dates = last7Dates();
  const today = dates[6];
  const latestWeightEntry = state.weights.length ? state.weights[state.weights.length - 1] : null;
  const t = targets(state.profile);

  const calByDate = sumByDate(state.meals, "calories");
  const proteinByDate = sumByDate(state.meals, "protein");
  const fatByDate = sumByDate(state.meals, "fat");
  const carbsByDate = sumByDate(state.meals, "carbs");

  const todaysCal = calByDate[today] || 0;
  const todaysProtein = proteinByDate[today] || 0;
  const todaysFat = fatByDate[today] || 0;
  const todaysCarbs = carbsByDate[today] || 0;

  const { adviceText, recommendedDishes } = adviceFor(t, todaysProtein, todaysFat, todaysCarbs);

  return {
    t,
    todaysCal,
    todaysProtein,
    todaysFat,
    todaysCarbs,
    latestWeightEntry,
    goalsWeight: state.goals.weight,
    adviceText,
    recommendedDishes,
  };
}
