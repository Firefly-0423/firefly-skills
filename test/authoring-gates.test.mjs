import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { readSkill, readSkills } from "../tools/skills.mjs";
import { buildCatalog } from "../tools/catalog.mjs";
import { countSkillTokens } from "../tools/skill-contract.mjs";

const repo = fileURLToPath(new URL("../", import.meta.url));
const header = "---\nname: demo\ndescription: test\nversion: 1.0.0\n";
const text = (fields = "", body = "A local example.") => header + fields + "---\n" + body;
async function fixture(t, contents = text()) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "ff-author-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const dir = path.join(root, "skills", "demo");
  await fs.mkdir(dir, { recursive: true });
  for (const [file, data] of Object.entries({ "SKILL.md": contents, LICENSE: "MIT", "NOTICE.md": "Original." })) {
    await fs.writeFile(path.join(dir, file), data);
  }
  return { root, dir, read: () => readSkill(path.dirname(dir), "demo") };
}

// Ordinary o200k_base: the exact frontmatter including the closing delimiter has 19 tokens.
// Each following " a" is one token. Byte/character estimation and counting only body both miss 5001.
for (const [n, accepted] of [[4980, true], [4981, true], [4982, false]]) {
  test(`the full ${n + 19}-token Skill ${accepted ? "fits" : "cannot be listed"}`, async t => {
    const f = await fixture(t, text("", " a".repeat(n)));
    if (accepted) assert.deepEqual(JSON.parse(await buildCatalog(f.root)).plugins[0].skills, ["./skills/demo"]);
    else await assert.rejects(buildCatalog(f.root), { code: "SKILL_TOKEN_LIMIT" });
  });
}
test("a special-token spelling in ordinary author text is not a tokenizer error", async t => {
  const f = await fixture(t, text("", "Literal <|endoftext|> is prose."));
  assert.equal((await f.read()).id, "demo");
});
for (const [file, contents, code] of [
  ["references/sub/note.md", "nested", "DEPTH_FORBIDDEN"],
  ["references/SKILL.md", "nested entry", "NESTED_SKILL"],
  ["references/example.js", "example", "EXECUTABLE_FORBIDDEN"],
  ["references/example.py", "example", "EXECUTABLE_FORBIDDEN"],
  ["references/blob.md", Buffer.from([0xc3, 0x28]), "TEXT_INVALID"],
  ["references/bin.txt", Buffer.from([65, 0, 66]), "TEXT_INVALID"],
  ["references/shebang.txt", "#!/bin/sh\n# documentation fixture", "EXECUTABLE_FORBIDDEN"],
  ["extra.dat", "arbitrary asset", "PAYLOAD_UNSUPPORTED"],
]) {
  test(`catalog refuses ${file} (${code})`, async t => {
    const f = await fixture(t);
    const p = path.join(f.dir, file); await fs.mkdir(path.dirname(p), { recursive: true }); await fs.writeFile(p, contents);
    await assert.rejects(buildCatalog(f.root), { code });
  });
}
test("a single references/ text attachment remains valid", async t => {
  const f = await fixture(t); await fs.mkdir(path.join(f.dir, "references")); await fs.writeFile(path.join(f.dir, "references", "sample.txt"), "A note.");
  assert.deepEqual((await f.read()).files, ["LICENSE", "NOTICE.md", "SKILL.md", "references/sample.txt"]);
});
test("catalog refuses a linked skills root even when its target contains a valid Skill", async t => {
  const f = await fixture(t); const market = path.join(f.root, "market"); await fs.mkdir(market);
  await fs.symlink(path.join(f.root,"skills"), path.join(market,"skills"), process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(readSkills(market), { code: "LINK_FORBIDDEN" });
});
test("catalog refuses a linked references directory", async t => {
  const f = await fixture(t); await fs.mkdir(path.join(f.root, "elsewhere"));
  await fs.symlink(path.join(f.root,"elsewhere"), path.join(f.dir,"references"), process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(buildCatalog(f.root), { code: "LINK_FORBIDDEN" });
});
for (const [field, value, code] of [
  ["minHostVersion", "^1.2.0", "MIN_HOST_VERSION_INVALID"], ["minHostVersion", "'1.0.0-01'", "MIN_HOST_VERSION_INVALID"],
  ["minHostVersion", "null", "MIN_HOST_VERSION_INVALID"], ["minHostVersion", "1", "MIN_HOST_VERSION_INVALID"],
  ["recommendedPlugins", "dev.example.a", "RECOMMENDED_PLUGINS_INVALID"],
  ["recommendedPlugins", "[Example]", "RECOMMENDED_PLUGINS_INVALID"],
  ["recommendedPlugins", "[dev.example.a, dev.example.a]", "RECOMMENDED_PLUGINS_INVALID"],
  ["recommendedPlugins", "[null]", "RECOMMENDED_PLUGINS_INVALID"],
  ["recommendedPlugins", JSON.stringify(Array.from({ length: 33 }, (_, i) => "dev.example.x"+i)), "RECOMMENDED_PLUGINS_INVALID"],
]) {
  test(`refuses ${field}: ${value.slice(0,75)}`, async t => {
    const f = await fixture(t, text(field+": "+value+"\n")); await assert.rejects(buildCatalog(f.root), { code });
  });
}
test("valid optional metadata remains non-authorizing and is not written into the 1.2.x market wire shape", async t => {
  const f = await fixture(t, text("minHostVersion: '1.3.0-rc.1+test'\nrecommendedPlugins: [dev.example.z, dev.example.a]\n"));
  assert.deepEqual(JSON.parse(await buildCatalog(f.root)).plugins, []);
  assert.deepEqual(JSON.parse(await buildCatalog(f.root, { audience: "extended" })).plugins[0].skills, ["./skills/demo"]);
  const max = await fixture(t, text("recommendedPlugins: "+JSON.stringify(Array.from({length:32},(_,i)=> "dev.example.x"+i))+"\n")); assert.equal((await max.read()).id,"demo");
});
test("plugin-development author template validates and remains outside the marketplace", async () => {
  assert.equal((await readSkill(path.join(repo, "docs/authoring"), "plugin-development")).id, "plugin-development");
  assert.ok(!(await readSkills(repo)).some(skill => skill.id === "plugin-development"));
});

for (const [mode, code] of [["100755", "EXECUTABLE_FORBIDDEN"], ["120000", "LINK_FORBIDDEN"]]) {
  test(`an indexed ${mode} is rejected even on a checkout without native link or execute bits`, async t => {
    const f = await fixture(t); const file = "skills/demo/NOTICE.md";
    const git = (...args) => execFileSync("git", ["-C", f.root, ...args], { encoding: "utf8", windowsHide: true }).trim();
    git("init", "--quiet"); git("config", "core.autocrlf", "false"); git("add", "--", "skills");
    const oid = git("rev-parse", ":" + file);
    git("update-index", "--cacheinfo", mode + "," + oid + "," + file);
    await assert.rejects(buildCatalog(f.root), { code });
  });
}
test("repository limits still reject 201 ordinary text files and more than 4 MiB aggregate", async t => {
  const items = await fixture(t); await fs.mkdir(path.join(items.dir, "references"));
  await Promise.all(Array.from({length:198}, (_, i) => fs.writeFile(path.join(items.dir, "references", i + ".md"), "small")));
  await assert.rejects(buildCatalog(items.root), {code:"TOO_MANY_FILES"});
  const large = await fixture(t); await fs.mkdir(path.join(large.dir, "references"));
  const content = "x".repeat(512 * 1024);
  for (let i = 0; i < 8; i++) await fs.writeFile(path.join(large.dir, "references", i + ".txt"), content);
  await assert.rejects(buildCatalog(large.root), {code:"SKILL_TOO_LARGE"});
});

test("tokenizer vectors agree with host on ordinary markers, multilingual text and unmodified line endings", () => {
  for (const [text, n] of [["", 0], ["hello world", 2], ["流萤", 3], ["<|endoftext|>", 7], ["🔥\r\nA", 3]]) {
    assert.equal(countSkillTokens(text), n, text);
  }
});

test("a modern replacement and the old artifact with the same name remain distinct readable files", async t => {
  const f = await fixture(t), p2 = path.join(f.root, "p2-skills", "demo");
  await fs.mkdir(path.dirname(p2)); await fs.cp(f.dir, p2, { recursive: true });
  const next = text("minHostVersion: 1.3.0\nrecommendedPlugins: [dev.example.tool]\n");
  await fs.writeFile(path.join(p2, "SKILL.md"), next);
  const legacyPaths = JSON.parse(await buildCatalog(f.root)).plugins[0].skills;
  const newPaths = JSON.parse(await buildCatalog(f.root, {audience:"extended"})).plugins[0].skills;
  assert.deepEqual(legacyPaths, ["./skills/demo"]); assert.deepEqual(newPaths, ["./p2-skills/demo"]);
  assert.equal(await fs.readFile(path.join(f.root,legacyPaths[0],"SKILL.md"),"utf8"), text());
  assert.equal(await fs.readFile(path.join(f.root,newPaths[0],"SKILL.md"),"utf8"), next);
});
test("legacy excludes even an empty recommendation list: the old native reader rejects unknown keys", async t => {
  const f = await fixture(t, text("recommendedPlugins: []\n"));
  assert.deepEqual(JSON.parse(await buildCatalog(f.root)).plugins, []);
});
for (const ancestor of ["docs", "authoring"]) {
  test(`template validation refuses links in ancestor ${ancestor} before reading any payload`, async t => {
    const f = await fixture(t), alternate = path.join(f.root, "target");
    let referent, link;
    if (ancestor === "docs") {
      await fs.mkdir(path.join(alternate, "authoring"), { recursive: true });
      await fs.cp(f.dir,path.join(alternate,"authoring","demo"),{recursive:true});
      referent=alternate; link=path.join(f.root,"docs");
    } else {
      await fs.mkdir(path.join(f.root,"docs")); referent=path.join(f.root,"skills"); link=path.join(f.root,"docs","authoring");
    }
    await fs.symlink(referent,link,process.platform === "win32" ? "junction":"dir");
    await assert.rejects(readSkill(path.join(f.root,"docs","authoring"),"demo",{trustedRoot:f.root}), {code:"LINK_FORBIDDEN"});
  });
}

test("legacy discovery omits native metadata an original Firefly-native reader cannot validate", async t => {
  for (const extra of ["modes: [chat]\n", "tools: [A.Missing]\n", "unknownOption: true\n"]) {
    const f = await fixture(t, text(extra));
    assert.deepEqual(JSON.parse(await buildCatalog(f.root)).plugins, []);
  }
});
