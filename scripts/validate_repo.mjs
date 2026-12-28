import fs from "node:fs";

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
console.log("Repository validation passed: " + leads.length + " lead seed records; Firebase rules/configuration present.");
