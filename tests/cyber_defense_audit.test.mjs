import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("security audit baseline is intentionally read-only", () => {
  const source = fs.readFileSync(new URL("../scripts/cyber_defense_audit.mjs", import.meta.url), "utf8");
  assert.match(source, /git",\s*\["ls-files"/);
  assert.doesNotMatch(source, /fetch\s*\(|https?:\/\//);
  assert.doesNotMatch(source, /deleteFile|updateFile|firestore\.googleapis\.com/i);
});

test("audit detects high-confidence credential patterns without printing values", () => {
  const source = fs.readFileSync(new URL("../scripts/cyber_defense_audit.mjs", import.meta.url), "utf8");
  assert.match(source, /PRIVATE_KEY_MATERIAL/);
  assert.match(source, /GITHUB_TOKEN_LITERAL/);
  assert.match(source, /SERVICE_ACCOUNT_PRIVATE_KEY/);
  assert.match(source, /value is intentionally hidden/);
});
