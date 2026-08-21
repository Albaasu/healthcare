import { FlameIcon } from "../../components/common/icons";
import { useGoalsPage } from "./useGoalsPage";

const WEEKDAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"];

export function GoalsPage() {
  const {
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
  } = useGoalsPage();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="card elev-sm" style={{ padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="card-kicker">アカウント</div>
          {/* GoalsPage only renders once the user is authenticated. */}
          <div style={{ fontSize: 14, color: "var(--color-text)", marginTop: 4 }}>{user!.email ?? "-"}</div>
        </div>
        <button type="button" className="btn btn-secondary" onClick={logout}>
          ログアウト
        </button>
      </div>

      <div>
        <div style={{ fontSize: 13, color: "var(--color-neutral-400)", marginBottom: 10 }}>プロフィール</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="field">
            <label>身長 (cm)</label>
            <input className="input" type="number" step="0.1" min={0} value={heightInput} onChange={(e) => commitHeight(e.target.value)} />
          </div>
          <div className="field">
            <label>年齢 (歳)</label>
            <input className="input" type="number" min={0} value={ageInput} onChange={(e) => commitAge(e.target.value)} />
          </div>
          <div className="field">
            <label>現在の体重 (kg)</label>
            <input className="input" type="number" step="0.1" min={0} value={weightInput} onChange={(e) => commitWeight(e.target.value)} />
            <div style={{ fontSize: 11, color: "var(--color-neutral-500)", marginTop: 4 }}>
              カロリー目標の計算や体重の記録画面はここを参照します。体重を記録すると自動で更新されます。
            </div>
          </div>
          <div className="field">
            <label>目標体重 (kg)</label>
            <input className="input" type="number" step="0.1" min={0} value={weightGoalInput} onChange={(e) => commitWeightGoal(e.target.value)} />
          </div>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 13, color: "var(--color-neutral-400)", marginBottom: 10 }}>自動計算された目標(1日あたり)</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="card elev-sm" style={{ padding: 12 }}>
            <div className="card-kicker">カロリー</div>
            <div style={{ fontSize: 16, color: "var(--color-text)", marginTop: 4 }}>{t.calories} kcal</div>
          </div>
          <div className="card elev-sm" style={{ padding: 12 }}>
            <div className="card-kicker">たんぱく質</div>
            <div style={{ fontSize: 16, color: "var(--color-text)", marginTop: 4 }}>{t.protein} g</div>
          </div>
          <div className="card elev-sm" style={{ padding: 12 }}>
            <div className="card-kicker">脂質</div>
            <div style={{ fontSize: 16, color: "var(--color-text)", marginTop: 4 }}>{t.fat} g</div>
          </div>
          <div className="card elev-sm" style={{ padding: 12 }}>
            <div className="card-kicker">炭水化物</div>
            <div style={{ fontSize: 16, color: "var(--color-text)", marginTop: 4 }}>{t.carbs} g</div>
          </div>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 13, color: "var(--color-neutral-400)", marginBottom: 10 }}>{monthLabel}の記録</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 6 }}>
          {WEEKDAY_LABELS.map((w) => (
            <div key={w} style={{ textAlign: "center", fontSize: 11, color: "var(--color-neutral-500)" }}>
              {w}
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
          {days.map((c, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                minHeight: 34,
                borderRadius: "var(--radius-md)",
                fontSize: 12,
                color: c.isToday ? "var(--color-accent)" : "var(--color-neutral-300)",
                fontWeight: c.isToday ? 600 : 400,
                border: c.isToday ? "1px solid var(--color-accent)" : "1px solid transparent",
              }}
            >
              <span>{c.dayLabel}</span>
              {!c.blank && (
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: c.met ? "var(--color-accent)" : c.hasEntry ? "var(--color-neutral-500)" : "transparent",
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--color-neutral-500)" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--color-accent)" }} />
            目標達成
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--color-neutral-500)" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--color-neutral-500)" }} />
            記録あり
          </div>
        </div>
      </div>

      <div className="card elev-sm" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
        <FlameIcon size={26} color="var(--color-accent)" />
        <div>
          <div style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text)" }}>{streak}日連続</div>
          <div style={{ fontSize: 12, color: "var(--color-neutral-400)" }}>カロリー目標の範囲内で継続中</div>
        </div>
      </div>
    </div>
  );
}
