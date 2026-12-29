import fs from "node:fs";
import path from "node:path";

const ROOT=process.cwd();
const clean=(v,max=120)=>String(v??"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim().slice(0,max);
export function normalizeMoroccanPhone(value=""){
 let d=String(value).replace(/\D/g,"");
 if(d.startsWith("00212"))d=d.slice(2);
 if(d.startsWith("0")&&d.length===10)d="212"+d.slice(1);
 return /^212[567]\d{8}$/.test(d)?"+"+d:"";
}
export function createDraft(lead){
 const name=clean(lead.name,"Bonjour")||"Bonjour";
 const location=clean(lead.location,"Marrakech")||"Marrakech";
 const category=clean(lead.category,"établissement professionnel")||"établissement professionnel";
 const phone=normalizeMoroccanPhone(lead.phone||lead.wa||"");
 const mobile=/^\+212[67]/.test(phone);
 const fr="Bonjour "+name+",\n\nJe suis Karim de M3ALEM-PRO, prestataire de maintenance technique à Marrakech (climatisation, électricité, plomberie, chauffe-eau et électroménager).\n\nNous accompagnons les "+category.toLowerCase()+" pour l'entretien et le dépannage. Nous pouvons étudier un suivi préventif selon vos équipements.\n\nVotre établissement se trouve à "+location+". Seriez-vous la bonne personne à contacter pour les besoins de maintenance ?\n\nMerci pour votre temps.\nKarim — M3ALEM-PRO";
 const ar="السلام عليكم "+name+"،\n\nمعاكم كريم من M3ALEM-PRO بمراكش. كنقدم خدمات الصيانة التقنية: التكييف، الكهرباء، السباكة، سخانات الماء والأجهزة المنزلية.\n\nكنعاون المؤسسات المهنية فالصيانة والإصلاح، وممكن ندرسو معاكم متابعة وقائية حسب التجهيزات ديالكم.\n\nواش ممكن نتواصل مع الشخص المسؤول على الصيانة؟ شكراً على وقتكم.\nكريم — M3ALEM-PRO";
 return {id:clean(lead.id,100),name,category,location,phone,source:clean(lead.website||lead.source,500),message_fr:fr,message_ar:ar,whatsapp_click_to_chat:mobile?"https://wa.me/"+phone.replace("+","")+"?text="+encodeURIComponent(fr):"",status:"draft_only_requires_human_review",automatic_sending:false,consent_status:"unknown_do_not_send_automatically"};
}
export function prepareDrafts(leads=[]){return leads.filter(x=>x&&typeof x==="object").map(createDraft);}
export function runMessages({root=ROOT}={}){
 if(process.env.M3_AGENT_MESSAGES_ENABLED==="false")return {disabled:true,drafts:0};
 const input=path.join(root,"agents/output/new-leads.json");
 const output=path.join(root,"agents/output/message-drafts.json");
 const log=path.join(root,"agents/logs/messages.jsonl");
 let payload={leads:[]};try{payload=JSON.parse(fs.readFileSync(input,"utf8"));}catch{}
 const drafts=prepareDrafts(Array.isArray(payload.leads)?payload.leads:[]);
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.mkdirSync(path.dirname(log),{recursive:true});
 fs.writeFileSync(output,JSON.stringify({generated_at:new Date().toISOString(),total:drafts.length,automatic_sending:false,drafts},null,2)+"\n");
 fs.appendFileSync(log,JSON.stringify({at:new Date().toISOString(),agent:"messages",drafts:drafts.length,sent:0})+"\n");
 return {agent:"messages",drafts:drafts.length,sent:0};
}
if(process.argv[1]&&import.meta.url===new URL("file://"+path.resolve(process.argv[1])).href)console.log(JSON.stringify(runMessages()));
