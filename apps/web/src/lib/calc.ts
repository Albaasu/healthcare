import type { AnalyticsType, AppState, MealEntry, Profile } from "./types";

export function dateStr(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d.toISOString().slice(0, 10);
}

export function last7Dates(): string[] {
  const arr: string[] = [];
  for (let i = 6; i >= 0; i--) arr.push(dateStr(i));
  return arr;
}

export function formatDateShort(d: string): string {
  const dt = new Date(`${d}T00:00:00`);
  return `${dt.getMonth() + 1}/${dt.getDate()}`;
}

export function sumByDate(arr: MealEntry[], field: "calories" | "protein" | "fat" | "carbs"): Record<string, number> {
  const map: Record<string, number> = {};
  arr.forEach((e) => {
    map[e.date] = (map[e.date] || 0) + (e[field] || 0);
  });
  return map;
}

export type Targets = { calories: number; protein: number; fat: number; carbs: number };

export function targets(profile: Profile): Targets {
  const bmr = Math.max(800, 10 * profile.weight + 6.25 * profile.height - 5 * profile.age);
  const tdee = bmr * 1.4;
  const protein = profile.weight * 1.6;
  const fat = (tdee * 0.25) / 9;
  const carbs = Math.max(0, (tdee - protein * 4 - fat * 9) / 4);
  return {
    calories: Math.round(tdee),
    protein: Math.round(protein),
    fat: Math.round(fat),
    carbs: Math.round(carbs),
  };
}

const dishLib = {
  protein: ["鶏胸肉のグリルサラダ", "豆腐と卵の炒め物", "鮭の塩焼き定食"],
  fat: ["アボカドとナッツのサラダ", "オリーブオイルのグリル野菜", "青魚の刺身"],
  carbs: ["玄米おにぎり", "根菜の煮物", "バナナとオートミール"],
} as const;

const macroNames: Record<"protein" | "fat" | "carbs", string> = {
  protein: "たんぱく質",
  fat: "脂質",
  carbs: "炭水化物",
};

export function adviceFor(
  t: Targets,
  todaysProtein: number,
  todaysFat: number,
  todaysCarbs: number,
): { adviceText: string; recommendedDishes: string[] } {
  const gaps = {
    protein: Math.max(0, (t.protein - todaysProtein) / t.protein),
    fat: Math.max(0, (t.fat - todaysFat) / t.fat),
    carbs: Math.max(0, (t.carbs - todaysCarbs) / t.carbs),
  };
  const dominant = (Object.keys(gaps) as Array<keyof typeof gaps>).sort((a, b) => gaps[b] - gaps[a])[0];
  if (gaps[dominant] < 0.15) {
    return {
      adviceText: "今日の栄養バランスは目標に近い状態です。この調子を維持しましょう。",
      recommendedDishes: ["野菜たっぷりの定食", "具沢山の味噌汁と焼き魚"],
    };
  }
  const current = dominant === "protein" ? todaysProtein : dominant === "fat" ? todaysFat : todaysCarbs;
  const remaining = Math.round((t[dominant] || 0) - current);
  return {
    adviceText: `${macroNames[dominant]}が目標より約${remaining}g不足しています。明日は${macroNames[dominant]}を意識したメニューがおすすめです。`,
    recommendedDishes: [...dishLib[dominant]],
  };
}

export function streakFor(state: AppState, t: Targets): number {
  const dates = last7Dates();
  const calByDate = sumByDate(state.meals, "calories");
  let streak = 0;
  for (let i = 6; i >= 0; i--) {
    const c = calByDate[dates[i]] || 0;
    if (c >= t.calories * 0.85 && c <= t.calories * 1.1) streak++;
    else break;
  }
  return streak;
}

export type Bar = { x: number; y: number; w: number; h: number };

export function barsFor(vals: number[], maxVal: number): Bar[] {
  const chartW = 320,
    chartH = 140,
    padL = 8,
    padR = 8,
    barGap = 10;
  const barW = (chartW - padL - padR - barGap * 6) / 7;
  return vals.map((v, i) => {
    const h = Math.max(2, (v / maxVal) * (chartH - 20));
    return { x: padL + i * (barW + barGap), y: chartH - h, w: barW, h };
  });
}

export function weightSeriesFor(state: AppState, dates: string[]): (number | null)[] {
  const weightByDate: Record<string, number> = {};
  state.weights.forEach((e) => {
    weightByDate[e.date] = e.value;
  });
  let lastW: number | null = null;
  return dates.map((d) => {
    if (weightByDate[d] != null) lastW = weightByDate[d];
    return lastW;
  });
}

export function weightPointsFor(weightSeries: (number | null)[], goalWeight: number) {
  const chartW = 320,
    chartH = 140,
    padL = 8,
    padR = 8;
  const validW = weightSeries.filter((v): v is number => v != null);
  const minW = Math.min(...validW, goalWeight);
  const maxW = Math.max(...validW, goalWeight);
  const wRange = maxW - minW || 1;
  const raw = weightSeries.map((v, i) => {
    const x = padL + i * ((chartW - padL - padR) / 6);
    const y = v == null ? null : chartH - 10 - ((v - minW) / wRange) * (chartH - 30);
    return { x, y };
  });
  const polyline = raw
    .filter((p): p is { x: number; y: number } => p.y != null)
    .map((p) => `${p.x},${p.y}`)
    .join(" ");
  const dots = raw.filter((p): p is { x: number; y: number } => p.y != null);
  return { polyline, dots };
}

export const unitFor: Record<Exclude<AnalyticsType, "weight">, string> = {
  calories: "kcal",
  protein: "g",
  fat: "g",
  carbs: "g",
};

export function calendarFor(state: AppState, t: Targets) {
  const calByDate = sumByDate(state.meals, "calories");
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthStart = new Date(year, month, 1);
  const startWeekday = monthStart.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayNum = now.getDate();

  const days: { dayLabel: string; isToday: boolean; hasEntry: boolean; met: boolean; blank: boolean }[] = [];
  for (let i = 0; i < startWeekday; i++) {
    days.push({ dayLabel: "", isToday: false, hasEntry: false, met: false, blank: true });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const c = calByDate[ds] || 0;
    const hasEntry = c > 0;
    const met = hasEntry && c >= t.calories * 0.85 && c <= t.calories * 1.1;
    days.push({ dayLabel: String(day), isToday: day === todayNum, hasEntry, met, blank: false });
  }
  const monthLabel = `${year}年${month + 1}月`;
  return { days, monthLabel };
}
