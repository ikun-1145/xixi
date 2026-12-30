// Exercises real Web pages with fixtures, or an isolated loopback Worker and optional Realtime.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.SUNLAND_PLAYWRIGHT_MODULE ||
  resolve(homedir(), ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright"));
const livePath = process.env.ANNOUNCEMENT_LIVE_FIXTURE;
const live = livePath ? JSON.parse(await readFile(livePath, "utf8")) : null;
function localOrigin(value) {
  const url = new URL(value);
  assert.ok(["http:", "https:"].includes(url.protocol));
  assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(url.hostname), "Integration must use loopback");
  return url.origin;
}
if (live) {
  live.workerUrl = localOrigin(live.workerUrl);
  if (live.realtime) live.realtime.url = localOrigin(live.realtime.url);
}
const evidence = resolve(process.env.ANNOUNCEMENT_EVIDENCE_DIR || "build/announcement-evidence");
await mkdir(evidence, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://local").pathname);
    const path = resolve(root, "." + pathname);
    const type = types[extname(path)];
    if (!path.startsWith(root.endsWith(sep) ? root : root + sep) || !type) throw Error("Unknown asset");
    let bytes = await readFile(path);
    if (pathname === "/p/js/supabaseClient.js" && live?.realtime) {
      bytes = bytes.toString("utf8")
        .replace(/^const SUPABASE_URL = .*$/m, "const SUPABASE_URL = " + JSON.stringify(live.realtime.url))
        .replace(/^const SUPABASE_PUBLISHABLE_KEY = .*$/m, "const SUPABASE_PUBLISHABLE_KEY = " + JSON.stringify(live.realtime.key));
    }
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.ANNOUNCEMENT_TEST_BROWSER || "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  headless: true,
  args: ["--disable-background-networking", "--disable-component-update", "--disable-sync"],
});

const user = live ? { id: live.free.id, email: live.free.email }
  : { id: "00000000-0000-4000-8000-000000000101", email: "announcement@example.invalid" };
const other = live ? { id: live.pro.id, email: live.pro.email }
  : { id: "00000000-0000-4000-8000-000000000102", email: "other@example.invalid" };
const base64 = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const jwt = claims => base64({ alg: "mock" }) + "." + base64({
  iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600, ...claims,
}) + ".mock";
const appToken = account => live ? (account.id === user.id ? live.free.token : live.pro.token)
  : jwt({ sub: account.id, id: account.id, email: account.email });
const dbToken = account => live?.realtime ? (account.id === user.id ? live.realtime.freeToken : live.realtime.proToken)
  : jwt({ sub: account.id, id: account.id, role: "authenticated", aud: "authenticated" });
const iso = time => new Date(time).toISOString();
const uuid = n => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const fixtureNotice = (n, fields) => ({
  id: uuid(n), title: "服务公告", content: "霜蓝 AI 服务公告。", publishedAt: iso(Date.now() - 1000), ...fields,
});
const dot = fixtureNotice(1, { title: "历史服务公告", content: "这里保留既往公告的原始文本。\n<em>此处应按原文显示</em>" });
const banner = fixtureNotice(2, { title: "服务更新提示", mode: "banner", priority: 40, content: "兽聚查询现已补充更多活动信息，打开公告可查看完整更新。" });
const modal = fixtureNotice(3, { title: "服务维护安排", mode: "modal", priority: 80, content: "预计维护期间部分功能短暂不可用。已保存的会话仍可在维护结束后继续查看。" });
const confirm = fixtureNotice(4, { title: "重要服务提醒", mode: "confirm", priority: 120, content: "请查看本次服务调整详情。维护期间可以继续使用本机已保存的内容。" });
const sleep = ms => new Promise(done => setTimeout(done, ms));

