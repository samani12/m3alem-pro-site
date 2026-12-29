import fs from "node:fs";
import path from "node:path";
const ROOT=process.cwd();
const read=(p,fallback)=>{try{return JSON.parse(fs.readFileSync(p,"utf8"));}catch{return fallback;}};
export function buildReport({newLeads=[],drafts=[],existingLeads=[],now=new Date()}={}){
 const due=[];
 let followupDataAvailable=false;
 for(const lead of existingLeads){
  if(!lead||typeof lead!=="object")continue;
  const raw=lead.next_follow_up_at||lead.follow_up_at||lead.followUpAt;
  const status=String(lead.status||"").toLowerCase();
  if(raw||["follow_up_due","relance_due"].includes(status))followupDataAvailable=true;
  if(raw){
   const time=Date.parse(raw);
   const closed=["done","closed","completed","paid","won","lost"].includes(status);
   if(Number.isFinite(time)&&time<=now.getTime()&&!closed)due.push({id:String(lead.id||""),name:String(lead.name||""),status:lead.status||"unspecified",due_at:raw});
  }
 }
 const date=now.toISOString().slice(0,10);
 return {date,generated_at:now.toISOString(),new_leads_count:newLeads.length,message_drafts_count:drafts.length,followup_data_available:followupDataAvailable,followups_due_count:followupDataAvailable?due.length:null,followups_due:due,notes:followupDataAvailable?[]:["Aucune donnée de relance exploitable trouvée dans leads.json; le nombre de suivis dus n'est pas déterminable."]};
}
export function toMarkdown(r){
 const follow=r.followup_data_available?String(r.followups_due_count):"Non disponible (champs de suivi absents)";
 return "# Rapport quotidien M3ALEM-PRO — "+r.date+"\n\n- Nouveaux prospects détectés : **"+r.new_leads_count+"**\n- Brouillons de messages préparés : **"+r.message_drafts_count+"**\n- Relances dues : **"+follow+"**\n\n"+(r.followups_due.length?"## Relances à examiner\n"+r.followups_due.map(x=>"- "+(x.name||x.id)+" — "+x.status+" — échéance "+x.due_at).join("\n"):"Aucune relance due confirmée dans les données disponibles.")+"\n\nLes messages restent des brouillons. Aucun message n'a été envoyé.";
}
export function runReport({root=ROOT,now=new Date()}={}){
 if(process.env.M3_AGENT_REPORTS_ENABLED==="false")return {disabled:true};
 const out=path.join(root,"agents/output"),logs=path.join(root,"agents/logs");
 const fresh=read(path.join(out,"new-leads.json"),{leads:[]});
 const drafts=read(path.join(out,"message-drafts.json"),{drafts:[]});
 const existing=read(path.join(root,"leads.json"),[]);
 const report=buildReport({newLeads:Array.isArray(fresh.leads)?fresh.leads:[],drafts:Array.isArray(drafts.drafts)?drafts.drafts:[],existingLeads:Array.isArray(existing)?existing:[],now});
 fs.mkdirSync(out,{recursive:true});fs.mkdirSync(logs,{recursive:true});
 fs.writeFileSync(path.join(out,"daily-report.json"),JSON.stringify(report,null,2)+"\n");
 fs.writeFileSync(path.join(out,"daily-report.md"),toMarkdown(report)+"\n");
 fs.appendFileSync(path.join(logs,"reports.jsonl"),JSON.stringify({at:now.toISOString(),agent:"reports",new_leads:report.new_leads_count,drafts:report.message_drafts_count,followup_data_available:report.followup_data_available,followups_due:report.followups_due_count})+"\n");
 return {agent:"reports",new_leads:report.new_leads_count,drafts:report.message_drafts_count,followups_due:report.followups_due_count};
}
if(process.argv[1]&&import.meta.url===new URL("file://"+path.resolve(process.argv[1])).href)console.log(JSON.stringify(runReport()));
