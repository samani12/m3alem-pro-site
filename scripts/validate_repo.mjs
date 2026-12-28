import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

for (const file of ["scripts/fetch_leads.mjs","scripts/prepare_outreach.mjs","scripts/sync_leads_firestore.mjs"]) {
  if (!fs.existsSync(file)) throw new Error("Missing required script: " + file);
}
const leads = JSON.parse(fs.readFileSync("leads.json","utf8"));
if (!Array.isArray(leads)) throw new Error("leads.json must be an array.");
for (const lead of leads) {
  if (!lead || typeof lead !== "object" || !lead.id || !lead.name) {
    throw new Error("A lead record is missing its id or name.");
  }
}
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
  const blocks = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(),"m3alem-inline-check-"));
  try {
    for (let i=0;i<blocks.length;i++) {
      const attrs = blocks[i][1] || "";
      const source = blocks[i][2] || "";
      if (!source.trim()) continue;
      const isModule = /type\\s*=\\s*["']module["']/i.test(attrs);
      const tempFile = path.join(tempDir,"inline-"+i+(isModule?".mjs":".js"));
      fs.writeFileSync(tempFile,source);
      const checked = spawnSync(process.execPath,["--check",tempFile],{encoding:"utf8"});
      if (checked.status !== 0) throw new Error(htmlFile+" inline script "+i+" syntax error: "+(checked.stderr||checked.stdout));
    }
  } finally {
    fs.rmSync(tempDir,{recursive:true,force:true});
  }
}
console.log("Repository validation passed: " + leads.length + " lead seed records; Firebase rules/configuration present.");