function makeState(items) {
  const state = {
    items, mutations: [], sockets: new Set(), reads: new Map(), deniedUserId: null, count: null,
    leaseMs: 30_000, loseClaimResponse: false, failReceiptOnce: false,
    accountFor(request) {
      const auth = request.headers().authorization?.split(" ")[1];
      try {
        const id = JSON.parse(Buffer.from(auth.split(".")[1], "base64url").toString()).id;
        return [user, other].find(account => account.id === id);
      } catch {
        return null;
      }
    },
    flags(id, item) {
      const key = [id, item.id, item.version || 1].join("/");
      if (!state.reads.has(key)) state.reads.set(key, {});
      return state.reads.get(key);
    },
    eligible(id, item) {
      const now = Date.now();
      const platformOk = !item.platform || item.platform === "web";
      const audienceOk = !item.audience || (item.audience === "pro" && id === other.id) ||
        (item.audience === "free" && id === user.id);
      return platformOk && audienceOk && !item.withdrawn &&
        (!item.startsAt || Date.parse(item.startsAt) <= now) &&
        (!item.endsAt || Date.parse(item.endsAt) > now);
    },
    inbox(id) {
      const items = state.items.filter(item => state.eligible(id, item)).map(item => {
        const { claimId, ...flags } = state.flags(id, item);
        return { ...item, ...flags };
      });
      const future = [...state.items.flatMap(item => [item.startsAt, item.endsAt]), ...items.map(item => item.leaseUntil)]
        .filter(date => Date.parse(date) > Date.now()).sort();
      return { items, unreadCount: state.count ?? items.filter(item => !item.readAt).length, serverTime: iso(Date.now()), nextChangeAt: future[0] || null };
    },
    broadcast(table, accountId) {
      for (const socket of state.sockets) {
        const { client, topic, changes, joinRef } = socket;
        const binding = changes.find(change => change.table === table && (!accountId || change.filter === "user_id=eq." + accountId));
        if (!binding) continue;
        client.send(JSON.stringify([joinRef, null, topic, "postgres_changes", {
          ids: [binding.id], data: {
            schema: "public", table, type: "UPDATE", commit_timestamp: iso(Date.now()),
            columns: [{ name: "revision", type: "int8" }], record: { revision: Date.now() },
          },
        }]));
      }
    },
  };
  return state;
}

