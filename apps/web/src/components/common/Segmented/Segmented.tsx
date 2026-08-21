type Option<T extends string> = { key: T; label: string };

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  compact = false,
}: {
  options: Option<T>[];
  value: T;
  onChange: (key: T) => void;
  compact?: boolean;
}) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            style={{
              padding: compact ? "8px 0" : "9px 0",
              flex: 1,
              borderRadius: "var(--radius-md)",
              border: `1px solid ${active ? "var(--color-accent)" : "var(--color-neutral-700)"}`,
              background: active ? "var(--color-accent-900)" : "transparent",
              color: active ? "var(--color-accent-300)" : "var(--color-neutral-300)",
              fontSize: compact ? 12 : 13,
              cursor: "pointer",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
