import { useRef, useState } from "react";
import type { Dish, MealType } from "../../../lib/types";
import { adviceFor, sumByDate, targets } from "../../../lib/calc";
import { useAppState } from "../../../queries/useAppState";
import { useAddMeal } from "../../../queries/useAddMeal";
import { useDeleteMeal } from "../../../queries/useDeleteMeal";
import { useDishSuggestions } from "../../../queries/useDishSuggestions";
import { usePhotoEstimate } from "../../../queries/usePhotoEstimate";

export function useMealPanel(onToast: (msg: string) => void) {
  // LogPage only renders once App has confirmed appState is loaded.
  const state = useAppState().data!;
  const addMealMutation = useAddMeal();
  const deleteMealMutation = useDeleteMeal();
  const photoEstimateMutation = usePhotoEstimate();

  const [mealType, setMealType] = useState<MealType>("朝食");
  const [mealName, setMealName] = useState("");
  const [suppressSuggestions, setSuppressSuggestions] = useState(false);
  const [caloriesInput, setCaloriesInput] = useState("");
  const [proteinInput, setProteinInput] = useState("");
  const [fatInput, setFatInput] = useState("");
  const [carbsInput, setCarbsInput] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const suggestions = useDishSuggestions(mealName, !suppressSuggestions);

  function onMealNameChange(value: string) {
    setMealName(value);
    setSuppressSuggestions(false);
  }

  function pickDish(d: Dish) {
    setMealName(d.name);
    setCaloriesInput(String(d.calories));
    setProteinInput(String(d.protein));
    setFatInput(String(d.fat));
    setCarbsInput(String(d.carbs));
    setSuppressSuggestions(true);
  }

  function onPickPhoto(file: File) {
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoError("");
  }

  function calcFromPhoto() {
    if (!photoFile) {
      setPhotoError("先に写真を追加してください");
      return;
    }
    setPhotoError("");
    photoEstimateMutation.mutate(undefined, {
      onSuccess: (d) => {
        setMealName(d.name);
        setCaloriesInput(String(d.calories));
        setProteinInput(String(d.protein));
        setFatInput(String(d.fat));
        setCarbsInput(String(d.carbs));
        setSuppressSuggestions(true);
        onToast("写真から栄養価を推定しました");
      },
      onError: () => setPhotoError("計算に失敗しました。もう一度お試しください。"),
    });
  }

  function submitMeal(e: React.FormEvent) {
    e.preventDefault();
    const v = parseInt(caloriesInput, 10);
    if (!v || v <= 0) return;
    addMealMutation.mutate(
      {
        mealType,
        name: mealName,
        calories: v,
        protein: parseFloat(proteinInput) || 0,
        fat: parseFloat(fatInput) || 0,
        carbs: parseFloat(carbsInput) || 0,
      },
      {
        onSuccess: () => {
          setCaloriesInput("");
          setProteinInput("");
          setFatInput("");
          setCarbsInput("");
          setMealName("");
          setPhotoFile(null);
          setPhotoPreview(null);
          onToast("食事を記録しました");
        },
      },
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const proteinByDate = sumByDate(state.meals, "protein");
  const fatByDate = sumByDate(state.meals, "fat");
  const carbsByDate = sumByDate(state.meals, "carbs");
  const t = targets(state.profile);
  const { adviceText, recommendedDishes } = adviceFor(
    t,
    proteinByDate[today] || 0,
    fatByDate[today] || 0,
    carbsByDate[today] || 0,
  );

  const recentMealEntries = state.meals.slice(-6).reverse();

  return {
    mealType,
    setMealType,
    mealName,
    onMealNameChange,
    suggestions,
    pickDish,
    fileInputRef,
    photoPreview,
    onPickPhoto,
    calcFromPhoto,
    photoLoading: photoEstimateMutation.isPending,
    photoError,
    caloriesInput,
    setCaloriesInput,
    proteinInput,
    setProteinInput,
    fatInput,
    setFatInput,
    carbsInput,
    setCarbsInput,
    submitMeal,
    adviceText,
    recommendedDishes,
    recentMealEntries,
    onDeleteMeal: (id: number) => deleteMealMutation.mutate(id),
  };
}