async function fixture(state, { account = user, width = 390, height = 844, dark = false, route = "/ai.html" } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, colorScheme: dark ? "dark" : "light", serviceWorkers: "block",
  });
  await context.addInitScript(({ token, account, dark }) => {
    localStorage.setItem("lang", "zh");
    localStorage.setItem("theme", dark ? "dark" : "light");
    if (account) {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(account));
    }
  }, { account, token: account ? appToken(account) : null, dark });
  if (!live?.realtime) await context.routeWebSocket("wss://**/realtime/v1/websocket?**", client => {
    const joined = new Map();
    client.onMessage(raw => {
      const [joinRef, ref, topic, event, payload] = JSON.parse(raw);
      let response = {};
      if (event === "phx_join") {
        const changes = (payload.config?.postgres_changes ?? []).map((change, index) => ({ ...change, id: index + 1 }));
        const socket = { client, topic, changes, joinRef };
        joined.set(topic, socket);
        state.sockets.add(socket);
        response = { postgres_changes: changes };
      }
      if (event === "phx_leave") state.sockets.delete(joined.get(topic));
      client.send(JSON.stringify([joinRef, ref, topic, "phx_reply", { status: "ok", response }]));
    });
    client.onClose(() => joined.forEach(socket => state.sockets.delete(socket)));
  });
  await context.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) return route.continue();
    const headers = {
      "Content-Type": "application/json", "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    };
    const json = (value, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(value) });
    if (live && url.hostname === "api.sunland.dev" && url.pathname.startsWith("/v1/announcements")) {
      const response = await route.fetch({
        url: live.workerUrl + url.pathname + url.search, maxRedirects: 0, timeout: 8000,
      });
      if (request.method() !== "OPTIONS") {
        state.responses.push({ path: url.pathname, action: request.postDataJSON()?.action, status: response.status() });
        assert.ok(response.headers()["cache-control"]?.includes("no-store"), "Worker announcements must disable caching");
      }
      return route.fulfill({ response, headers: { ...response.headers(), ...headers } });
    }
    if (request.method() === "OPTIONS") return json({});
    if (url.hostname === "api.sunland.dev") {
      const verified = state.accountFor(request);
      const id = verified?.id;
      if (url.pathname === "/refresh") return verified ? json({ token: request.headers().authorization.split(" ")[1], user: verified }) : json({}, 401);
      if (url.pathname === "/v1/account/identity") return verified ? json({ userId: id }) : json({}, 401);
      if (url.pathname === "/v1/database-token") return verified ? json({ token: dbToken(verified) }) : json({}, 401);
      if (url.pathname === "/v1/usage") return json({ userId: id, date: iso(Date.now() + 8 * 3600000).slice(0, 10), isPro: id === other.id, remain: 20 });
      if (url.pathname === "/v1/announcements") return json({ items: state.items.filter(item => !item.audience && !item.platform && state.eligible(null, item)) });
      if (url.pathname === "/v1/announcements/inbox") {
        if (!id || url.searchParams.get("platform") !== "web") return json({}, 401);
        if (state.deniedUserId === id) return json({}, 403);
        if (request.method() === "GET") return json(state.inbox(id));
        const action = request.postDataJSON();
        const items = state.items.filter(item => state.eligible(id, item));
        const item = items.find(item => item.id === action.id && (item.version || 1) === action.version);
        const flags = item && state.flags(id, item);
        const now = iso(Date.now());
        let applied = false;
        if (action.action === "claim" && flags && !item.shownAt && !flags.displayedAt && !flags.readAt) {
          assert.match(action.claimId, /^[a-f0-9-]{36}$/);
          if (Date.parse(flags.leaseUntil) > Date.now()) {
            applied = flags.claimId === action.claimId;
          } else {
            flags.claimedAt ||= now;
            flags.shownAt = flags.claimedAt;
            flags.leaseUntil = iso(Date.now() + state.leaseMs);
            flags.claimId = action.claimId;
            applied = true;
          }
        } else if (action.action === "shown" && flags?.claimId === action.claimId
            && (flags.displayedAt || Date.parse(flags.leaseUntil) > Date.now())) {
          if (!state.mutations.some(entry => entry.action === "shown" && entry.claimId === action.claimId)) {
            const visiblyMounted = await request.frame().evaluate(() => (
              !document.hidden && [...document.querySelectorAll(".announcement-banner, .announcement-dialog[open]")]
                .some(node => node.getClientRects().length > 0)
            ));
            assert.equal(visiblyMounted, true);
          }
          if (state.failReceiptOnce) {
            state.failReceiptOnce = false;
            state.mutations.push({ ...action, userId: id, applied: false });
            return route.abort("failed");
          }
          flags.displayedAt ||= now;
          flags.leaseUntil = null;
          applied = true;
        } else if (action.action === "read" && flags && !flags.readAt) {
          flags.readAt = now;
          applied = true;
        } else if (action.action === "confirm" && item?.mode === "confirm" && !flags.confirmedAt) {
          flags.confirmedAt = now;
          flags.readAt ||= now;
          applied = true;
        } else if (action.action === "read_all") {
          for (const item of items) state.flags(id, item).readAt ||= now;
          applied = true;
        }
        state.mutations.push({ ...action, userId: id, applied });
        if (applied) setTimeout(() => state.broadcast("announcement_state_revision", id), 10);
        if (action.action === "claim" && applied && state.loseClaimResponse) {
          state.loseClaimResponse = false;
          return route.abort("failed");
        }
        return json({ applied, ...(action.action === "claim" && applied ? { leaseUntil: flags.leaseUntil } : {}) });
      }
      if (url.pathname === "/") {
        const { request_id } = request.postDataJSON();
        assert.ok(request_id);
        headers["X-Conversation-Turn"] = request_id;
        headers["Access-Control-Expose-Headers"] = "X-Conversation-Turn";
        await sleep(2400);
        return route.fulfill({ status: 200, headers: { ...headers, "Content-Type": "text/event-stream" }, body: 'data: {"choices":[{"delta":{"content":"隔离环境测试回复"}}]}\n\ndata: [DONE]\n\n' });
      }
      return json({});
    }
    if (url.hostname.endsWith(".supabase.co") || url.origin === live?.realtime?.url) {
      if (url.pathname.endsWith("/sunland_read_conversation_delta")) return json({ cursor: "0", records: [], deleted: [] });
      if (url.pathname.endsWith("/sunland_apply_conversation_delta")) return json(request.postDataJSON().p_upserts.map(item => item.record));
      if (url.pathname.endsWith("/app_config")) return json({ maintenance_enabled: false });
      if (url.pathname.endsWith("/ai_models")) return json([{ id: "flash", provider: "deepseek", display_name: "DeepSeek V4 Flash", model_name: "deepseek-v4-flash", free_enabled: true, pro_enabled: true, enabled: true, sort_order: 0 }]);
      if (url.pathname.endsWith("/user_profiles")) return json({ user_id: account?.id, email: account?.email, is_banned: false, identity_status: "active", pro: account?.id === other.id });
      return json([]);
    }
    if (["script", "stylesheet"].includes(request.resourceType())) {
      const mime = request.resourceType() === "script" ? "text/javascript" : "text/css";
      return route.fulfill({ status: 200, contentType: mime, body: "" });
    }
    return route.abort("blockedbyclient");
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  const realtimeEvents = [];
  const announcementJoins = [];
  if (live?.realtime) page.on("websocket", socket => {
    if (!new URL(socket.url()).pathname.endsWith("/realtime/v1/websocket")) return;
    socket.on("framesent", ({ payload }) => {
      const frame = JSON.parse(payload.toString());
      const [topic, event, body] = Array.isArray(frame) ? frame.slice(2) : [frame.topic, frame.event, frame.payload];
      if (topic !== "realtime:sunland-announcements" || event !== "phx_join") return;
      const auth = !body.access_token ? "missing JWT" :
        account && body.access_token === dbToken(account) ? "expected account JWT" : "unexpected JWT";
      announcementJoins.push(auth);
    });
    socket.on("framereceived", ({ payload }) => {
      const frame = JSON.parse(payload.toString());
      const [event, body] = Array.isArray(frame) ? frame.slice(3) : [frame.event, frame.payload];
      if (event === "postgres_changes") realtimeEvents.push(body.data.table);
      if (event === "system" && body.extension === "postgres_changes" && body.status === "ok") {
        realtimeEvents.push("subscribed");
      }
    });
  });
  page.on("pageerror", error => errors.push(error.stack || error.message));
  await page.goto(origin + route);
  if (route.startsWith("/ai.html")) await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
  await page.evaluate(dark => {
    document.documentElement.classList.toggle("night", dark);
    document.documentElement.classList.toggle("dark", dark);
    if (document.body.classList.contains("frost-chat")) document.body.classList.toggle("night", dark);
  }, dark);
  return { context, page, errors, realtimeEvents, announcementJoins };
}

