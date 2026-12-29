import test from "node:test";
import assert from "node:assert/strict";
import {buildReport,toMarkdown} from "../daily-report.mjs";

test("reports due follow-ups from dates and excludes closed leads without exposing names",()=>{
 const r=buildReport({existingLeads:[
  {id:"a",name:"Private Riad",status:"contacted",next_follow_up_at:"2026-12-28T10:00:00Z"},
  {id:"b",name:"Private Hotel",status:"closed",next_follow_up_at:"2026-12-28T10:00:00Z"}
 ],now:new Date("2026-12-29T10:00:00Z")});
 assert.equal(r.followup_data_available,true);
 assert.equal(r.followups_due_count,1);
 assert.equal(JSON.stringify(r).includes("Private Riad"),false);
 assert.equal(JSON.stringify(r).includes("Private Hotel"),false);
});
test("does not invent zero follow-ups when fields are absent",()=>{
 const r=buildReport({existingLeads:[{id:"x",name:"Cafe X"}]});
 assert.equal(r.followup_data_available,false);
 assert.equal(r.followups_due_count,null);
 assert.match(toMarkdown(r),/Non disponible/);
});
test("counts new leads and message drafts without including their contents",()=>{
 const r=buildReport({newLeads:[{id:"1",name:"Private lead"}],drafts:[{id:"1",message_fr:"Private message"}]});
 assert.equal(r.new_leads_count,1);
 assert.equal(r.message_drafts_count,1);
 assert.equal(JSON.stringify(r).includes("Private lead"),false);
 assert.equal(JSON.stringify(r).includes("Private message"),false);
});
