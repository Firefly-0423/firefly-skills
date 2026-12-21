// Optional local interoperability test against git objects from the unmodified 1.2.2 release.
// Usage: node tools/verify-legacy-reader.mjs <local Firefly-Agent checkout with 1.2.2 objects and matching installed dependencies>
// No repository checkout/branch changes, network, real reviews, installations, or interactive app operations.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { buildCatalog, CATALOG_PATH } from "./catalog.mjs";

const ref = "97059540b0fcdebed6150b5c90788900a493dce7";
if (process.argv.length !== 3) throw Error("Supply the local Firefly-Agent checkout with the v1.2.2 object and dependencies");
const hostRoot = path.resolve(process.argv[2]), repo = fileURLToPath(new URL("../", import.meta.url));
const git = (...args) => execFileSync("git", ["-C",hostRoot,...args], {windowsHide:true});
assert.equal(git("rev-parse","v1.2.2^{commit}").toString().trim(),ref);
const req = createRequire(path.join(hostRoot,"package.json"));
const originalDependencies = JSON.parse(git("show",ref+":package.json").toString()).dependencies;
for (const [name, version] of Object.entries({"@11ty/gray-matter":originalDependencies["@11ty/gray-matter"],"js-yaml":originalDependencies["js-yaml"],"esbuild":"0.28.2"})) {
  assert.equal(JSON.parse(await fs.readFile(path.join(hostRoot,"node_modules",name,"package.json"),"utf8")).version,version,name);
}
const tmp = await fs.mkdtemp(path.join(os.tmpdir(),"ff-v122-reader-"));
try {
  const dir = "src/main/knowledge/skills/";
  for (const file of ["external-sources","external-fetch","external-git-pack","external-manifests","external-review","external-policy","skill-frontmatter","skill-metadata"]) {
    await fs.writeFile(path.join(tmp,file+".ts"),git("show",ref+":"+dir+file+".ts"));
  }
  const entry = "export * from './external-sources'; export * from './external-review'; export * from './external-policy';";
  const compiled = path.join(tmp,"old-reader.cjs");
  req("esbuild").buildSync({ stdin:{contents:entry,resolveDir:tmp,loader:"ts"},bundle:true,platform:"node",format:"cjs",target:"node24",
    outfile:compiled,nodePaths:[path.join(hostRoot,"node_modules")] });
  const old = req(compiled);
  const fixtures = path.join(tmp,"fixture"); const map = new Map();
  const oldDir="skills/demo", newDir="p2-skills/demo", commit = "1".repeat(40);
  for (const [dirName,ext] of [[oldDir,""],[newDir,"minHostVersion: 1.3.0\nrecommendedPlugins: [dev.example.a]\n"]]) {
    await fs.mkdir(path.join(fixtures,dirName),{recursive:true});
    const skill = "---\nname: demo\ndescription: Example.\nversion: 1.0.0\nmodes: [work]\n"+ext+"---\nRead the paragraph.\n";
    const license = await fs.readFile(path.join(repo,"LICENSE"));
    for(const [f,bytes] of [["SKILL.md",Buffer.from(skill)],["LICENSE",license],["NOTICE.md",Buffer.from("Synthetic offline sample.\n")]]) {
      map.set(dirName+"/"+f,bytes); await fs.writeFile(path.join(fixtures,dirName,f),bytes);
    }
  }
  const original=await buildCatalog(fixtures), modern=await buildCatalog(fixtures,{audience:"extended"});
  assert.deepEqual(JSON.parse(original).plugins[0].skills,["./"+oldDir]);
  assert.deepEqual(JSON.parse(modern).plugins[0].skills,["./"+newDir]);
  const hash=(alg,bytes)=>createHash(alg).update(bytes).digest("hex");
  const gitOid=b=>hash("sha1",Buffer.concat([Buffer.from("blob "+b.length+"\0"),b]));
  // Only the fetch transport is in memory. Discovery, declaration, frontmatter and review are untouched release code.
  async function replay(catalog) {
    map.set(CATALOG_PATH,Buffer.from(catalog));
    const tree={commit,entries:[...map].map(([p,b])=>({path:p,type:"blob",mode:"100644",sha:gitOid(b),size:b.length}))};
    const fetcher={resolveCommit:async()=>commit,readTree:async()=>tree,readBlob:async(_src,_sha,item)=>map.get(item.path)};
    const signal=new AbortController().signal, roots=new Map(), candidates=await old.discoverExternalSkills("firefly",fetcher,signal,roots);
    assert.equal(candidates.length,1);
    const candidate=await old.verifyExternalSkillDeclaration(candidates[0],roots.get(candidates[0].id),tree,fetcher,signal);
    assert.equal(candidate.declaration,"verified");
    const payload=new Map([...map].filter(([p])=>p.startsWith(candidate.path+"/")));
    const files=[...payload].map(([p,b])=>({path:p,bytes:b.length,sha256:hash("sha256",b),blobSha1:gitOid(b)}));
    const review={sourceId:"firefly",path:candidate.path,commit,contentSha256:old.digestExternalFiles(files),
      policyVersion:old.FIREFLY_NATIVE_POLICY_VERSION,compatibility:"instruction-only",reviewer:"synthetic-test-only",
      reviewedAt:"2026-12-21T00:00:00Z",licenses:[{path:candidate.path+"/LICENSE",sha256:hash("sha256",payload.get(candidate.path+"/LICENSE")),spdx:"MIT",covers:files.map(f=>f.path)}],
      native:{modes:["work"]}};
    return old.evaluateExternalSkill({...candidate,files},payload,[review]);
  }
  const positive=await replay(original); assert.equal(positive.path,oldDir); assert.equal(positive.review,"approved",JSON.stringify(positive.blockers));
  // Negative control intentionally feeds the modern projection to the OLD fixed URL; production never does this.
  const negative=await replay(modern); assert.equal(negative.path,newDir); assert.equal(negative.review,"blocked");
  assert.ok(negative.dependencyIssues.some(x=>x.kind==="frontmatter" && x.component==="minHostVersion"));
  assert.match(map.get(newDir+"/SKILL.md").toString(),/minHostVersion: 1\.3\.0/);
  console.log(JSON.stringify({release:"v1.2.2",commit:ref,legacy:{path:positive.path,review:positive.review},forcedExtended:{path:negative.path,review:negative.review,reason:"minHostVersion"},realInstall:false},null,2));
} finally { await fs.rm(tmp,{recursive:true,force:true}); }
