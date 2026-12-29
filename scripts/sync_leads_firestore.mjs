/**
 * Upload the private lead list to the named Firestore database.
 * Requires FIREBASE_SERVICE_ACCOUNT_JSON (GitHub Actions secret).
 * Uses Google IAM; server-side writes bypass Firestore client rules.
 */
import fs from "node:fs";
import { GoogleAuth } from "google-auth-library";

const PROJECT = "gen-lang-client-0583328229";
const DATABASE = "ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca";
const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "";
if (!raw) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON secret.");
function parseServiceAccountSecret(value) {
  const candidates = [value.trim()];
  try {
    const decoded = Buffer.from(value.trim(), "base64").toString("utf8").trim();
    if (decoded && decoded !== value.trim()) candidates.push(decoded);
  } catch {}
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    } catch {}
  }
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain the complete Firebase service-account JSON file (raw JSON or base64-encoded JSON). The current secret is neither. Replace the secret with the full JSON file contents; do not paste only the private key.");
}
const credentials = parseServiceAccountSecret(raw);
for (const key of ["project_id", "client_email", "private_key"]) {
  if (!credentials[key]) throw new Error("Firebase service-account JSON is missing required field: " + key);
}
if (credentials.project_id && credentials.project_id !== PROJECT) {
  throw new Error("Firebase service account project_id does not match the configured project.");
}
const leads = JSON.parse(fs.readFileSync("leads.json", "utf8"));
if (!Array.isArray(leads)) throw new Error("leads.json must contain an array.");

const auth = new GoogleAuth({
  credentials,
  scopes: ["https://www.googleapis.com/auth/datastore"]
});
const client = await auth.getClient();
const tokenResult = await client.getAccessToken();
const token = typeof tokenResult === "string" ? tokenResult : tokenResult?.token;
if (!token) throw new Error("Could not obtain Google access token.");

function value(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number" && Number.isFinite(v)) return { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(value) } };
  if (typeof v === "object") return { mapValue: { fields: fields(v) } };
  return { stringValue: String(v) };
}
function fields(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([,v]) => v !== undefined).map(([k,v]) => [k,value(v)]));
}
async function upload(lead) {
  if (!lead?.id) return false;
  const id = String(lead.id).replaceAll("/", "_");
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT +
    "/databases/" + DATABASE + "/documents/leads/" + encodeURIComponent(id) +
    "?currentDocument.exists=false"; // create only: never overwrite an edited lead
  const res = await fetch(url, {
    method: "PATCH",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: fields({ ...lead, id }) })
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error("Firestore write failed (" + res.status + ") for one lead: " + body.slice(0, 500));
  }
  return true;
}
let cursor = 0, uploaded = 0;
async function worker() {
  while (cursor < leads.length) {
    const item = leads[cursor++];
    if (await upload(item)) uploaded++;
  }
}
await Promise.all(Array.from({ length: Math.min(5, leads.length) }, worker));
console.log("Firestore sync complete: " + uploaded + " new lead records created. Contact details were not printed.");
