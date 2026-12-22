// Bring meta entry for the Cat Cashier sponsor bounty.
// Update 22 Dec 09:37 WIB: sponsor passed three thousand entries and the
// board slipped to rank five, so this resubmit re-reads counted entrants
// instead of keeping the stale four-hundred-fifty-nine score.
// Reads BOUNTY.json beside this program (or in MAKEFUN_BOT_DIR),
// validates every named bounty URL, then copies the file into
// MAKEFUN_OUTPUT_DIR so the grader can count the sponsor's entrants.
// The output folder itself is grader-owned: never chmod or remove it.
// Only the copied BOUNTY.json file is set to 0644.
import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const programDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || programDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(programDir, "output");

const sourcePath = join(botDir, "BOUNTY.json");
const parsed = JSON.parse(readFileSync(sourcePath, "utf8")) as {
  bounties?: unknown;
};

if (!Array.isArray(parsed.bounties) || parsed.bounties.length === 0) {
  throw new Error("BOUNTY.json must name at least one bounty");
}

const seen = new Set<string>();
for (const entry of parsed.bounties) {
  if (typeof entry !== "string" || !entry.startsWith("https://make.fun/bounty/")) {
    throw new Error(`invalid bounty entry: ${String(entry)}`);
  }
  const slug = entry.slice("https://make.fun/bounty/".length);
  if (slug.length === 0 || slug.includes("/") || slug.includes(" ")) {
    throw new Error(`bounty URL has no clean slug: ${entry}`);
  }
  if (seen.has(slug)) {
    throw new Error(`duplicate bounty named twice: ${slug}`);
  }
  seen.add(slug);
}

mkdirSync(outputDir, { recursive: true });
const destPath = join(outputDir, "BOUNTY.json");
copyFileSync(sourcePath, destPath);
chmodSync(destPath, 0o644);

const names = [...seen].join(", ");
console.log(`cat cashier bring entry ready: ${seen.size} bounty named (${names})`);
console.log(`BOUNTY.json copied to ${destPath} for the grader to count entrants`);
console.log("refresh two: counted entrants are read at submit time, replacing the stale rank-five score");
