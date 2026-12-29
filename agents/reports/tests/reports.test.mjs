import test from "node:test";
import assert from "node:assert/strict";
import {buildReport,toMarkdown} from "../daily-report.mjs";

test("reports due follow-ups only when dates exist and excludes closed leads",()=>{
 const r=buildReport({existingLeads:[
  {id:"a",name:"Riad A",status:"contacted",next_follow_up_at:"2026-12-28T10:00:00Z"},
  {id:"b",name:"Hotel B",status:"closed",next_follow_up_at:"2026-12-28T10:00:00Z"}
 ],now:new Date("2026-12-29T10:00:00Z")});
 assert.equal(r.followup_data_available,true);
 assert.equal(r.followups_due_count,1);
 assert.equal(r.followups_due[0].id,"a");
});
test("does not invent zero follow-ups when fields are absent",()=>{
 const r=buildReport({existingLeads:[{id:"x",name:"Cafe X"}]});
 assert.equal(r.followup_data_available,false);
 assert.equal(r.followups_due_count,null);
 assert.match(toMarkdown(r),/Non disponible/);
});
test("counts new leads and message drafts",()=>{
 const r=buildReport({newLeads:[{id:"1"},{id:"2"}],drafts:[{id:"1"}]});
 assert.equal(r.new_leads_count,2);
 assert.equal(r.message_drafts_count,1);
});
