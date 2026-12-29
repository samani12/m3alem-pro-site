import test from "node:test";
import assert from "node:assert/strict";
import {normalizePhone,officialWebsite,selectQueries,normalizeCandidate} from "../search.mjs";

test("normalizes Moroccan mobile and landline numbers",()=>{
  assert.equal(normalizePhone("06 12 34 56 78"),"+212612345678");
  assert.equal(normalizePhone("+212 5 24 00 00 00"),"+212524000000");
  assert.equal(normalizePhone("123"),"");
});

test("accepts HTTPS business domains and rejects directories/social sources",()=>{
  assert.equal(officialWebsite("https://www.riad-example.ma/contact"),"https://riad-example.ma/contact");
  assert.equal(officialWebsite("https://www.tripadvisor.com/Hotel"),"");
  assert.equal(officialWebsite("http://example.ma"),"");
});

test("rotates no more than three queries per run",()=>{
  assert.equal(selectQueries(new Date("2026-12-29T00:00:00Z")).length,3);
});

test("candidate requires a listed business website and marks it for manual verification",()=>{
  assert.equal(normalizeCandidate({title:"Riad A"}, {category:"Riad"}),null);
  const x=normalizeCandidate({title:"Riad A",website:"https://riada.example",phone:"0612345678",place_id:"p1"},{category:"Riad"},new Date("2026-12-29T00:00:00Z"));
  assert.equal(x.source_verification,"manual_review_required");
  assert.equal(x.phone,"+212612345678");
});

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {runSearch} from "../search.mjs";

test("enforces a hard three-request UTC daily cap across repeated runs",async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),"m3-search-test-"));
 fs.mkdirSync(path.join(root,"agents/state"),{recursive:true});
 fs.mkdirSync(path.join(root,"agents/output"),{recursive:true});
 fs.mkdirSync(path.join(root,"agents/logs"),{recursive:true});
 fs.writeFileSync(path.join(root,"leads.json"),"[]");
 fs.writeFileSync(path.join(root,"agents/state/seen-hashes.json"),'{"version":1,"hashes":[]}');
 let calls=0;
 const fetcher=async()=>{calls++;return {ok:true,json:async()=>({local_results:[]})};};
 const date=new Date("2026-12-29T10:00:00Z");
 const first=await runSearch({apiKey:"unit-test-key",date,root,fetcher});
 const second=await runSearch({apiKey:"unit-test-key",date,root,fetcher});
 assert.equal(first.requests,3);
 assert.equal(second.requests,0);
 assert.equal(calls,3);
 const state=JSON.parse(fs.readFileSync(path.join(root,"agents/state/seen-hashes.json"),"utf8"));
 assert.equal(state.request_usage["2026-12-29"],3);
 fs.rmSync(root,{recursive:true,force:true});
});
