import { useState } from "react";
import { FusionTab } from "./components/FusionTab";
import { GuideView } from "./components/GuideView";
import { PlannerTab } from "./components/PlannerTab";
import { TrackerTab } from "./components/TrackerTab";
import { GUIDES, type GuideTab } from "./data/strategy";
import type { TabId } from "./data/types";
import { useProgress } from "./hooks/useProgress";
import { useTheme } from "./hooks/useTheme";

const TABS: { id: TabId; label: string }[] = [
  { id: "fusion", label: "Fusion Recipes (28)" },
  { id: "tracker", label: "Dex Tracker" },
  { id: "planner", label: "Scourge Craft Planner" },
  { id: "credits", label: "Credit Farming" },
  { id: "chips", label: "Upgrade Chips" },
  { id: "nova", label: "Nova Crystals" },
  { id: "scourge", label: "Scourge & Fusions" },
  { id: "traits", label: "Traits & Companions" },
  { id: "rebirth", label: "Rebirth & Crafting" },
];

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const progress = useProgress();
  const [tab, setTab] = useState<TabId>("fusion");

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="32" height="32">
              <rect x="4" y="6" width="24" height="16" rx="2" />
              <rect x="8" y="10" width="10" height="7" rx="1" />
              <path d="M22 12h4M22 16h4M12 22v4M20 22v4M10 26h12" />
            </svg>
          </span>
          <div>
            <h1>GonkForge</h1>
            <p>Droid Tycoon wiki, fusions, and planner</p>
          </div>
        </div>
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-pressed={theme === "dark"}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </header>

      <nav className="tabs" aria-label="Wiki sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            className={tab === item.id ? "is-on" : ""}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main>
        <div role="tabpanel" id="panel-fusion" aria-labelledby="tab-fusion" hidden={tab !== "fusion"}>
          <FusionTab />
        </div>
        <div role="tabpanel" id="panel-tracker" aria-labelledby="tab-tracker" hidden={tab !== "tracker"}>
          <TrackerTab progress={progress} />
        </div>
        <div role="tabpanel" id="panel-planner" aria-labelledby="tab-planner" hidden={tab !== "planner"}>
          <PlannerTab progress={progress} />
        </div>
        {(Object.keys(GUIDES) as GuideTab[]).map((id) => (
          <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={tab !== id}>
            <GuideView sections={GUIDES[id]} />
          </div>
        ))}
      </main>

      <footer>
        <p>Checked against Droidex (v1.41–v1.42.4), DroidIndex and Droid Tycoon Helper (v1.42). Droid pictures from Droidex and DroidIndex.</p>
      </footer>
    </div>
  );
}
