import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const MAX_REQUESTS = 3;
export const MAX_RESULTS = 20;
const ROOT = process.cwd();
const OUTPUT = path.join(ROOT, "agents/output/new-leads.json");
const STATE = path.join(ROOT, "agents/state/seen-hashes.json");
const LOG = path.join(ROOT, "agents/logs/search.jsonl");
const DENIED_HOSTS = ["facebook.com","instagram.com","tripadvisor.com","booking.com","expedia.com","yelp.com","google.com","maps.google.com","tiktok.com","linkedin.com","yellowpages.com","pagesjaunes.ma","goafricaonline.com"];

const QUERIES = [
  { q: "riad Marrakech Medina", category: "Riad" },
  { q: "hotel Marrakech", category: "Hotel" },
  { q: "cafe Marrakech Gueliz", category: "Cafe" },
  { q: "conciergerie Marrakech", category: "Conciergerie" },
  { q: "restaurant cafe Marrakech", category: "Cafe" }
];

const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
};
const clean = (v, max=180) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0,max);
const sha = value => crypto.createHash("sha256").update(String(value)).digest("hex");

export function normalizePhone(raw="") {
  let digits = String(raw).replace(/\D/g, "");
  if (digits.startsWith("00212")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) digits = "212" + digits.slice(1);
  return /^212[567]\d{8}$/.test(digits) ? "+" + digits : "";
}

export function officialWebsite(raw="") {
  try {
    const url = new URL(String(raw).trim());
    if (url.protocol !== "https:" || !url.hostname) return "";
    const host = url.hostname.toLowerCase().replace(/^www\./,"");
    url.hostname = host;
    if (DENIED_HOSTS.some(d => host === d || host.endsWith("." + d))) return "";
    if (!host.includes(".")) return "";
    url.hash = "";
    url.search = "";
    return url.toString().replace(/\/$/,"");
  } catch { return ""; }
}

export function selectQueries(date=new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  return Array.from({length:MAX_REQUESTS}, (_,i)=>QUERIES[(day+i)%QUERIES.length]);
}

function fingerprintKeys(lead) {
  const keys=[];
  if (lead.place_id) keys.push("place:"+String(lead.place_id));
  const phone=normalizePhone(lead.phone || lead.wa || "");
  if (phone) keys.push("phone:"+phone);
  const website=officialWebsite(lead.website || lead.source || "");
  if (website) keys.push("site:"+new URL(website).hostname);
  return keys.map(sha);
}

export function normalizeCandidate(raw, query, now=new Date()) {
  const name=clean(raw?.title,120);
  const website=officialWebsite(raw?.website);
  if (!name || !website) return null;
  const placeId=clean(raw?.place_id || raw?.data_id,160);
  const phone=normalizePhone(raw?.phone);
  const id="auto-"+sha(placeId || (new URL(website).hostname+"|"+name.toLowerCase())).slice(0,24);
  return {
    id, name, category:query.category, location:clean(raw?.address || "Marrakech",180),
    phone:phone || "", wa:phone && /^\+212[67]/.test(phone) ? phone : "",
    website, source:website, source_type:"website_listed_on_business_profile",
    source_verification:"manual_review_required", place_id:placeId,
    priority:phone && /^\+212[67]/.test(phone) ? "High" : "Medium",
    addedAt:now.toISOString().slice(0,10)
  };
}

async function fetchQuery(query, apiKey) {
  const url=new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine","google_maps");
  url.searchParams.set("q",query.q);
  url.searchParams.set("ll","@31.6295,-7.9811,13z");
  url.searchParams.set("hl","fr");
  url.searchParams.set("num",String(MAX_RESULTS));
  url.searchParams.set("api_key",apiKey);
  const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error("Search provider returned HTTP "+response.status);
  const payload=await response.json();
  return Array.isArray(payload.local_results) ? payload.local_results.slice(0,MAX_RESULTS) : [];
}

