// Writes .claude-plugin/marketplace.json from skills/, or with --check fails when the committed catalog is out of date.
// The layout follows the anthropics/skills marketplace, which the Firefly host already knows how to read.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readSkill, readSkills } from "./skills.mjs";
import { checkTrackedPayloadModes } from "./tracked-payload-modes.mjs";

export const CATALOG_PATH = ".claude-plugin/marketplace.json";

export const EXTENDED_CATALOG_PATH = ".claude-plugin/marketplace.p2.json";

export async function buildCatalog(repoRoot, { audience = "legacy" } = {}) {
  if (!["legacy", "extended"].includes(audience)) throw Error("Unknown catalog audience");
  await checkTrackedPayloadModes(repoRoot);
  const roots = await readSkills(repoRoot), paths = new Map();
  for (const skill of roots) if (audience === "extended" || !skill.extended) paths.set(skill.id, "./skills/" + skill.id);
  if (audience === "extended") {
    // Keep the reviewed old bytes in skills/<id>; a new revision can live next to them without replacement.
    for (const skill of await readSkills(repoRoot, "p2-skills")) paths.set(skill.id, "./p2-skills/" + skill.id);
  }
  const entries = [...paths.keys()].sort().map(id => paths.get(id));
  const catalog = {
    name: "firefly-skills",
    owner: { name: "Firefly-0423", url: "https://github.com/Firefly-0423" },
    metadata: { description: "Skills for Firefly, reviewed and kept as plain instructions and references.", version: "1.0.0" },
    // An entry with skills: [] is invalid in Firefly 1.2.1; omit the bundle until the first Skill exists.
    plugins: entries.length === 0 ? [] : [{
      name: "firefly-skills",
      description: "All Skills in this repository.",
      source: "./",
      strict: false,
      skills: entries,
    }],
  };
  return `${JSON.stringify(catalog, null, 2)}\n`;
}

async function main() {
  const repoRoot = fileURLToPath(new URL("../", import.meta.url));
  const check = process.argv.includes("--check");
  if (check) await readSkill(path.join(repoRoot, "docs", "authoring"), "plugin-development", { trustedRoot: repoRoot });
  for (const [audience, relative] of [["legacy", CATALOG_PATH], ["extended", EXTENDED_CATALOG_PATH]]) {
    const expected = await buildCatalog(repoRoot, { audience }), target = path.join(repoRoot, relative);
    if (check) {
      const actual = await fs.readFile(target, "utf8").catch(error => { if (error.code === "ENOENT") return ""; throw error; });
      if (actual.replace(/\r\n/g, "\n") !== expected) throw Error(relative + " is out of date; run npm run catalog.");
      console.log(relative + " matches the " + audience + " projection.");
    } else {
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, expected);
      console.log("wrote " + relative);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
