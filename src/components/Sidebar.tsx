import { useEffect, useState } from "react";
import { ALL_NAV_ITEMS, NAV_GROUPS } from "../data/nav";
import type { TabId } from "../data/types";
import type { ProgressController } from "../hooks/useProgress";
import type { ThemeName } from "../hooks/useTheme";
import { GonkLogo } from "./GonkLogo";
import { CloseIcon, MenuIcon, MoonIcon, NavGlyph, SunIcon } from "./Icons";
import { ProgressCode } from "./ProgressCode";

export function Sidebar({
  tab,
  onTab,
  theme,
  onTheme,
  progress,
  open,
  onOpenChange,
}: {
  tab: TabId;
  onTab: (id: TabId) => void;
  theme: ThemeName;
  onTheme: (theme: ThemeName) => void;
  progress: ProgressController;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [codeOpen, setCodeOpen] = useState(false);
  const current = ALL_NAV_ITEMS.find((item) => item.id === tab);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const selectTab = (id: TabId) => {
    onTab(id);
    onOpenChange(false);
  };

  return (
    <>
      <header className="mobile-bar">
        <button type="button" className="icon-button" aria-label="Open navigation" aria-expanded={open} onClick={() => onOpenChange(true)}>
          <MenuIcon />
        </button>
        <div className="mobile-brand">
          <span className="brand-mark">
            <GonkLogo />
          </span>
          <div>
            <strong>GonkForge</strong>
            <span>{current?.label ?? "Wiki"}</span>
          </div>
        </div>
      </header>

      {open ? <button type="button" className="drawer-overlay" aria-label="Close navigation" onClick={() => onOpenChange(false)} /> : null}

      <aside className={open ? "sidebar is-open" : "sidebar"} aria-label="GonkForge">
        <div className="sidebar-brand">
          <span className="brand-mark">
            <GonkLogo />
          </span>
          <div>
            <strong>GonkForge</strong>
            <span>Droid Tycoon</span>
          </div>
          <button type="button" className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => onOpenChange(false)}>
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Wiki sections">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="nav-group">
              <p className="nav-label">{group.label}</p>
              {group.items.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={active ? "nav-item is-on" : "nav-item"}
                    aria-current={active ? "page" : undefined}
                    onClick={() => selectTab(item.id)}
                  >
                    <NavGlyph name={item.icon} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="theme-switch" role="group" aria-label="Theme">
            <button type="button" className={theme === "light" ? "is-on" : ""} aria-pressed={theme === "light"} onClick={() => onTheme("light")}>
              <SunIcon />
              Light
            </button>
            <button type="button" className={theme === "dark" ? "is-on" : ""} aria-pressed={theme === "dark"} onClick={() => onTheme("dark")}>
              <MoonIcon />
              Dark
            </button>
          </div>
          <button type="button" className="sidebar-code-toggle" aria-expanded={codeOpen} onClick={() => setCodeOpen((value) => !value)}>
            {codeOpen ? "Hide progress code" : "Save / Load DT1| code"}
          </button>
          {codeOpen ? <ProgressCode progress={progress} compact /> : null}
        </div>
      </aside>
    </>
  );
}
