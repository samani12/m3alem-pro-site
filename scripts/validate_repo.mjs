import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

for (const file of ["scripts/fetch_leads.mjs","scripts/prepare_outreach.mjs","scripts/sync_leads_firestore.mjs","scripts/export_leads_firestore.mjs"]) {
  if (!fs.existsSync(file)) throw new Error("Missing required script: " + file);
}
// Private leads are restored from Firestore into a temporary runner-local file.
// Never keep a customer/prospect seed file in the public repository.
if (fs.existsSync("leads.json")) throw new Error("Security check failed: public leads.json must not exist.");
const config = JSON.parse(fs.readFileSync("firebase.json","utf8"));
if (!Array.isArray(config.firestore) || !config.firestore.some(x =>
  x.database === "ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca" &&
  x.rules === "firestore.rules"
)) throw new Error("Named Firestore rules configuration is missing.");
const rules = fs.readFileSync("firestore.rules","utf8");
for (const collection of ["leads","clients","jobs"]) {
  if (!rules.includes("match /" + collection + "/")) throw new Error("Missing Firestore rule for " + collection);
}
for (const htmlFile of ["leads.html","command-center/index.html"]) {
  const html = fs.readFileSync(htmlFile,"utf8");
  const blocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(),"m3alem-inline-check-"));
  try {
    for (let i=0;i<blocks.length;i++) {
      const attrs = blocks[i][1] || "";
      const source = blocks[i][2] || "";
      if (!source.trim()) continue;
      const isModule = /type\s*=\s*["']module["']/i.test(attrs);
      const tempFile = path.join(tempDir,"inline-"+i+(isModule?".mjs":".js"));
      fs.writeFileSync(tempFile,source);
      const checked = spawnSync(process.execPath,["--check",tempFile],{encoding:"utf8"});
      if (checked.status !== 0) throw new Error(htmlFile+" inline script "+i+" syntax error: "+(checked.stderr||checked.stdout));
    }
  } finally {
    fs.rmSync(tempDir,{recursive:true,force:true});
  }
}
console.log("Repository validation passed: no public lead seed file; Firestore scripts, rules, configuration and inline JavaScript are valid.");