async function screenshot(page, name) {
  await page.waitForTimeout(260);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  await page.screenshot({ path: resolve(evidence, name + ".png"), animations: "disabled" });
}

async function test(name, run) {
  await run();
  console.log("通过 " + name);
}

async function liveBrowser() {
  const state = makeState([]);
  state.responses = [];
  const ids = [];
  const contexts = [];
  const suffix = randomUUID().slice(0, 8);

  async function admin(path, method = "GET", body) {
    const response = await fetch(live.workerUrl + "/v1/admin/announcements" + path, {
      method,
      headers: { Authorization: "Bearer " + live.adminToken, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    assert.ok(response.ok, "Isolated admin request failed: " + method + " " + path + " " + response.status + " " + await response.clone().text());
    return response.json();
  }

  async function publish(title, mode, audience, platform) {
    const row = await admin("", "POST", {
      title: title + " " + suffix, content: "隔离浏览器验证", reminderMode: mode,
      priority: 200, targetAudience: audience, targetPlatform: platform,
    });
    ids.push(row.id);
    const saved = await admin("/" + row.id + "/publish", "POST", {});
    assert.equal(saved.reminderMode, mode);
    assert.equal(saved.targetAudience, audience);
    assert.equal(saved.targetPlatform, platform);
    return saved;
  }

  async function open(options) {
    const view = await fixture(state, options);
    contexts.push(view.context);
    return view;
  }

  async function until(check) {
    for (let attempt = 0; attempt < 80; attempt++) {
      if (await check()) return;
      await sleep(100);
    }
    assert.fail("Browser state did not synchronize");
  }

  try {
    const shared = await publish("公开公告", "dot", "all", "all");
    const targeted = await publish("Pro 专属确认", "confirm", "pro", "web");
    const ios = await publish("iOS 专属横幅", "banner", "all", "ios");
    const anonymous = await open({ account: null, route: "/announcements.html?id=" + targeted.id });
    const free = await open({ route: "/announcements.html?id=" + targeted.id });
    for (const view of [anonymous, free]) {
      await view.page.getByText(shared.title).waitFor();
      assert.equal(await view.page.getByText(targeted.title).count(), 0);
      assert.equal(await view.page.getByText(ios.title).count(), 0);
    }
    const pro = await open({ account: other });
    const dialog = pro.page.locator('dialog[data-mode="confirm"]').filter({ hasText: targeted.title });
    await dialog.waitFor();
    await until(async () => {
      const counts = await admin("/" + targeted.id + "/stats?version=1");
      return counts.claimedCount === 1 && counts.displayedCount === 1;
    });
    await dialog.getByRole("button", { name: "我已知晓" }).click();
    await dialog.waitFor({ state: "hidden" });
    await until(async () => {
      const counts = await admin("/" + targeted.id + "/stats?version=1");
      return counts.readCount === 1 && counts.confirmedCount === 1;
    });
    const proList = await open({ account: other, route: "/announcements.html?id=" + targeted.id });
    await proList.page.getByText(targeted.title).waitFor();
    assert.equal(await proList.page.getByText(ios.title).count(), 0);
    if (live.realtime) {
      await until(() => [free, proList].every(view => view.realtimeEvents.includes("subscribed")));
      for (const [account, view] of [["free", free], ["pro", proList]]) {
        assert.equal(view.announcementJoins[0], "expected account JWT", `${account} first announcement phx_join`);
        console.log(`通过 ${account} 首个公告 phx_join 携带对应账号 JWT`);
      }
      const sharedCard = view => view.page.locator("article.notice").filter({ hasText: shared.title });
      await sharedCard(proList).locator(".notice-unread").waitFor();
      await sharedCard(free).locator(".notice-unread").waitFor();
      const beforeRead = proList.realtimeEvents.length;
      const read = await fetch(live.workerUrl + "/v1/announcements/inbox?platform=ios", {
        method: "POST",
        headers: { Authorization: "Bearer " + live.pro.token, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read", id: shared.id, version: shared.version }),
      });
      assert.equal(read.status, 200);
      assert.equal((await read.json()).applied, true);
      await until(() => proList.realtimeEvents.slice(beforeRead).includes("announcement_state_revision"));
      await sharedCard(proList).locator(".notice-state:not(.notice-unread)").waitFor();
      assert.equal(await sharedCard(free).locator(".notice-unread").count(), 1);
    }
    await admin("/" + targeted.id + "/unpublish", "POST", {});
    if (!live.realtime) await proList.page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await proList.page.getByText(targeted.title).waitFor({ state: "hidden" });
    if (live.realtime) {
      await until(() => [free, proList].every(view => view.realtimeEvents.includes("announcement_revision")));
      assert.ok(!free.realtimeEvents.includes("announcement_state_revision"));
      assert.deepEqual(anonymous.announcementJoins, []);
      assert.deepEqual(anonymous.realtimeEvents, []);
    }
    assert.ok(state.responses.some(response => response.action === "shown" && response.status === 200));
    assert.deepEqual([anonymous, free, pro, proList].flatMap(view => view.errors), []);
    console.log("通过 实际浏览器 → 隔离 Worker：匿名/免费/Pro 详情权限、Web/iOS 投放、真实展示、确认与统计，" +
      (live.realtime ? "通过真实 Realtime 跨端已读、撤回刷新和账号隔离" : "通过前台刷新验证撤回"));
  } finally {
    await Promise.allSettled(contexts.map(context => context.close()));
    await Promise.allSettled(ids.map(id => admin("/" + id + "/unpublish", "POST", {})));
  }
}

try {
  if (live) {
    await liveBrowser();
  } else {
    await browserFixtureTests();
  }
} finally {
  await browser.close();
  await new Promise(done => server.close(done));
}

async function browserFixtureTests() {
  await test("实际聊天页四种模式、优先级、强提醒须确认、稍后与关闭保持未读、链接打开即读", async () => {
    const state = makeState([dot, banner, modal, confirm]);
    const { page, context, errors } = await fixture(state, { width: 1024, height: 768, dark: true });
    try {
      const confirmDialog = page.locator('dialog[data-mode="confirm"]');
      await confirmDialog.waitFor();
      await screenshot(page, "confirm-tablet-landscape-dark-1024x768");
      await page.keyboard.press("Escape");
      await page.mouse.click(15, 15);
      assert.equal(await confirmDialog.isVisible(), true);
      assert.equal(await page.locator(".announcement-banner").count(), 0);
      await confirmDialog.getByRole("button", { name: "我已知晓" }).click();
      const modalDialog = page.locator('dialog[data-mode="modal"]');
      await modalDialog.waitFor();
      await screenshot(page, "modal-tablet-landscape-dark-1024x768");
      await modalDialog.getByRole("button", { name: "稍后查看" }).click();
      const floating = page.locator(".announcement-banner");
      await floating.waitFor();
      await floating.getByRole("link").click();
      await page.waitForURL("**/announcements.html?**");
      await page.locator(".notice details[open]").waitFor();
      await page.waitForFunction(() => document.querySelector(".notice details[open] .notice-state").textContent === "已读");
      assert.ok(state.flags(user.id, confirm).confirmedAt);
      assert.ok(state.flags(user.id, banner).readAt);
      assert.equal(state.flags(user.id, modal).readAt, undefined);
      assert.equal(state.mutations.some(entry => entry.action === "claim" && entry.version === 1 && entry.id === dot.id), false);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });

  await test("手机横幅关闭、五秒超时与平板纵向提醒", async () => {
    for (const [width, height, dark, name] of [[390, 844, false, "banner-phone-light-390x844"], [768, 1024, true, "banner-tablet-portrait-dark-768x1024"]]) {
      const state = makeState([banner]);
      const { page, context, errors } = await fixture(state, { width, height, dark });
      try {
        const floating = page.locator(".announcement-banner");
        await floating.waitFor();
        await screenshot(page, name);
        if (dark) await floating.getByRole("button", { name: "关闭公告提醒" }).click();
        await floating.waitFor({ state: "hidden", timeout: 6500 });
        assert.equal(state.flags(user.id, banner).readAt, undefined);
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    }
  });

  await test("桌面和手机横屏列表、99+ 提示、历史正文、全部已读、跨窗口同步", async () => {
    const state = makeState([dot, { ...banner, shownAt: iso(Date.now()) }]);
    state.count = 104;
    const a = await fixture(state, { width: 1280, height: 800 });
    const b = await fixture(state, { width: 844, height: 390, dark: true, route: "/announcements.html" });
    try {
      await a.page.waitForFunction(() => document.querySelector("[data-announcement-badge]").textContent === "99+");
      await a.page.locator("#avatarBtn").click();
      await screenshot(a.page, "dot-entry-desktop-light-1280x800");
      await b.page.getByText("历史服务公告").click();
      await b.page.getByText("<em>此处应按原文显示</em>", { exact: false }).waitFor();
      assert.equal(await b.page.locator(".notice p em").count(), 0);
      await screenshot(b.page, "list-phone-landscape-dark-844x390");
      state.count = null;
      await b.page.getByRole("button", { name: "全部标为已读" }).click();
      await b.page.getByRole("button", { name: "全部标为已读" }).waitFor({ state: "hidden" });
      await a.page.waitForFunction(() => document.querySelector("[data-announcement-badge]").hidden);
      assert.ok(state.flags(user.id, dot).readAt);
      assert.ok(state.flags(user.id, banner).readAt);
      assert.deepEqual([...a.errors, ...b.errors], []);
    } finally {
      await Promise.all([a.context.close(), b.context.close()]);
    }
  });

  await test("并发领取、实时撤回、定时发布和断网过期", async () => {
    const state = makeState([]);
    const [a, b] = await Promise.all([fixture(state), fixture(state)]);
    try {
      const sockets = () => [...state.sockets].filter(socket => socket.topic.endsWith("sunland-announcements")).length;
      for (let count = 0; count < 50 && sockets() < 2; count++) await sleep(50);
      assert.equal(sockets(), 2);
      state.items = [banner];
      state.broadcast("announcement_revision");
      const views = [a.page.locator(".announcement-banner"), b.page.locator(".announcement-banner")];
      await Promise.race(views.map(view => view.waitFor()));
      await sleep(300);
      assert.equal((await Promise.all(views.map(view => view.count()))).reduce((sum, n) => sum + n), 1);
      assert.equal(state.mutations.filter(item => item.action === "claim" && item.applied).length, 1);
      state.items = [{ ...banner, withdrawn: true }];
      state.broadcast("announcement_revision");
      await Promise.all(views.map(view => view.waitFor({ state: "hidden" })));
      const scheduled = { ...modal, startsAt: iso(Date.now() + 1200), endsAt: iso(Date.now() + 3200) };
      state.items = [scheduled];
      state.broadcast("announcement_revision");
      const dialogs = [a.page.locator(".announcement-dialog"), b.page.locator(".announcement-dialog")];
      await Promise.race(dialogs.map(view => view.waitFor()));
      await Promise.all([a.context.setOffline(true), b.context.setOffline(true)]);
      await Promise.all(dialogs.map(view => view.waitFor({ state: "hidden" })));
      await Promise.all([a.page, b.page].map(page => page.waitForFunction(
        () => document.querySelector("[data-announcement-badge]").hidden,
      )));
      assert.deepEqual([...a.errors, ...b.errors], []);
    } finally {
      await Promise.all([a.context.close(), b.context.close()]);
    }
  });

  await test("租约过期后恢复，领取响应丢失及关闭后的回执重试复用同一令牌", async () => {
    const state = makeState([modal]);
    const abandonedClaim = uuid(99);
    const previousClaim = iso(Date.now() - 500);
    const flags = state.flags(user.id, modal);
    Object.assign(flags, {
      claimedAt: previousClaim, shownAt: previousClaim,
      claimId: abandonedClaim, leaseUntil: iso(Date.now() + 60_000),
    });
    state.loseClaimResponse = true;
    state.failReceiptOnce = true;
    const { page, context, errors } = await fixture(state);
    try {
      const dialog = page.locator('dialog[data-mode="modal"]');
      assert.equal(await dialog.count(), 0);
      flags.leaseUntil = iso(Date.now() - 1);
      state.broadcast("announcement_state_revision", user.id);
      await dialog.waitFor();
      for (let attempt = 0; attempt < 20 && state.failReceiptOnce; attempt++) await sleep(20);
      assert.equal(state.failReceiptOnce, false);
      await dialog.getByRole("button", { name: "稍后查看" }).click();
      await dialog.waitFor({ state: "hidden" });
      for (let attempt = 0; attempt < 50 && state.mutations.filter(entry => entry.action === "shown").length < 2; attempt++) {
        await sleep(50);
      }
      const claims = state.mutations.filter(entry => entry.action === "claim");
      const receipts = state.mutations.filter(entry => entry.action === "shown");
      assert.equal(claims.length, 2);
      assert.equal(receipts.length, 2);
      assert.notEqual(claims[0].claimId, abandonedClaim);
      assert.ok([...claims, ...receipts].every(entry => entry.claimId === claims[0].claimId));
      assert.ok(claims.every(entry => entry.applied));
      assert.deepEqual(receipts.map(entry => entry.applied), [false, true]);
      assert.equal(flags.claimedAt, previousClaim);
      assert.ok(Date.parse(flags.displayedAt) > Date.parse(flags.claimedAt));
      assert.equal(flags.readAt, undefined);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });

  await test("输入和生成时延后、断网重连、账户与平台筛选、登出回到公开公告", async () => {
    const pro = fixtureNotice(5, { title: "Pro 专属公告", mode: "dot", audience: "pro" });
    const free = fixtureNotice(6, { title: "免费用户公告", mode: "dot", audience: "free" });
    const appOnly = fixtureNotice(7, { title: "移动端公告", mode: "dot", platform: "app" });
    const state = makeState([dot, pro, free, appOnly]);
    const a = await fixture(state);
    const b = await fixture(state, { account: other, width: 1280, height: 800, route: "/announcements.html" });
    try {
      await b.page.getByText(pro.title).waitFor();
      assert.equal(await b.page.getByText(free.title).count(), 0);
      assert.equal(await b.page.getByText(appOnly.title).count(), 0);
      await screenshot(b.page, "list-desktop-light-1280x800");
      await a.page.locator("#input").fill("隔离环境测试");
      state.items.push(modal);
      state.broadcast("announcement_revision");
      await sleep(400);
      assert.equal(await a.page.locator(".announcement-dialog").count(), 0);
      await a.page.locator("#input").press("Enter");
      await a.page.waitForFunction(() => document.body.classList.contains("thinking-mode"));
      assert.equal(await a.page.locator(".announcement-dialog").count(), 0);
      await a.page.locator(".announcement-dialog").waitFor();
      await a.page.getByText("隔离环境测试回复", { exact: true }).first().waitFor();
      await a.page.getByRole("button", { name: "稍后查看" }).click();
      await a.context.setOffline(true);
      state.items.push({ ...banner, version: 2 });
      await a.context.setOffline(false);
      await a.page.locator(".announcement-banner").waitFor();
      state.deniedUserId = other.id;
      state.broadcast("announcement_state_revision", other.id);
      await b.page.getByText(pro.title).waitFor({ state: "hidden" });
      await b.page.getByText("公告暂时无法加载，请稍后重试。").waitFor();
      await b.page.evaluate(token => {
        localStorage.setItem("token", token);
        window.dispatchEvent(new StorageEvent("storage", { key: "token" }));
      }, appToken(user));
      await b.page.getByText(free.title).waitFor();
      assert.equal(await b.page.getByText(pro.title).count(), 0);
      await b.page.evaluate(() => {
        localStorage.removeItem("token");
        window.dispatchEvent(new StorageEvent("storage", { key: "token" }));
      });
      await b.page.getByText(dot.title).waitFor();
      assert.equal(await b.page.getByText(free.title).count(), 0);
      assert.equal(await b.page.getByRole("button", { name: "全部标为已读" }).count(), 0);
      assert.deepEqual([...a.errors, ...b.errors], []);
    } finally {
      await Promise.all([a.context.close(), b.context.close()]);
    }
  });
}
