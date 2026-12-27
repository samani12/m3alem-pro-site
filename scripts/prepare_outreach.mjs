/**
 * M3ALEM-PRO Outreach Prep Agent
 * Creates a reviewed-message queue from public business leads.
 * It NEVER sends messages and never treats a mobile number as verified WhatsApp.
 */
import fs from "node:fs";
import path from "node:path";

const leadsPath = path.resolve("leads.json");
const outputPath = path.resolve("outreach_queue.json");
const leads = JSON.parse(fs.readFileSync(leadsPath, "utf8"));

const labels = {
  Conciergerie: { fr: "conciergeries et logements Airbnb", darija: "الكونسييرجري وشقق Airbnb" },
  Riad: { fr: "riads et hôtels", darija: "الرياضات والفنادق" },
  Restaurant: { fr: "restaurants et cafés", darija: "المطاعم والمقاهي" },
  Immobilier: { fr: "gestionnaires immobiliers", darija: "شركات التسيير العقاري" },
};

function normalizePhone(value = "") {
  let digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("00212")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) digits = "212" + digits.slice(1);
  return /^212[567]\d{8}$/.test(digits) ? digits : "";
}

const seen = new Set();
const queue = [];

for (const lead of leads) {
  const phone = normalizePhone(lead.phone || lead.wa || "");
  if (!phone || seen.has(phone)) continue;
  seen.add(phone);

  const category = labels[lead.category] || { fr: "établissements professionnels", darija: "المؤسسات المهنية" };
  const name = String(lead.name || "Bonjour").trim();
  const location = String(lead.location || "Marrakech").trim();
  const mobile = phone.startsWith("2126") || phone.startsWith("2127");
  const fr = "Bonjour " + name + ",\n\nJe suis Karim de M3ALEM-PRO, prestataire de maintenance technique à Marrakech (climatisation, électricité, plomberie, chauffe-eau et électroménager).\n\nNous accompagnons les " + category.fr + " pour l'entretien et le dépannage, avec possibilité d'étudier un suivi préventif selon les équipements.\n\nVotre établissement se trouve à " + location + ". Seriez-vous la bonne personne à contacter pour les questions de maintenance ?\n\nMerci et bonne journée.\nKarim — M3ALEM-PRO\nWhatsApp : +212 632-280240\nhttps://samani12.github.io/m3alem-pro-site/";
  const darija = "السلام عليكم، معاكم كريم من M3ALEM-PRO بمراكش. كنقدم خدمات الصيانة التقنية: الكليماتيزور، الكهرباء، السباكة، الشوفو والأجهزة المنزلية.\n\nكنعاون " + category.darija + " فالصيانة والإصلاحات، وممكن ندرسو معاكم صيانة وقائية حسب التجهيزات.\n\nالمؤسسة ديالكم كاينة فـ " + location + ". واش ممكن نتواصل مع الشخص المسؤول على الصيانة؟\n\nشكراً على وقتكم.\nكريم — M3ALEM-PRO\nWhatsApp: +212 632-280240\nhttps://samani12.github.io/m3alem-pro-site/";
  const waLink = mobile ? "https://wa.me/" + phone + "?text=" + encodeURIComponent(fr) : "";

  queue.push({
    id: lead.id || "lead-" + phone,
    name,
    category: lead.category || "Other",
    location,
    phone: "+" + phone,
    phone_type: mobile ? "mobile_whatsapp_unverified" : "landline",
    source: lead.source || "",
    priority: lead.priority || "Medium",
    status: "draft_ready_review_required",
    message_fr: fr,
    message_darija: darija,
    whatsapp_click_to_chat: waLink,
    consent_status: "unknown_do_not_automatically_send",
  });
}

const result = {
  generated_at: new Date().toISOString(),
  total_source_leads: leads.length,
  unique_valid_phone_leads: queue.length,
  whatsapp_numbers_unverified: queue.filter((x) => x.phone_type === "mobile_whatsapp_unverified").length,
  messages_are_drafts_only: true,
  automatic_sending: false,
  leads: queue,
};

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + "\n", "utf8");
console.log("Prepared " + queue.length + " unique outreach drafts; no messages were sent.");
