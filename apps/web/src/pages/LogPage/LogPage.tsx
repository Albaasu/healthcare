import { useState } from "react";
import type { LogType } from "../../lib/types";
import { Segmented } from "../../components/common/Segmented";
import { MealPanel } from "./MealPanel";
import { WeightPanel } from "./WeightPanel";

export function LogPage({
  initialLogType,
  onToast,
}: {
  initialLogType: LogType;
  onToast: (msg: string) => void;
}) {
  const [logType, setLogType] = useState<LogType>(initialLogType);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Segmented
        options={[
          { key: "meal" as LogType, label: "食事" },
          { key: "weight" as LogType, label: "体重" },
        ]}
        value={logType}
        onChange={setLogType}
      />

      {logType === "meal" ? <MealPanel onToast={onToast} /> : <WeightPanel onToast={onToast} />}
    </div>
  );
}
