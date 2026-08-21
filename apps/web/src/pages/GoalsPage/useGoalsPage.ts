import { useState } from "react";
import { calendarFor, streakFor, targets } from "../../lib/calc";
import { useAppState } from "../../queries/useAppState";
import { useUpdateProfile } from "../../queries/useUpdateProfile";
import { useUpdateGoals } from "../../queries/useUpdateGoals";
import { useSession } from "../../App/useSession";

export function useGoalsPage() {
  // GoalsPage only renders once App has confirmed appState is loaded.
  const state = useAppState().data!;
  const updateProfileMutation = useUpdateProfile();
  const updateGoalsMutation = useUpdateGoals();
  const { user, logout } = useSession();

  const [heightInput, setHeightInput] = useState(String(state.profile.height));
  const [ageInput, setAgeInput] = useState(String(state.profile.age));
  const [weightInput, setWeightInput] = useState(String(state.profile.weight));
  const [weightGoalInput, setWeightGoalInput] = useState(String(state.goals.weight));

  const t = targets(state.profile);
  const streak = streakFor(state, t);
  const { days, monthLabel } = calendarFor(state, t);

  function commitHeight(v: string) {
    setHeightInput(v);
    const n = parseFloat(v);
    if (!isNaN(n) && n > 0) updateProfileMutation.mutate({ ...state.profile, height: n });
  }
  function commitAge(v: string) {
    setAgeInput(v);
    const n = parseInt(v, 10);
    if (!isNaN(n) && n > 0) updateProfileMutation.mutate({ ...state.profile, age: n });
  }
  function commitWeight(v: string) {
    setWeightInput(v);
    const n = parseFloat(v);
    if (!isNaN(n) && n > 0) updateProfileMutation.mutate({ ...state.profile, weight: n });
  }
  function commitWeightGoal(v: string) {
    setWeightGoalInput(v);
    const n = parseFloat(v);
    if (!isNaN(n) && n > 0) updateGoalsMutation.mutate({ weight: n });
  }

  return {
    user,
    logout,
    t,
    streak,
    days,
    monthLabel,
    heightInput,
    commitHeight,
    ageInput,
    commitAge,
    weightInput,
    commitWeight,
    weightGoalInput,
    commitWeightGoal,
  };
}
