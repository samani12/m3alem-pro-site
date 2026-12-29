import test from "node:test";
import assert from "node:assert/strict";
import {normalizeMoroccanPhone,createDraft,prepareDrafts} from "../prepare-drafts.mjs";

test("validates Moroccan phone numbers without assuming WhatsApp consent",()=>{
 assert.equal(normalizeMoroccanPhone("06 12 34 56 78"),"+212612345678");
 assert.equal(normalizeMoroccanPhone("0524000000"),"+212524000000");
 assert.equal(normalizeMoroccanPhone("abc"),"");
});
test("creates French and Arabic drafts but never sends",()=>{
 const d=createDraft({id:"x1",name:"Riad Test",category:"Riad",location:"Marrakech",phone:"0612345678"});
 assert.match(d.message_fr,/Bonjour Riad Test/);
 assert.match(d.message_ar,/السلام عليكم/);
 assert.equal(d.automatic_sending,false);
 assert.equal(d.status,"draft_only_requires_human_review");
 assert.match(d.whatsapp_click_to_chat,/^https:\/\/wa\.me\//);
});
test("creates drafts for website-only leads without inventing a phone",()=>{
 const d=prepareDrafts([{id:"x2",name:"Hotel Test",website:"https://hotel.example"}])[0];
 assert.equal(d.phone,"");
 assert.equal(d.whatsapp_click_to_chat,"");
});
