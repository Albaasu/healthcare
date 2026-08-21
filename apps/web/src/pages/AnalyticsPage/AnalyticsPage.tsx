import type { AnalyticsType } from "../../lib/types";
import { useAnalyticsPage } from "./useAnalyticsPage";

const OPTIONS: { value: AnalyticsType; label: string }[] = [
  { value: "calories", label: "カロリー" },
  { value: "protein", label: "たんぱく質" },
  { value: "fat", label: "脂質" },
  { value: "carbs", label: "炭水化物" },
  { value: "weight", label: "体重" },
];

export function AnalyticsPage() {
  const { type, setType, bars, polyline, dots, dayLabels, summaryAvgLabel, summarySecondaryKicker, summarySecondaryLabel } =
    useAnalyticsPage();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="field">
        <label>表示する項目</label>
        <select className="input" value={type} onChange={(e) => setType(e.target.value as AnalyticsType)}>
          {OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="card elev-sm" style={{ padding: "16px 14px" }}>
        <svg viewBox="0 0 320 150" width="100%" style={{ overflow: "visible", aspectRatio: "320 / 150", height: "auto" }}>
          <line x1={0} y1={140} x2={320} y2={140} stroke="var(--color-neutral-800)" strokeWidth={1} />
          {type === "weight" ? (
            <>
              <polyline points={polyline} fill="none" stroke="var(--color-accent)" strokeWidth={2} />
              {dots.map((pt, i) => (
                <circle key={i} cx={pt.x} cy={pt.y} r={3.5} fill="var(--color-accent)" />
              ))}
            </>
          ) : (
            bars.map((bar, i) => <rect key={i} x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx={4} fill="var(--color-accent-500)" />)
          )}
        </svg>
        <div style={{ display: "flex", marginTop: 6 }}>
          {dayLabels.map((lbl, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                textAlign: "center",
                fontSize: 11,
                color: lbl.isToday ? "var(--color-accent)" : "var(--color-neutral-500)",
                fontWeight: lbl.isToday ? 500 : 400,
              }}
            >
              {lbl.txt}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="card elev-sm" style={{ padding: 14 }}>
          <div className="card-kicker">週平均</div>
          <div style={{ fontSize: 20, fontWeight: 500, color: "var(--color-text)", marginTop: 4 }}>{summaryAvgLabel}</div>
        </div>
        <div className="card elev-sm" style={{ padding: 14 }}>
          <div className="card-kicker">{summarySecondaryKicker}</div>
          <div style={{ fontSize: 20, fontWeight: 500, color: "var(--color-text)", marginTop: 4 }}>{summarySecondaryLabel}</div>
        </div>
      </div>
    </div>
  );
}
