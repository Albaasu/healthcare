import { CloseIcon } from "../icons";

export function EntryRow({
  tag,
  primary,
  secondary,
  onDelete,
}: {
  tag?: string;
  primary: string;
  secondary: string;
  onDelete: () => void;
}) {
  return (
    <div className="card" style={{ padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {tag && <span className="tag tag-neutral">{tag}</span>}
          <span style={{ fontSize: 14, color: "var(--color-text)" }}>{primary}</span>
        </div>
        <div style={{ fontSize: 11, color: "var(--color-neutral-500)", marginTop: 3 }}>{secondary}</div>
      </div>
      <button className="btn-icon" style={{ width: 28, height: 28 }} onClick={onDelete}>
        <CloseIcon size={14} />
      </button>
    </div>
  );
}
