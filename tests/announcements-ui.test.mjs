import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { normalizeAnnouncements } from "../ai/announcement-client.js";

const html = fs.readFileSync(new URL("../announcements.html", import.meta.url), "utf8");
const source = fs.readFileSync(new URL("../ai/announcements.js", import.meta.url), "utf8");
const client = fs.readFileSync(new URL("../ai/announcement-client.js", import.meta.url), "utf8");

test("announcements page uses the public API and renders service text as textContent", () => {
  assert.match(html, /type="module" src="ai\/announcements\.js"/u);
  assert.match(client, /https:\/\/api\.sunland\.dev\/v1\/announcements/u);
  assert.match(source, /title\.textContent = item\.title/u);
  assert.match(source, /content\.textContent = item\.content/u);
  assert.doesNotMatch(source, /innerHTML/u);
  assert.match(client, /personal \? INBOX_URL : PUBLIC_URL, credential/u);
  assert.match(client, /request\(PUBLIC_URL\)/u);
  assert.match(client, /filter: "user_id=eq\." \+ credential.userId/u);
});

test("announcement responses default historical rows to dot, version one, and neutral priority", () => {
  const legacy = { id: "legacy", title: "Title", content: "Body" };
  const inbox = normalizeAnnouncements({ items: [legacy, { ...legacy, id: "confirm", version: 2, mode: "confirm", priority: 8 }], unreadCount: 102 }, true);
  assert.deepEqual(inbox.items.map(({ version, mode, priority }) => [version, mode, priority]), [
    [1, "dot", 0],
    [2, "confirm", 8],
  ]);
  assert.equal(inbox.unreadCount, 102);
  assert.equal(normalizeAnnouncements({ items: [legacy], unreadCount: 9 }, false).unreadCount, 0);
});

test("AI maintenance gate reads only existing global config and keeps settings plus announcements reachable", () => {
  const source = fs.readFileSync(new URL("../ai/app.js", import.meta.url), "utf8");
  assert.match(source, /publicSupabase\s*\.from\("app_config"\)/u);
  assert.match(source, /\.eq\("config_key", "global"\)/u);
  assert.match(source, /maintenance_enabled,maintenance_title,maintenance_message,maintenance_estimated_end/u);
  assert.match(source, /\[\["设置", "ai_settings\.html"\], \["公告", "announcements\.html"\]\]/u);
  assert.ok(source.indexOf("await holdForMaintenanceIfEnabled()") < source.lastIndexOf("window.__SUNLAND_AI_REVEAL__"));
});

test("all AI entry pages load the shared Supabase maintenance gate", () => {
  const pages = [
    "login.html",
    "ai_settings.html",
    "copilot.html",
    "download.html",
    "announcements.html",
    "pro_activation_support.html",
    "verify.html",
  ];
  for (const page of pages) {
    const html = fs.readFileSync(new URL(`../${page}`, import.meta.url), "utf8");
    assert.match(html, /p\/vendor\/supabase-2\.110\.7\.js/u, `${page} must load Supabase`);
    assert.match(html, /ai\/maintenance\.js\?v=[^"]+/u, `${page} must load maintenance gate`);
  }
  const source = fs.readFileSync(new URL("../ai/maintenance.js", import.meta.url), "utf8");
  assert.match(source, /from\("app_config"\)/u);
  assert.match(source, /\.eq\("config_key", "global"\)/u);
  assert.match(source, /maintenance_enabled,maintenance_title,maintenance_message,maintenance_estimated_end/u);
  assert.match(source, /maintenance_enabled === true/u);
  assert.doesNotMatch(source, /innerHTML/u);
});
