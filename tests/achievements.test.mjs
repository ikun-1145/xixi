import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { createAchievementsClient, isYongRedemption, selectAchievements } from "../ai/achievements-client.js";
import { createAchievementLetter, installAchievementReminders } from "../ai/achievement-reminders.js";

const fixture = (id, fields = {}) => ({
  id, texts: { zh: { name: id } }, category: "conversation", state: "unlocked", sort: 0,
  earnedAt: new Date().toISOString(), awardedAt: new Date().toISOString(), source: "live", artVersion: "1", hasArt: true, ...fields,
});
const catalog = (items, fields = {}) => ({
  items, notificationsEnabled: true, pending: false, hiddenCount: 1, ...fields,
});

test("filters hide anonymous or disabled items and order recent and upcoming unlocks", () => {
  const items = [fixture("history", { earnedAt: "2010-01-01" }), fixture("new"),
    fixture("hidden", { category: "hidden", state: "locked" }), fixture("disabled", { state: "disabled" }),
    fixture("forty", { state: "in_progress", progress: 40, target: 100 }), fixture("upcoming", { state: "upcoming" }),
    fixture("eighty", { state: "in_progress", progress: 4, target: 5 })];
  assert.deepEqual(selectAchievements({ items }, "recent").map(item => item.id), ["new", "history"]);
  assert.deepEqual(selectAchievements({ items }, "next").map(item => item.id), ["eighty", "forty", "upcoming"]);
  assert.deepEqual(selectAchievements({ items }, "hidden"), []);
  assert.equal(selectAchievements({ items }).length, 5);
});

test("only a recent live unlock from the real yong2027 activity qualifies for a success card", () => {
  const item = fixture("yong-2027", { activityId: "yong2027", earnedAt: "2027-01-02T09:28:00Z", awardedAt: "2027-01-02T09:30:00Z" });
  assert.equal(isYongRedemption(item), true);
  for (const fields of [{ activityId: "test" }, { source: "history" }, { source: "admin" }, { earnedAt: "2026-12-01" }, { earnedAt: null }]) {
    assert.equal(isYongRedemption({ ...item, ...fields }), false);
  }
});

test("in-flight catalog and private WebP cannot populate another account; only current account events refresh", async () => {
  let userId = "alice";
  let first = true;
  let finishAlice;
  const changed = [];
  const listeners = new Map();
  const calls = [];
  const client = createAchievementsClient({
    getCredential: () => ({ userId, token: `${userId}-token` }),
    onChange: value => changed.push(value),
    subscribe: async (owner, current, invalidate) => {
      listeners.set(owner, { current, invalidate });
      return () => {};
    },
    request: (url, options, credential) => {
      assert.equal(options.cache, "no-store");
      calls.push([credential.userId, url]);
      if (url.includes("/art/")) return Promise.resolve(new Response(new Blob(["webp"], { type: "image/webp" })));
      if (first) {
        first = false;
        return new Promise(resolve => { finishAlice = resolve; });
      }
      return Promise.resolve(Response.json(catalog([fixture(credential.userId)])));
    },
  });
  const request = client.refresh();
  const url = await client.art(fixture("badge"), "full");
  assert.ok(url?.startsWith("blob:"));
  assert.equal(await client.art(fixture("badge"), "full"), url);
  userId = "bob";
  assert.equal((await client.refresh()).items[0].id, "bob");
  finishAlice(Response.json(catalog([fixture("alice")])));
  assert.equal(await request, null);
  assert.equal(listeners.get("alice").current(), false);
  await assert.rejects(fetch(url));
  assert.equal(changed.some(snapshot => snapshot?.items[0]?.id === "alice"), false);
  assert.equal(listeners.get("bob").current(), true);
  listeners.get("bob").invalidate();
  await client.refresh();
  assert.equal(calls.filter(([owner, url]) => owner === "bob" && !url.includes("/art/")).length, 2);
  userId = null;
  client.syncIdentity();
  assert.equal(changed.at(-1), null);
});

