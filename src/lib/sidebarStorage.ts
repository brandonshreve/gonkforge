const STORAGE_KEY = "gonkforge.sidebarCollapsed";

export type SidebarPreference = "expanded" | "collapsed";

export function parseSidebarPreference(value: string | null): SidebarPreference {
  return value === "collapsed" ? "collapsed" : "expanded";
}

export function loadSidebarPreference(): SidebarPreference {
  try {
    return parseSidebarPreference(localStorage.getItem(STORAGE_KEY));
  } catch {
    return "expanded";
  }
}

export function saveSidebarPreference(preference: SidebarPreference): void {
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Storage can be unavailable in private browsing. The toggle still applies for this visit.
  }
}

export function applySidebarPreference(preference: SidebarPreference): void {
  if (typeof document === "undefined") return;
  if (preference === "collapsed") document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
}
