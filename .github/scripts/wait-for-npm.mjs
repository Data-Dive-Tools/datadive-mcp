// Waits until the npm registry serves the version in package.json.
//
// `changeset publish` can return before the registry shows the new version
// (2026-12-11: about 7 minutes during an npm incident). The Release workflow
// writes the version to SSM only after this passes, so the API never tells MCP
// clients about a version they cannot install yet.
import { appendFileSync, readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
const minutes = Number(process.env.NPM_WAIT_MINUTES || 15);
const intervalMs = Number(process.env.NPM_WAIT_INTERVAL_SECONDS || 20) * 1000;
const url = `https://registry.npmjs.org/${pkg.name}/${pkg.version}`;
const deadline = Date.now() + minutes * 60 * 1000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function served() {
  try {
    const res = await fetch(url, { headers: { accept: "application/json", "cache-control": "no-cache" } });
    return res.status === 200;
  } catch {
    return false; // network error: keep waiting until the deadline
  }
}

for (;;) {
  if (await served()) {
    console.log(`npm serves ${pkg.name}@${pkg.version}`);
    process.exit(0);
  }
  if (Date.now() + intervalMs > deadline) break;
  console.log(`npm does not serve ${pkg.name}@${pkg.version} yet; next check in ${intervalMs / 1000}s`);
  await sleep(intervalMs);
}

const message = `Publish finished, but npm does not serve ${pkg.name}@${pkg.version} after ${minutes} minutes. The API still reports the old version. Check https://status.npmjs.org, then re-run the failed job.`;
console.log(`::error title=Release failed (npm not serving)::${message}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `message=${message}\n`);
process.exit(1);
