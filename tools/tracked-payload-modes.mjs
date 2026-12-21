import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { SkillError } from "./skills.mjs";

const run = promisify(execFile);
// Git stores links and executable bits even if the checkout cannot represent them (notably Windows).
// Inspect only payload paths in this repository, without consulting a parent checkout or executing files.
export async function checkTrackedPayloadModes(root) {
  try { await fs.lstat(path.join(root, ".git")); }
  catch (error) { if (error.code === "ENOENT") return; throw error; } // plain unpacked sources: filesystem checks still run
  const { stdout } = await run("git", ["-C", root, "ls-files", "--stage", "-z", "--", "skills", "p2-skills", "docs/authoring/plugin-development"], { windowsHide: true });
  for (const record of stdout.split("\0")) {
    if (!record) continue;
    const tab = record.indexOf("\t"), name = record.slice(tab + 1), [mode, , stage] = record.slice(0, tab).split(" ");
    if (stage !== "0" || tab < 0) throw new SkillError("index", "INDEX_UNRESOLVED", name);
    if (mode === "120000") throw new SkillError("index", "LINK_FORBIDDEN", name);
    if (mode === "100755") throw new SkillError("index", "EXECUTABLE_FORBIDDEN", name);
    if (mode !== "100644") throw new SkillError("index", "PAYLOAD_UNSUPPORTED", name);
  }
}
