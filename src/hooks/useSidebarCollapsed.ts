import { useEffect, useState } from "react";
import {
  applySidebarPreference,
  loadSidebarPreference,
  saveSidebarPreference,
  type SidebarPreference,
} from "../lib/sidebarStorage";

export function useSidebarCollapsed(): {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
} {
  const [preference, setPreference] = useState<SidebarPreference>(loadSidebarPreference);

  useEffect(() => {
    applySidebarPreference(preference);
  }, [preference]);

  const setCollapsed = (collapsed: boolean) => {
    const next: SidebarPreference = collapsed ? "collapsed" : "expanded";
    setPreference(next);
    saveSidebarPreference(next);
    applySidebarPreference(next);
  };

  const toggleCollapsed = () => {
    setCollapsed(preference !== "collapsed");
  };

  return { collapsed: preference === "collapsed", setCollapsed, toggleCollapsed };
}
