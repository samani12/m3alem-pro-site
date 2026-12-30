import fs from "node:fs";

const file = "cyber-defense/agent-registry.json";
const policy = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];
const allowedTeams = new Set(["blue", "red", "purple"]);
const allowedActions = new Set(["read", "report", "classify", "static_analysis", "fixture_test"]);

if (policy.schemaVersion !== 1) errors.push("Unsupported schemaVersion.");
if (policy.mode !== "safe") errors.push("V1 must remain in safe mode.");
if (policy.defaultDecision !== "deny") errors.push("Default decision must be deny.");
if (!Array.isArray(policy.agents) || policy.agents.length < 1) errors.push("At least one agent must be registered.");

const ids = new Set();
for (const agent of policy.agents ?? []) {
  if (!agent.id || ids.has(agent.id)) errors.push("Agent IDs must be present and unique: " + agent.id);
  ids.add(agent.id);
  if (!allowedTeams.has(agent.team)) errors.push(agent.id + ": invalid team.");
  if (agent.enabled !== false) errors.push(agent.id + ": agents must remain disabled until separately approved.");
  if (!agent.guardian) errors.push(agent.id + ": guardian is required.");
  if (!Array.isArray(agent.tools) || agent.tools.length === 0) errors.push(agent.id + ": explicit tool allowlist required.");
  if (!Array.isArray(agent.dataScopes)) errors.push(agent.id + ": dataScopes must be explicit.");
  for (const action of agent.actions ?? []) {
    if (!allowedActions.has(action)) errors.push(agent.id + ": action is not permitted in V1: " + action);
  }
  for (const tool of agent.tools ?? []) {
    if (!tool.startsWith("github.read_") && tool !== "security.read_redacted_events") {
      errors.push(agent.id + ": tool is not read-only or not allowlisted: " + tool);
    }
  }
}
if (policy.guardians?.required !== true || policy.guardians?.onePerAgent !== true) errors.push("A Guardian is required for every agent.");
if (policy.guardians?.mayModifyOwnPolicy !== false || policy.guardians?.mayEnableOwnAgent !== false || policy.guardians?.mayGrantPermissions !== false) {
  errors.push("Guardians must not modify policy, self-enable, or grant permissions.");
}
if (!Array.isArray(policy.ownerApprovalRequiredFor) || !policy.ownerApprovalRequiredFor.includes("deploy") || !policy.ownerApprovalRequiredFor.includes("permission_change")) {
  errors.push("Sensitive actions must require owner approval.");
}
if (policy.audit?.required !== true || policy.audit?.redactSecrets !== true || policy.audit?.redactCustomerPersonalData !== true) {
  errors.push("Auditing and redaction must be mandatory.");
}
if (!Array.isArray(policy.prohibitedActions) || !policy.prohibitedActions.includes("exploit") || !policy.prohibitedActions.includes("production_scan")) {
  errors.push("Prohibited action list is incomplete.");
}
if (errors.length) {
  console.error("Cyber Defense policy validation FAILED:");
  for (const error of errors) console.error("- " + error);
  process.exit(1);
}
console.log("Cyber Defense policy validation passed.");
console.log("Agents registered: " + policy.agents.length + "; enabled: 0; default decision: deny.");
