import { AdviceCard } from "../../components/common/AdviceCard";
import { useHomePage } from "./useHomePage";

function MacroCard({ label, value, goal, pct }: { label: string; value: string; goal: string; pct: number }) {
  return (
    <div className="card elev-sm" style={{ padding: 14 }}>
      <div className="card-kicker">{label}</div>
      <div style={{ fontSize: 20, fontWeight: 500, color: "var(--color-text)", marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--color-neutral-400)", marginTop: 2 }}>目標 {goal}</div>
      <div style={{ height: 6, background: "var(--color-neutral-800)", borderRadius: 999, marginTop: 10, overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 999, background: "var(--color-accent)", width: `${Math.min(100, Math.round(pct))}%` }} />
      </div>
    </div>
  );
}

export function HomePage({
  onLogMeal,
  onLogWeight,
}: {
  onLogMeal: () => void;
  onLogWeight: () => void;
}) {
  const { t, todaysCal, todaysProtein, todaysFat, todaysCarbs, latestWeightEntry, goalsWeight, adviceText, recommendedDishes } =
    useHomePage();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="home-macro-grid">
        <MacroCard label="カロリー" value={`${todaysCal.toLocaleString()} kcal`} goal={`${t.calories.toLocaleString()} kcal`} pct={(todaysCal / t.calories) * 100} />
        <MacroCard label="たんぱく質" value={`${Math.round(todaysProtein)} g`} goal={`${t.protein} g`} pct={(todaysProtein / t.protein) * 100} />
        <MacroCard label="脂質" value={`${Math.round(todaysFat)} g`} goal={`${t.fat} g`} pct={(todaysFat / t.fat) * 100} />
        <MacroCard label="炭水化物" value={`${Math.round(todaysCarbs)} g`} goal={`${t.carbs} g`} pct={(todaysCarbs / t.carbs) * 100} />
      </div>

      <div className="home-secondary-grid">
        <div className="card elev-sm" style={{ padding: 14 }}>
          <div className="card-kicker">体重</div>
          <div style={{ fontSize: 20, fontWeight: 500, color: "var(--color-text)", marginTop: 4 }}>
            {latestWeightEntry ? `${latestWeightEntry.value.toFixed(1)} kg` : "--"}
          </div>
          <div style={{ fontSize: 12, color: "var(--color-neutral-400)", marginTop: 2 }}>目標 {goalsWeight} kg</div>
        </div>

        <AdviceCard title="今日のアドバイス" adviceText={adviceText} recommendedDishes={recommendedDishes} />
      </div>

      <div>
        <div style={{ fontSize: 13, color: "var(--color-neutral-400)", marginBottom: 8 }}>記録する</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onLogMeal}>
            食事
          </button>
          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onLogWeight}>
            体重
          </button>
        </div>
      </div>
    </div>
  );
}
