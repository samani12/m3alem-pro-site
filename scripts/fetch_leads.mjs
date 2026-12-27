/**
 * M3ALEM-PRO Daily Lead Finder (GitHub Actions)
 * Zero external dependencies — uses Node.js 22 built-in `fs` and `fetch`.
 *
 * Requires ONE of these GitHub Secrets:
 *   SERPAPI_KEY            (Free tier at https://serpapi.com/ - 100 searches/month)
 *   GOOGLE_PLACES_API_KEY  (Google Cloud Places API)
 */

import fs from "node:fs";
import path from "node:path";

const LEADS_FILE = path.resolve("leads.json");
const SERPAPI_KEY = process.env.SERPAPI_KEY || "";

const QUERIES = [
  { q: "conciergerie airbnb marrakech", category: "Conciergerie" },
  { q: "riad marrakech medina", category: "Riad" },
  { q: "restaurant cafe gueliz marrakech", category: "Restaurant" },
  { q: "gestion locative marrakech", category: "Immobilier" },
  { q: "hotel spa hivernage marrakech", category: "Riad" },
];

function normalizeMoroccanPhone(raw = "") {
  const digits = raw.replace(/\D/g, "");
  let norm = digits;
  if (norm.startsWith("00212")) norm = norm.slice(2);
  else if (norm.startsWith("0") && norm.length === 10) norm = "212" + norm.slice(1);
  if (!/^212[567]\d{8}$/.test(norm)) return null;
  const isMobile = norm.startsWith("2126") || norm.startsWith("2127");
  return { phone: "+" + norm, wa: isMobile ? norm : "", isMobile };
}

function loadExisting() {
  if (!fs.existsSync(LEADS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(LEADS_FILE, "utf8"));
  } catch {
    return [];
  }
}

async function fetchFromSerpApi(queryObj) {
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google_maps");
  url.searchParams.set("q", queryObj.q);
  url.searchParams.set("ll", "@31.6295,-7.9811,13z");
  url.searchParams.set("hl", "fr");
  url.searchParams.set("api_key", SERPAPI_KEY);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`SerpAPI HTTP ${res.status}`);
  const data = await res.json();
  const results = data.local_results || [];
  const leads = [];

  for (const r of results) {
    if (!r.phone) continue;
    const p = normalizeMoroccanPhone(r.phone);
    if (!p) continue;
    leads.push({
      id: "auto-" + (r.place_id || r.data_id || r.title.toLowerCase().replace(/\W+/g, "-")),
      name: r.title,
      category: queryObj.category,
      location: r.address || "Marrakech",
      phone: p.phone,
      wa: p.wa,
      isMobile: p.isMobile,
      source: r.website || r.gps_coordinates ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.title + " Marrakech")}` : "https://www.google.com/maps",
      service:
        queryObj.category === "Conciergerie"
          ? "Contrat maintenance Airbnb (Clim, Plomberie, Électricité)"
          : queryObj.category === "Riad"
            ? "Maintenance préventive & dépannage 7j/7 riad/hôtel"
            : "Froid commercial, climatisation, électricité & plomberie",
      priority: p.isMobile ? "High" : "Medium",
      addedAt: new Date().toISOString().slice(0, 10),
    });
  }
  return leads;
}

async function main() {
  if (!SERPAPI_KEY) {
    throw new Error("Missing SERPAPI_KEY GitHub Actions secret.");
  }
  const dayIndex = new Date().getUTCDate() % QUERIES.length;
  const queryObj = QUERIES[dayIndex];
  console.log(`Running daily lead search: "${queryObj.q}" (${queryObj.category})`);

  const existing = loadExisting();
  const seenPhones = new Set(existing.map((l) => (l.wa || l.phone.replace(/\D/g, ""))));
  const found = await fetchFromSerpApi(queryObj);
  const added = found.filter((l) => {
    const key = l.wa || l.phone.replace(/\D/g, "");
    if (seenPhones.has(key)) return false;
    seenPhones.add(key);
    return true;
  });

  const updated = added.length ? [...added, ...existing] : existing;
  if (!fs.existsSync(LEADS_FILE) || added.length) {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(updated, null, 2) + "\n", "utf8");
  }
  console.log(added.length
    ? `Added ${added.length} new leads to leads.json (total: ${updated.length}).`
    : `No new unique leads found. leads.json remains at ${updated.length} leads.`);
}

main().catch((err) => {
  console.error("Daily lead fetch failed:", err);
  process.exit(1);
});
