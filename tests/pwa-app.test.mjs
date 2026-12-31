import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../app/index.html", import.meta.url), "utf8");
const manifestText = await readFile(new URL("../app/manifest.webmanifest", import.meta.url), "utf8");
const sw = await readFile(new URL("../app/sw.js", import.meta.url), "utf8");
const manifest = JSON.parse(manifestText);

assert.match(html, /rel="manifest"/, "App HTML must reference its manifest");
assert.match(html, /serviceWorker\.register/, "App HTML must register the service worker");
assert.equal(manifest.name, "M3ALEM-PRO", "Manifest app name must be stable");
assert.equal(manifest.display, "standalone", "Manifest must request standalone display");
assert.ok(manifest.start_url && manifest.scope, "Manifest must define start URL and scope");
assert.ok(manifest.icons?.some(icon => icon.src === "./icon.svg"), "Manifest must include app icon");
assert.match(sw, /m3alem-pro-app-shell-v1/, "Service worker must use a versioned cache");
assert.doesNotMatch(sw, /localStorage|indexedDB|FIREBASE_SERVICE_ACCOUNT_JSON/, "Service worker must not cache credentials or customer storage");
console.log("PWA foundation checks passed.");
