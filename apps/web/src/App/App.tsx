import { useRef, useState } from "react";
import { AppShell } from "../components/common/AppShell";
import { AuthPage } from "../pages/AuthPage";
import { HomePage } from "../pages/HomePage";
import { LogPage } from "../pages/LogPage";
import { AnalyticsPage } from "../pages/AnalyticsPage";
import { GoalsPage } from "../pages/GoalsPage";
import { useAppState } from "../queries/useAppState";
import { streakFor, targets } from "../lib/calc";
import { useSession } from "./useSession";
import { useNavigation } from "./useNavigation";

export function App() {
  const { user, authChecked } = useSession();
  const { activeTab, setActiveTab, initialLogType, goLog } = useNavigation();
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stateQuery = useAppState(!!user);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }

  if (!authChecked) {
    return <div style={{ color: "var(--color-neutral-400)", padding: 24 }}>読み込み中…</div>;
  }

  if (!user) {
    return (
      <div className="app-shell">
        <AuthPage />
      </div>
    );
  }

  if (stateQuery.isError) {
    return (
      <div style={{ color: "var(--color-text)", padding: 24, maxWidth: 480 }}>
        <p>APIサーバーに接続できませんでした。apps/api が起動しているか確認してください。</p>
        <p style={{ fontSize: 13, color: "var(--color-neutral-400)" }}>
          <code>pnpm --filter api dev</code> でAPIサーバーを起動してから再読み込みしてください。
        </p>
      </div>
    );
  }

  if (!stateQuery.data) {
    return <div style={{ color: "var(--color-neutral-400)", padding: 24 }}>読み込み中…</div>;
  }

  const state = stateQuery.data;

  return (
    <AppShell
      todayDate={new Date().toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "short" })}
      streak={streakFor(state, targets(state.profile))}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      toast={toast}
    >
      {activeTab === "home" && <HomePage onLogMeal={() => goLog("meal")} onLogWeight={() => goLog("weight")} />}
      {activeTab === "log" && <LogPage key={initialLogType} initialLogType={initialLogType} onToast={showToast} />}
      {activeTab === "analytics" && <AnalyticsPage />}
      {activeTab === "goals" && <GoalsPage />}
    </AppShell>
  );
}
