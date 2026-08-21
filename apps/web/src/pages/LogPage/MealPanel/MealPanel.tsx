import { formatDateShort } from "../../../lib/calc";
import type { MealType } from "../../../lib/types";
import { Segmented } from "../../../components/common/Segmented";
import { AdviceCard } from "../../../components/common/AdviceCard";
import { EntryRow } from "../../../components/common/EntryRow";
import { useMealPanel } from "./useMealPanel";

const MEAL_TYPES: { key: MealType; label: string }[] = [
  { key: "朝食", label: "朝食" },
  { key: "昼食", label: "昼食" },
  { key: "夕食", label: "夕食" },
  { key: "間食", label: "間食" },
];

export function MealPanel({ onToast }: { onToast: (msg: string) => void }) {
  const {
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
    photoLoading,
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
    onDeleteMeal,
  } = useMealPanel(onToast);

  return (
    <>
      <form onSubmit={submitMeal} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Segmented options={MEAL_TYPES} value={mealType} onChange={setMealType} compact />

        <div className="field" style={{ position: "relative" }}>
          <label>メニュー</label>
          <input
            className="input"
            type="text"
            placeholder="例: 鶏の唐揚げ定食"
            value={mealName}
            onChange={(e) => onMealNameChange(e.target.value)}
          />
          {suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                zIndex: 5,
                background: "var(--color-neutral-800)",
                border: "1px solid var(--color-neutral-700)",
                borderRadius: "var(--radius-md)",
                marginTop: 4,
                overflow: "hidden",
                boxShadow: "var(--shadow-md)",
              }}
            >
              {suggestions.map((d) => (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => pickDish(d)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 12px",
                    background: "none",
                    border: "none",
                    color: "var(--color-text)",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  {d.name} <span style={{ color: "var(--color-neutral-500)", fontSize: 11 }}>· {d.calories}kcal</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="field">
          <label>または写真から計算</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: "100%",
              height: 140,
              borderRadius: 10,
              border: "1px dashed var(--color-neutral-700)",
              background: photoPreview ? `center/cover no-repeat url(${photoPreview})` : "var(--color-surface)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "var(--color-neutral-500)",
              fontSize: 13,
            }}
          >
            {!photoPreview && "食事の写真をドロップ"}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onPickPhoto(file);
            }}
            style={{ display: "none" }}
          />
          <button type="button" className="btn btn-secondary btn-block" onClick={calcFromPhoto} disabled={photoLoading}>
            {photoLoading ? "計算中…" : "写真から自動計算"}
          </button>
          {photoError && <div style={{ fontSize: 12, color: "var(--color-accent-300)", marginTop: 6 }}>{photoError}</div>}
        </div>

        <div style={{ fontSize: 12, color: "var(--color-neutral-500)" }}>
          メニュー選択か写真計算で下の数値が自動入力されます。必要なら手動で調整できます。
        </div>
        <div className="field">
          <label>カロリー (kcal)</label>
          <input
            className="input"
            type="number"
            min={0}
            placeholder="例: 650"
            value={caloriesInput}
            onChange={(e) => setCaloriesInput(e.target.value)}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <div className="field">
            <label>たんぱく質(g)</label>
            <input className="input" type="number" min={0} placeholder="0" value={proteinInput} onChange={(e) => setProteinInput(e.target.value)} />
          </div>
          <div className="field">
            <label>脂質(g)</label>
            <input className="input" type="number" min={0} placeholder="0" value={fatInput} onChange={(e) => setFatInput(e.target.value)} />
          </div>
          <div className="field">
            <label>炭水化物(g)</label>
            <input className="input" type="number" min={0} placeholder="0" value={carbsInput} onChange={(e) => setCarbsInput(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary btn-block">
          記録する
        </button>
      </form>

      <div style={{ marginTop: 16 }}>
        <AdviceCard title="今日の状況 / 明日のおすすめ" adviceText={adviceText} recommendedDishes={recommendedDishes} />
      </div>

      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 13, color: "var(--color-neutral-400)" }}>最近の記録</div>
        {recentMealEntries.map((item) => (
          <EntryRow
            key={item.id}
            tag={item.mealType}
            primary={`${item.calories.toLocaleString()} kcal`}
            secondary={`${item.name} · P${Math.round(item.protein)}g / F${Math.round(item.fat)}g / C${Math.round(item.carbs)}g · ${formatDateShort(item.date)}`}
            onDelete={() => onDeleteMeal(item.id)}
          />
        ))}
      </div>
    </>
  );
}
