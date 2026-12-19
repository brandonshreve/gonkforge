import { useMemo, useState } from "react";
import type { ProgressController } from "../hooks/useProgress";
import { decodeProgress, encodeProgress } from "../lib/codec";
import { Button, Note, TextInput } from "./Controls";

export function ProgressCode({ progress, compact = false }: { progress: ProgressController; compact?: boolean }) {
  const { droidex, dexOwned, inventory, replaceAll } = progress;
  const [importCode, setImportCode] = useState("");
  const [progressNote, setProgressNote] = useState("");
  const progressCode = useMemo(() => encodeProgress(droidex, dexOwned, inventory), [droidex, dexOwned, inventory]);

  const loadProgress = () => {
    const parsed = decodeProgress(importCode);
    if (!parsed) {
      setProgressNote("That progress code couldn't be read. Paste the whole code, starting with DT1|.");
      return;
    }
    replaceAll(parsed);
    setImportCode("");
    setProgressNote("Progress loaded.");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(progressCode);
      setProgressNote("Progress code copied.");
    } catch {
      setProgressNote("Select the progress code and copy it.");
    }
  };

  return (
    <div className={compact ? "code-panel code-panel--compact" : "code-panel"}>
      <div className="code-block">
        <span>Your progress code</span>
        <code>{progressCode}</code>
        <Button label="Copy code" quiet onClick={() => void copyCode()} />
      </div>
      <form
        className="paste-row"
        onSubmit={(event) => {
          event.preventDefault();
          loadProgress();
        }}
      >
        <TextInput label="Paste a progress code to load" value={importCode} onChange={setImportCode} placeholder="DT1|..." />
        <Button label="Load" type="submit" />
      </form>
      {progressNote !== "" ? <Note>{progressNote}</Note> : null}
    </div>
  );
}
