// Bring meta entry naming both of today's free sponsor bounties.
// Evening refresh, 22 Dec: the Cat Cashier sponsor passed eight thousand
// entries and the Christmas Tree one-liner sponsor went live at 13:44 WIB
// inside this Bring window, yet the board row still counted only the cat
// (rank four, score 986, six ahead of rank five). Naming both sponsors
// here lets the grader count entrants from the two of them together.
// BOUNTY.json sits beside this program (or in MAKEFUN_BOT_DIR). Every
// named URL is validated for a clean unique slug, then the file is copied
// into MAKEFUN_OUTPUT_DIR. That folder belongs to the grader, so it is
// never chmodded or removed; only the copied file is set to 0644.
import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");

const source = join(botDir, "BOUNTY.json");
const doc = JSON.parse(readFileSync(source, "utf8")) as { bounties?: unknown };

if (!Array.isArray(doc.bounties) || doc.bounties.length === 0) {
  throw new Error("BOUNTY.json must name at least one bounty");
}

const prefix = "https://make.fun/bounty/";
const slugs = new Set<string>();
for (const item of doc.bounties) {
  if (typeof item !== "string" || !item.startsWith(prefix)) {
    throw new Error(`not a make.fun bounty URL: ${String(item)}`);
  }
  const slug = item.slice(prefix.length);
  if (!slug || slug.includes("/") || slug.includes(" ")) {
    throw new Error(`bounty URL slug is not clean: ${item}`);
  }
  if (slugs.has(slug)) {
    throw new Error(`same bounty named twice: ${slug}`);
  }
  slugs.add(slug);
}

mkdirSync(outputDir, { recursive: true });
const dest = join(outputDir, "BOUNTY.json");
copyFileSync(source, dest);
chmodSync(dest, 0o644);

console.log(`bring refresh ready: ${slugs.size} sponsor bounties named`);
for (const slug of slugs) console.log(`  counted sponsor: ${slug}`);
console.log(`BOUNTY.json copied to ${dest}; entrants are read at submit time`);
