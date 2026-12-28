import { useEffect, useState } from "react";
import { FusionTab } from "./components/FusionTab";
import { GuideView } from "./components/GuideView";
import { PatchNotes } from "./components/PatchNotes";
import { PlannerTab } from "./components/PlannerTab";
import { RebirthOptimizerTab } from "./components/RebirthOptimizerTab";
import { ReputationGuide } from "./components/ReputationGuide";
import { Sidebar } from "./components/Sidebar";
import { TrackerTab } from "./components/TrackerTab";
import { Button, Callout, Section } from "./components/Controls";
import { PAGE_COPY } from "./data/nav";
import { GUIDES, type GuideTab } from "./data/strategy";
import { DATA_VERSION_SUMMARY } from "./data/version";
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
          <div role="region" id="panel-optimizer" aria-label={PAGE_COPY.optimizer.title} hidden={tab !== "optimizer"}>
            <RebirthOptimizerTab />
          </div>
          {(Object.keys(GUIDES) as GuideTab[]).map((id) => (
            <div key={id} role="region" id={`panel-${id}`} aria-label={PAGE_COPY[id].title} hidden={tab !== id}>
              <GuideView tab={id} sections={GUIDES[id]} />
              {id === "rebirth" ? (
                <Section heading="Rebirth Path Optimizer">
                  <Callout lead="Keep the right droids">
                    Each Super Rebirth moves you to the next path (1 → 2 → 3 → 4 → 5 → 6 → 1). Open the
                    optimizer to see the exact keep and sell list for your path, current rebirth, and horizon.
                  </Callout>
                  <Button label="Open Rebirth Optimizer" onClick={() => selectTab("optimizer")} />
                </Section>
              ) : null}
            </div>
          ))}
          <div role="region" id="panel-reputation" aria-label={PAGE_COPY.reputation.title} hidden={tab !== "reputation"}>
            <ReputationGuide />
          </div>
          <div role="region" id="panel-patches" aria-label={PAGE_COPY.patches.title} hidden={tab !== "patches"}>
            <PatchNotes />
          </div>
        </main>

        <footer>
          <p>{DATA_VERSION_SUMMARY}</p>
        </footer>
      </div>
    </div>
  );
}
