import { useState } from "react";
import type { AnalyticsType } from "../../lib/types";
import { barsFor, last7Dates, sumByDate, targets, unitFor, weightPointsFor, weightSeriesFor } from "../../lib/calc";
import { useAppState } from "../../queries/useAppState";

export function useAnalyticsPage() {
  // AnalyticsPage only renders once App has confirmed appState is loaded.
  const state = useAppState().data!;
  const [type, setType] = useState<AnalyticsType>("calories");

  const dates = last7Dates();
  const today = dates[6];

  const dateMap: Record<string, number> = type !== "weight" ? sumByDate(state.meals, type) : {};

  const targetForType = type !== "weight" ? targets(state.profile)[type] : 0;

  const vals = type !== "weight" ? dates.map((d) => dateMap[d] || 0) : [];
  const maxVal = type !== "weight" ? Math.max(...vals, targetForType || 1, 1) : 1;
  const bars = type !== "weight" ? barsFor(vals, maxVal) : [];

  const weightSeries = weightSeriesFor(state, dates);
  const { polyline, dots } = weightPointsFor(weightSeries, state.goals.weight);

  const dayLabels = dates.map((d) => {
    const dt = new Date(`${d}T00:00:00`);
    const txt = ["日", "月", "火", "水", "木", "金", "土"][dt.getDay()];
    const isToday = d === today;
    return { txt, isToday };
  });

  let summaryAvgLabel = "";
  let summarySecondaryKicker = "";
  let summarySecondaryLabel = "";
  if (type !== "weight") {
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / 7);
    summaryAvgLabel = `${avg.toLocaleString()} ${unitFor[type]}`;
    summarySecondaryKicker = "最高日";
    summarySecondaryLabel = `${Math.max(...vals).toLocaleString()} ${unitFor[type]}`;
  } else {
    const validW = weightSeries.filter((v): v is number => v != null);
    const avg = validW.length ? validW.reduce((a, b) => a + b, 0) / validW.length : 0;
    const delta = validW.length > 1 ? validW[validW.length - 1] - validW[0] : 0;
    summaryAvgLabel = `${avg.toFixed(1)} kg`;
    summarySecondaryKicker = "7日間の変化";
    summarySecondaryLabel = `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} kg`;
  }

  return {
    type,
    setType,
    bars,
    polyline,
    dots,
    dayLabels,
    summaryAvgLabel,
    summarySecondaryKicker,
    summarySecondaryLabel,
  };
}
