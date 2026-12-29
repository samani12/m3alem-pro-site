/**
 * M3ALEM-PRO Daily Lead Finder — free OpenStreetMap / Overpass edition.
 * Finds public business listings in Marrakech with a published Moroccan phone.
 * No SerpAPI or paid search key is required. Missing phone numbers are never invented.
 */
import fs from "node:fs";
import path from "node:path";

const LEADS_FILE = path.resolve("leads.json");
const BBOX = "31.48,-8.15,31.78,-7.75"; // south,west,north,east — Marrakech area
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const QUERY = `[out:json][timeout:60];
(
  nwr["phone"]( ${BBOX} );
  nwr["contact:phone"]( ${BBOX} );
);
out center tags;`;

function normalizeMoroccanPhone(raw = "") {
  let digits = String(raw).replace(/\\D/g, "");
  if (digits.startsWith("00212")) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 10) digits = "212" + digits.slice(1);
  if (!/^212[567]\\d{8}$/.test(digits)) return null;
  const isMobile = digits.startsWith("2126") || digits.startsWith("2127");
  return { phone: "+" + digits, wa: isMobile ? digits : "", isMobile };
}

function categoryFor(tags = {}) {
  const tourism = tags.tourism || "";
  const amenity = tags.amenity || "";
  const office = tags.office || "";
  const shop = tags.shop || "";
  if (["hotel", "guest_house", "hostel", "motel", "apartment"].includes(tourism)) return "Riad";
  if (["restaurant", "cafe"].includes(amenity)) return "Restaurant";
  if (["estate_agent", "property_management", "real_estate"].includes(office) ||
      ["estate_agent", "real_estate"].includes(shop)) return "Immobilier";
  if (["travel_agent", "property_management"].includes(office) || tags.amenity === "travel_agent") return "Conciergerie";
  return "";
}

function readExisting() {
  if (!fs.existsSync(LEADS_FILE)) return [];
  const parsed = JSON.parse(fs.readFileSync(LEADS_FILE, "utf8"));
  if (!Array.isArray(parsed)) throw new Error("Existing leads.json is not an array.");
  return parsed;
}

async function fetchOverpass() {
  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "User-Agent": "M3ALEM-PRO-DailyLeadFinder/1.0 (public business directory research)"
        },
        body: "data=" + encodeURIComponent(QUERY),
        signal: AbortSignal.timeout(75000)
      });
      if (!response.ok) throw new Error("Overpass HTTP " + response.status);
      const data = await response.json();
      if (!Array.isArray(data.elements)) throw new Error("Overpass returned an unexpected response.");
      return data.elements;
    } catch (error) {
      lastError = error;
      console.warn("One public map endpoint was unavailable; trying the backup endpoint.");
    }
  }
  throw new Error("All free OpenStreetMap endpoints failed: " + (lastError?.message || "unknown error"));
}

function addressFrom(tags) {
  return [
    tags["addr:street"], tags["addr:suburb"], tags["addr:city"] || "Marrakech"
  ].filter(Boolean).join(", ") || "Marrakech";
}

async function main() {
  console.log("Searching public OpenStreetMap business listings around Marrakech.");
  const existing = readExisting();
  const seenPhones = new Set(existing.map(item => String(item.wa || item.phone || "").replace(/\\D/g, "")).filter(Boolean));
  const seenIds = new Set(existing.map(item => String(item.id || "")));
  const elements = await fetchOverpass();
  const candidates = [];

  for (const element of elements) {
    const tags = element.tags || {};
    const category = categoryFor(tags);
    const name = String(tags.name || tags["name:fr"] || "").trim();
    if (!category || !name) continue;

    const phoneRaw = tags["contact:phone"] || tags.phone || "";
    const phone = normalizeMoroccanPhone(phoneRaw);
    if (!phone) continue;

    const id = "osm-" + element.type + "-" + element.id;
    const phoneKey = phone.phone.replace(/\\D/g, "");
    if (seenIds.has(id) || seenPhones.has(phoneKey)) continue;
    seenIds.add(id);
    seenPhones.add(phoneKey);

    const center = element.center || element;
    const coords = Number.isFinite(center.lat) && Number.isFinite(center.lon)
      ? "&ll=" + center.lat + "," + center.lon
      : "";
    const website = tags.website || tags["contact:website"] || "";
    candidates.push({
      id,
      name,
      category,
      location: addressFrom(tags),
      phone: phone.phone,
      wa: phone.wa,
      isMobile: phone.isMobile,
      website,
      source: "https://www.openstreetmap.org/" + element.type + "/" + element.id,
      sourceProvider: "OpenStreetMap",
      service: category === "Conciergerie"
        ? "Maintenance technique pour locations et conciergeries"
        : category === "Riad"
          ? "Maintenance préventive et dépannage pour riads/hôtels"
          : category === "Immobilier"
            ? "Maintenance des biens et logements gérés"
            : "Climatisation, froid commercial, électricité et plomberie",
      priority: phone.isMobile ? "High" : "Medium",
      status: "new",
      addedAt: new Date().toISOString().slice(0, 10),
      phoneSource: "public_openstreetmap_listing",
      phoneVerified: false,
      whatsappVerified: false
    });
  }

  const updated = [...candidates, ...existing];
  fs.writeFileSync(LEADS_FILE, JSON.stringify(updated, null, 2) + "\\n", "utf8");
  console.log("Public map listings scanned: " + elements.length);
  console.log("New unique businesses with valid Moroccan phone numbers: " + candidates.length);
  console.log("Existing leads preserved: " + existing.length);
  console.log("Total records ready for private Firestore sync: " + updated.length);
  if (!candidates.length) {
    console.log("No new phone-bearing businesses were found today. Existing records were preserved.");
  }
}

main().catch(error => {
  console.error("Daily lead search failed:", error.message);
  process.exit(1);
});
