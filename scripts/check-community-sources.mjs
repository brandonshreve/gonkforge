import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const versionSource = readFileSync(join(root, "src/data/version.ts"), "utf8");
const patchSource = readFileSync(join(root, "src/data/patches.ts"), "utf8");
const tracked = versionSource.match(/TRACKED_GAME_VERSION = "([^"]+)"/)?.[1];
const maxRebirth = versionSource.match(/MAX_REBIRTH = (\d+)/)?.[1];
const latestPatch = patchSource.match(/version: "([^"]+)"/)?.[1];

if (!tracked || !maxRebirth) {
  console.error("Could not read TRACKED_GAME_VERSION or MAX_REBIRTH from src/data/version.ts");
  process.exit(1);
}

if (!latestPatch) {
  console.error("Could not read the newest patch version from src/data/patches.ts");
  process.exit(1);
}

const normalizedPatch = latestPatch.split(".").length === 2 ? `${latestPatch}.0` : latestPatch;
if (normalizedPatch !== tracked) {
  console.error(`Patch notes start at v${latestPatch}, but GonkForge tracks v${tracked}. Add the new patch notes.`);
  process.exit(1);
}
console.log(`Patch notes include the tracked version v${tracked}.`);

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; gonkforge-freshness-check/1.0)",
      accept: "text/html",
    },
  });
  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }
  return response.text();
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

const updatesHtml = await fetchText("https://www.dubtrackr.win/droidex/updates/");
const latest = updatesHtml.match(/Latest game version tracked\s*[·•]\s*v?(\d+\.\d+(?:\.\d+)?)/i)?.[1];
if (!latest) {
  fail("Droidex updates page no longer shows a latest game version.");
} else if (latest !== tracked) {
  fail(`Droidex now tracks v${latest}, but GonkForge is checked against v${tracked}. Update the dashboard data.`);
} else {
  console.log(`Droidex latest game version matches v${tracked}.`);
}

const indexHtml = await fetchText("https://droidindex.com/");
const rebirths = indexHtml.match(/(\d+)\s+rebirths each/i)?.[1];
if (!rebirths) {
  fail("DroidIndex homepage no longer lists rebirths per path.");
} else if (rebirths !== maxRebirth) {
  fail(`DroidIndex now lists ${rebirths} rebirths per path, but GonkForge tracks ${maxRebirth}. Update the rebirth tables.`);
} else {
  console.log(`DroidIndex still lists ${maxRebirth} rebirths per path.`);
}

if (process.exitCode) {
  process.exit(process.exitCode);
}
