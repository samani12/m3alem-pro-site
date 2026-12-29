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