export async function runSearch({apiKey=process.env.SERPAPI_KEY, date=new Date(), root=ROOT, fetcher=fetch}={}) {
  if (process.env.M3_AGENT_SEARCH_ENABLED === "false") return {disabled:true,requests:0,added:0};
  if (!apiKey) throw new Error("Missing SERPAPI_KEY; search agent stopped without making requests.");
  const statePath=path.join(root,"agents/state/seen-hashes.json");
  const leadsPath=path.join(root,"leads.json");
  const outPath=path.join(root,"agents/output/new-leads.json");
  const logPath=path.join(root,"agents/logs/search.jsonl");
  fs.mkdirSync(path.dirname(outPath),{recursive:true});
  fs.mkdirSync(path.dirname(statePath),{recursive:true});
  fs.mkdirSync(path.dirname(logPath),{recursive:true});
  const existing=readJson(leadsPath,[]);
  const state=readJson(statePath,{version:1,hashes:[],request_usage:{}});
  const seen=new Set(Array.isArray(state.hashes)?state.hashes:[]);
  for (const lead of Array.isArray(existing)?existing:[]) for (const key of fingerprintKeys(lead)) seen.add(key);
  const dayKey=date.toISOString().slice(0,10);
  const usage={...(state.request_usage||{})};
  const used=Math.max(0,Math.min(MAX_REQUESTS,Number(usage[dayKey])||0));
  const queries=selectQueries(date).slice(0,Math.max(0,MAX_REQUESTS-used));
  const added=[], counts={received:0,no_official_website:0,duplicates:0};
  let reserved=used;
  for (const query of queries) {
    // Reserve before the network call. A failed request still counts against today's ceiling.
    reserved++;
    usage[dayKey]=reserved;
    const cutoff=new Date(date);cutoff.setUTCDate(cutoff.getUTCDate()-31);
    const cutoffDay=cutoff.toISOString().slice(0,10);
    const retained=Object.fromEntries(Object.entries(usage).filter(([day])=>day>=cutoffDay));
    fs.writeFileSync(statePath,JSON.stringify({version:1,hashes:[...seen],request_usage:retained},null,2)+"\n");
    const url=new URL("https://serpapi.com/search.json");
    url.searchParams.set("engine","google_maps");
    url.searchParams.set("q",query.q);
    url.searchParams.set("ll","@31.6295,-7.9811,13z");
    url.searchParams.set("hl","fr");
    url.searchParams.set("num",String(MAX_RESULTS));
    url.searchParams.set("api_key",apiKey);
    const response=await fetcher(url,{signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error("Search provider returned HTTP "+response.status);
    const payload=await response.json();
    if (payload?.error) throw new Error("Search provider error: "+clean(payload.error,180));
    const rows=Array.isArray(payload.local_results)?payload.local_results.slice(0,MAX_RESULTS):[];
    counts.received+=rows.length;
    for (const raw of rows) {
      const candidate=normalizeCandidate(raw,query,date);
      if (!candidate) { counts.no_official_website++; continue; }
      const keys=fingerprintKeys(candidate);
      if (keys.some(key=>seen.has(key))) { counts.duplicates++; continue; }
      keys.forEach(key=>seen.add(key));
      added.push(candidate);
    }
  }
  const cutoffDay=new Date(date.getTime()-31*86400000).toISOString().slice(0,10);
  const retained=Object.fromEntries(Object.entries(usage).filter(([day])=>day>=cutoffDay));
  fs.writeFileSync(outPath,JSON.stringify({generated_at:date.toISOString(),requests:queries.length,request_limit:MAX_REQUESTS,daily_requests_used:used+queries.length,results:added.length,leads:added},null,2)+"\n");
  fs.writeFileSync(statePath,JSON.stringify({version:1,hashes:[...seen],request_usage:retained},null,2)+"\n");
  const log={at:date.toISOString(),agent:"search",requests:queries.length,daily_requests_used:used+queries.length,daily_request_limit:MAX_REQUESTS,received:counts.received,rejected_without_official_website:counts.no_official_website,duplicates:counts.duplicates,added:added.length};
  fs.appendFileSync(logPath,JSON.stringify(log)+"\n");
  return log;
}
if (process.argv[1] && import.meta.url === new URL("file://"+path.resolve(process.argv[1])).href) {
  runSearch().then(result=>console.log(JSON.stringify(result))).catch(error=>{console.error("Search agent stopped:",error.message);process.exitCode=1;});
}
