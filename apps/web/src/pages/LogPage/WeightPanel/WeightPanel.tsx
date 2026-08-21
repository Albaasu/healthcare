import { formatDateShort } from "../../../lib/calc";
import { EntryRow } from "../../../components/common/EntryRow";
import { useWeightPanel } from "./useWeightPanel";

export function WeightPanel({ onToast }: { onToast: (msg: string) => void }) {
  const { weightInput, setWeightInput, bodyFatInput, setBodyFatInput, submitWeight, recentWeightEntries, onDeleteWeight } =
    useWeightPanel(onToast);

  return (
    <>
      <form onSubmit={submitWeight} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="field">
          <label>体重 (kg)</label>
          <input className="input" type="number" step="0.1" min={0} placeholder="例: 65.4" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
          <div style={{ fontSize: 11, color: "var(--color-neutral-500)", marginTop: 4 }}>
            プロフィールの現在の体重が入力済みです。変化がなければそのまま記録できます。
          </div>
        </div>
        <div className="field">
          <label>体脂肪率 % (任意)</label>
          <input className="input" type="number" step="0.1" min={0} placeholder="例: 18.5" value={bodyFatInput} onChange={(e) => setBodyFatInput(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary btn-block">
          記録する
        </button>
      </form>
      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 13, color: "var(--color-neutral-400)" }}>最近の記録</div>
        {recentWeightEntries.map((item) => (
          <EntryRow
            key={item.id}
            primary={`${item.value.toFixed(1)} kg`}
            secondary={formatDateShort(item.date)}
            onDelete={() => onDeleteWeight(item.id)}
          />
        ))}
      </div>
    </>
  );
}
