import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const findings = [];
const add = (severity, code, file, message) => findings.push({ severity, code, file, message });

function trackedFiles() {
  const result = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" });
  if (result.status !== 0) throw new Error("Unable to enumerate tracked files safely.");
  return result.stdout.split("\0").filter(Boolean);
}

function inspectFile(relative) {
  const normalized = relative.replaceAll("\\", "/");
  const base = path.posix.basename(normalized).toLowerCase();
  if (base === "leads.json" || base === "outreach_queue.json") add("high", "PRIVATE_DATA_FILE_TRACKED", normalized, "A private lead or outreach data file is tracked by Git.");
  if (/^\.env($|\.)/.test(base) && !/\.example$|\.sample$/.test(base)) add("high", "ENV_FILE_TRACKED", normalized, "An environment file is tracked by Git.");
  if (/service.?account.*\.json$/i.test(base) || /firebase.*private.*\.json$/i.test(base)) add("critical", "SERVICE_ACCOUNT_FILE_TRACKED", normalized, "A service-account credential file appears to be tracked.");

  let content;
  try { content = fs.readFileSync(path.join(ROOT, relative), "utf8"); } catch { return; }
  if (content.includes("\0")) return;
  const checks = [
    ["PRIVATE_KEY_MATERIAL", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
    ["GITHUB_TOKEN_LITERAL", /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
    ["GOOGLE_API_KEY_LITERAL", /\bAIza[0-9A-Za-z_-]{30,}\b/],
    ["SERVICE_ACCOUNT_PRIVATE_KEY", /"private_key"\s*:\s*"-----BEGIN/],
  ];
  for (const [code, pattern] of checks) if (pattern.test(content)) add("critical", code, normalized, "A high-confidence credential pattern was detected; the value is intentionally hidden.");

  if (normalized.startsWith(".github/workflows/")) {
    if (/pull_request_target/i.test(content)) add("high", "PR_TARGET_WORKFLOW", normalized, "Workflow uses pull_request_target; review privileged execution boundaries.");
    if (/permissions:\s*write-all/i.test(content)) add("high", "BROAD_WORKFLOW_PERMISSIONS", normalized, "Workflow requests write-all permissions.");
    if (/\bsecrets\.[A-Z0-9_]+/i.test(content) && /pull_request:/i.test(content)) add("medium", "SECRET_REFERENCE_IN_PR_WORKFLOW", normalized, "Workflow references secrets and pull_request; verify fork-safe handling.");
  }
  if (normalized === "firestore.rules") {
    const deny = /match\s+\/\{document=\*\*\}[\s\S]*?allow\s+read,\s*write:\s*if\s+false\s*;/i.test(content);
    if (!deny) add("high", "FIRESTORE_CATCHALL_DENY_MISSING", normalized, "Could not confirm a catch-all deny rule.");
    if (/allow\s+read,\s*write:\s*if\s+true\s*;/i.test(content)) add("critical", "FIRESTORE_PUBLIC_ACCESS", normalized, "A public allow-all Firestore rule was detected.");
  }
}

const files = trackedFiles();
for (const file of files) inspectFile(file);
const rank = { critical: 0, high: 1, medium: 2, low: 3 };
findings.sort((a, b) => rank[a.severity] - rank[b.severity] || a.file.localeCompare(b.file));
const summary = Object.fromEntries(["critical", "high", "medium", "low"].map(level => [level, findings.filter(f => f.severity === level).length]));
const report = { schema_version: 1, generated_at: new Date().toISOString(), mode: "static_read_only", files_scanned: files.length, summary, findings };
const output = process.env.CYBER_REPORT_PATH || "cyber-defense-report.json";
fs.writeFileSync(output, JSON.stringify(report, null, 2) + "\n", { mode: 0o600 });
console.log("Cyber Defense static audit complete.");
console.log("Files scanned: " + files.length);
console.log("Findings: " + JSON.stringify(summary));
console.log("Report: " + output + " (local artifact; inspect before sharing)");
if (summary.critical > 0 || summary.high > 0) process.exitCode = 1;
