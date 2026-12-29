/**
 * One-time safe migration: leads.json -> Firestore, then verify every document.
 * This script NEVER deletes or modifies the source file.
 */
import fs from "node:fs";
import { GoogleAuth } from "google-auth-library";

const PROJECT = "gen-lang-client-0583328229";
const DATABASE = "ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca";
const FILE = "leads.json";
const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "";
if (!raw) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON secret.");

function parseCredentials(input) {
  const candidates = [input.trim()];
  try {
    const decoded = Buffer.from(input.trim(), "base64").toString("utf8").trim();
    if (decoded && decoded !== input.trim()) candidates.push(decoded);
  } catch {}
  for (const candidate of candidates) {
    try {
      const value = JSON.parse(candidate);
      if (value && typeof value === "object" && !Array.isArray(value)) return value;
    } catch {}
  }
  throw new Error("Firebase service-account secret must be complete raw JSON or base64 JSON.");
}
const credentials = parseCredentials(raw);
for (const key of ["project_id", "client_email", "private_key"]) {
  if (!credentials[key]) throw new Error("Firebase credentials missing required field: " + key);
}
if (credentials.project_id !== PROJECT) throw new Error("Firebase project ID mismatch.");

if (!fs.existsSync(FILE)) throw new Error("Source leads.json is missing; refusing migration.");
const leads = JSON.parse(fs.readFileSync(FILE, "utf8"));
if (!Array.isArray(leads) || leads.length === 0) throw new Error("Source must be a non-empty JSON array.");
const ids = leads.map((lead) => {
  if (!lead || lead.id === undefined || lead.id === null || String(lead.id).trim() === "") {
    throw new Error("A lead has no valid id; refusing partial migration.");
  }
  return String(lead.id).replaceAll("/", "_");
});
if (new Set(ids).size !== ids.length) throw new Error("Duplicate Firestore document IDs detected; refusing migration.");

const auth = new GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/datastore"] });
const client = await auth.getClient();
const tokenResult = await client.getAccessToken();
const token = typeof tokenResult === "string" ? tokenResult : tokenResult?.token;
if (!token) throw new Error("Could not obtain Google access token.");
const base = "https://firestore.googleapis.com/v1/projects/" + PROJECT +
  "/databases/" + DATABASE + "/documents/leads/";

function encode(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  if (typeof v === "object") return { mapValue: { fields: encodeFields(v) } };
  return { stringValue: String(v) };
}
function encodeFields(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([,v]) => v !== undefined).map(([k,v]) => [k, encode(v)]));
}
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", ...(options.headers || {}) }
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error("Firestore request failed (" + response.status + "): " + detail);
  }
  return response.json();
}

// Upsert every source record. The source remains untouched.
for (let i = 0; i < leads.length; i++) {
  const id = ids[i];
  await request(base + encodeURIComponent(id), {
    method: "PATCH",
    body: JSON.stringify({ fields: encodeFields({ ...leads[i], id }) })
  });
}

// Read back each exact document and verify the stored ID.
let verified = 0;
for (const id of ids) {
  const doc = await request(base + encodeURIComponent(id));
  if (doc.fields?.id?.stringValue !== id) {
    throw new Error("Read-back verification failed for one document; source file will be retained.");
  }
  verified++;
}
if (verified !== leads.length) throw new Error("Verification count mismatch; source file will be retained.");
console.log("MIGRATION_VERIFIED=" + verified);
console.log("All source records were written and read back successfully. Source file has not been changed.");
