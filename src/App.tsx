import { useEffect, useState } from "react";
import { FusionTab } from "./components/FusionTab";
import { GuideView } from "./components/GuideView";
import { PlannerTab } from "./components/PlannerTab";
import { ReputationGuide } from "./components/ReputationGuide";
import { Sidebar } from "./components/Sidebar";
import { TrackerTab } from "./components/TrackerTab";
import { PAGE_COPY } from "./data/nav";
import { GUIDES, type GuideTab } from "./data/strategy";
import type { TabId } from "./data/types";
import { useProgress } from "./hooks/useProgress";
import { useTheme } from "./hooks/useTheme";

export default function App() {
  const { theme, setTheme } = useTheme();
  const progress = useProgress();
  const [tab, setTab] = useState<TabId>("fusion");
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("nav-locked", navOpen);
    return () => document.body.classList.remove("nav-locked");
  }, [navOpen]);

  const selectTab = (id: TabId) => {
    setTab(id);
    window.scrollTo(0, 0);
  };

  return (
    <div className="app-shell">
      <Sidebar
        tab={tab}
        onTab={selectTab}
        theme={theme}
        onTheme={setTheme}
        progress={progress}
        open={navOpen}
        onOpenChange={setNavOpen}
      />

      <div className="main-column">
        <main>
          <div role="region" id="panel-fusion" aria-label={PAGE_COPY.fusion.title} hidden={tab !== "fusion"}>
            <FusionTab />
          </div>
          <div role="region" id="panel-tracker" aria-label={PAGE_COPY.tracker.title} hidden={tab !== "tracker"}>
            <TrackerTab progress={progress} />
          </div>
          <div role="region" id="panel-planner" aria-label={PAGE_COPY.planner.title} hidden={tab !== "planner"}>
            <PlannerTab progress={progress} />
          </div>
          {(Object.keys(GUIDES) as GuideTab[]).map((id) => (
            <div key={id} role="region" id={`panel-${id}`} aria-label={PAGE_COPY[id].title} hidden={tab !== id}>
              <GuideView tab={id} sections={GUIDES[id]} />
            </div>
          ))}
          <div role="region" id="panel-reputation" aria-label={PAGE_COPY.reputation.title} hidden={tab !== "reputation"}>
            <ReputationGuide />
          </div>
        </main>

        <footer>
          <p>Checked against Droidex (v1.41–v1.43.0), DroidIndex and Droid Tycoon Helper (v1.42). Reputation System data is from v1.43.0. Droid pictures from Droidex and DroidIndex.</p>
        </footer>
      </div>
    </div>
  );
}