test("a signal during a fetch is not lost and notification preference is server-scoped", async () => {
  const responses = [];
  const changes = [];
  const client = createAchievementsClient({
    getCredential: () => ({ userId: "alice", token: "fixture" }),
    onChange: value => changes.push(value),
    subscribe: null,
    request: async (_, options) => {
      if (options.method === "POST") {
        assert.deepEqual(JSON.parse(options.body), { action: "settings", enabled: false });
        return Response.json({ enabled: false });
      }
      return new Promise(resolve => responses.push(resolve));
    },
  });
  const first = client.refresh();
  client.refresh(true);
  responses[0](Response.json(catalog([])));
  await new Promise(resolve => setImmediate(resolve));
  responses[1](Response.json(catalog([fixture("fresh")])));
  assert.equal((await first).items[0].id, "fresh");
  assert.equal(await client.settings(false), false);
  assert.equal(changes.at(-1).notificationsEnabled, false);
});

test("letter has one status region for both kinds of unlocks and safely renders server text", t => {
  const dom = new JSDOM("<!doctype html>");
  const original = globalThis.document;
  globalThis.document = dom.window.document;
  t.after(() => { globalThis.document = original; dom.window.close(); });
  const name = "<img src=x onerror=alert(1)>";
  const letter = createAchievementLetter({ recent: [fixture("yong-2027", {
    activityId: "yong2027", texts: { zh: { name } },
  })], historicalCount: 5 }, () => {});
  assert.match(letter.textContent, /兑换成功/);
  assert.match(letter.textContent, /补发 5 项历史成就/);
  assert.ok(letter.textContent.includes(name));
  assert.equal(letter.querySelectorAll('[role="status"]').length, 1);
  assert.equal(letter.querySelector("img"), null);
  assert.equal(letter.querySelector("a").getAttribute("href"), "achievements.html?badge=yong-2027");
});

test("reminders wait until the chat is idle and do not move focus", { timeout: 3000 }, async t => {
  const dom = new JSDOM('<textarea id="composer"></textarea><button type="button">Keep focus</button>', { pretendToBeVisual: true });
  const original = [globalThis.window, globalThis.document];
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  t.after(() => {
    globalThis.window.dispatchEvent(new dom.window.Event("pagehide"));
    [globalThis.window, globalThis.document] = original;
    dom.window.close();
  });
  t.mock.method(globalThis, "setInterval", () => 0);
  let busy = true;
  const checkedWhileBusy = Promise.withResolvers();
  const rendered = Promise.withResolvers();
  const observer = new dom.window.MutationObserver(() => {
    if (document.querySelector(".achievement-letter")) rendered.resolve();
  });
  observer.observe(document.body, { childList: true });
  t.after(() => observer.disconnect());
  let claims = 0;
  const button = document.querySelector("button");
  button.focus();
  const reminders = installAchievementReminders({
    getCredential: () => ({ userId: "alice", token: "fixture" }),
    isBusy: () => {
      if (busy) checkedWhileBusy.resolve();
      return busy;
    },
    request: async (_, options) => {
      if (options.method === "GET") return Response.json(catalog([], { pending: claims === 0 }));
      assert.deepEqual(JSON.parse(options.body), { action: "claim" });
      claims++;
      return Response.json({ recent: [fixture("fresh")], historicalCount: 2 });
    },
  });
  await checkedWhileBusy.promise;
  assert.equal(claims, 0);
  assert.equal(document.querySelector(".achievement-letter"), null);
  busy = false;
  reminders.activityChanged();
  await rendered.promise;
  assert.equal(claims, 1);
  assert.equal(document.querySelectorAll(".achievement-letter").length, 1);
  assert.equal(document.activeElement, button);
  assert.match(document.querySelector(".achievement-letter").textContent, /补发 2 项历史成就/);
});
