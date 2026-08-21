import { useState } from "react";
import type { LogType, Tab } from "../lib/types";

export function useNavigation() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [initialLogType, setInitialLogType] = useState<LogType>("meal");

  function goLog(logType: LogType) {
    setInitialLogType(logType);
    setActiveTab("log");
  }

  return { activeTab, setActiveTab, initialLogType, goLog };
}
