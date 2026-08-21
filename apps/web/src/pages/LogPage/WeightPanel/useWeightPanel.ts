import { useState } from "react";
import { useAppState } from "../../../queries/useAppState";
import { useAddWeight } from "../../../queries/useAddWeight";
import { useDeleteWeight } from "../../../queries/useDeleteWeight";

export function useWeightPanel(onToast: (msg: string) => void) {
  // LogPage only renders once App has confirmed appState is loaded.
  const state = useAppState().data!;
  const addWeightMutation = useAddWeight();
  const deleteWeightMutation = useDeleteWeight();

  const [weightInput, setWeightInput] = useState(String(state.profile.weight));
  const [bodyFatInput, setBodyFatInput] = useState("");

  function submitWeight(e: React.FormEvent) {
    e.preventDefault();
    const v = parseFloat(weightInput);
    if (!v || v <= 0) return;
    const bf = bodyFatInput ? parseFloat(bodyFatInput) : null;
    addWeightMutation.mutate(
      { value: v, bodyFat: bf },
      {
        onSuccess: () => {
          setBodyFatInput("");
          onToast("体重を記録しました");
        },
      },
    );
  }

  const recentWeightEntries = state.weights.slice(-6).reverse();

  return {
    weightInput,
    setWeightInput,
    bodyFatInput,
    setBodyFatInput,
    submitWeight,
    recentWeightEntries,
    onDeleteWeight: (id: number) => deleteWeightMutation.mutate(id),
  };
}
