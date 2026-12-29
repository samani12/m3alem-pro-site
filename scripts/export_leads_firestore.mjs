/**
 * Export existing Firestore leads to a temporary runner-local leads.json.
 * Used by the daily workflow so deduplication continues after the public file is removed.
 */
import fs from "node:fs";
import { GoogleAuth } from "google-auth-library";

const PROJECT = "gen-lang-client-0583328229";
const DATABASE = "ai-studio-android-opal-6589fff5-381c-4f20-9d48-3fc83519a1ca";
const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "";
if (!raw) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON secret.");
function credentialsFrom(input) {
  const candidates = [input.trim()];
  try { const decoded = Buffer.from(input.trim(), "base64").toString("utf8").trim(); if (decoded && decoded !== input.trim()) candidates.push(decoded); } catch {}
  for (const candidate of candidates) {
    try { const parsed = JSON.parse(candidate); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed; } catch {}
  }
  throw new Error("Invalid Firebase service-account JSON secret.");
}
const credentials = credentialsFrom(raw);
if (credentials.project_id !== PROJECT || !credentials.client_email || !credentials.private_key) {
  throw new Error("Firebase service-account credentials are incomplete or target the wrong project.");
}
const auth = new GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/datastore"] });
const client = await auth.getClient();
const tokenResult = await client.getAccessToken();
const token = typeof tokenResult === "string" ? tokenResult : tokenResult?.token;
if (!token) throw new Error("Could not obtain Google access token.");

function decode(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decode);
  if ("mapValue" in v) return decodeFields(v.mapValue.fields || {});
  if ("geoPointValue" in v) return v.geoPointValue;
  if ("referenceValue" in v) return v.referenceValue;
  if ("bytesValue" in v) return v.bytesValue;
  return null;
}
function decodeFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([k,v]) => [k, decode(v)]));
}
const endpoint = "https://firestore.googleapis.com/v1/projects/" + PROJECT +
  "/databases/" + DATABASE + "/documents/leads";
const leads = [];
let pageToken = "";
do {
  const url = new URL(endpoint);
  url.searchParams.set("pageSize", "1000");
  if (pageToken) url.searchParams.set("pageToken", pageToken);
  const response = await fetch(url, { headers: { Authorization: "Bearer " + token } });
  if (!response.ok) throw new Error("Firestore export failed (" + response.status + ").");
  const data = await response.json();
  for (const doc of data.documents || []) {
    const item = decodeFields(doc.fields || {});
    if (!item.id) item.id = doc.name.split("/").at(-1);
    leads.push(item);
  }
  pageToken = data.nextPageToken || "";
} while (pageToken);
fs.writeFileSync("leads.json", JSON.stringify(leads, null, 2) + "\n", "utf8");
console.log("Loaded " + leads.length + " existing lead records from Firestore for deduplication.");
