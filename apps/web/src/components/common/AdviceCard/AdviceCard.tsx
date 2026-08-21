import { StarIcon } from "../icons";

export function AdviceCard({
  title,
  adviceText,
  recommendedDishes,
}: {
  title: string;
  adviceText: string;
  recommendedDishes: string[];
}) {
  return (
    <div className="card elev-sm" style={{ padding: 16, border: "1px solid var(--color-accent-800)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
        <StarIcon />
        <span style={{ fontSize: 13, color: "var(--color-accent-300)" }}>{title}</span>
      </div>
      <div style={{ fontSize: 14, color: "var(--color-text)", lineHeight: 1.6 }}>{adviceText}</div>
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
        {recommendedDishes.map((dish) => (
          <div key={dish} style={{ fontSize: 13, color: "var(--color-neutral-300)", display: "flex", gap: 6 }}>
            <span style={{ color: "var(--color-accent)" }}>・</span>
            {dish}
          </div>
        ))}
      </div>
    </div>
  );
}
