import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, webkit, devices } = require(process.env.SUNLAND_PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = createServer(async (request, response) => {
  try {
    const path = resolve(root, '.' + new URL(request.url, 'http://localhost').pathname);
    const type = types[extname(path)];
    assert.ok(type && path.startsWith(root.endsWith(sep) ? root : root + sep));
    const content = await readFile(path);
    response.writeHead(200, { 'Content-Type': type }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done, reject) => server.listen(0, '127.0.0.1', done).once('error', reject));
const origin = `http://127.0.0.1:${server.address().port}`;
const user = { id: '00000000-0000-4000-8000-000000000101', email: 'history@example.invalid' };
const jwt = claims => ['mock', { sub: user.id, id: user.id, exp: Math.floor(Date.now() / 1000) + 3600, ...claims }]
  .map(part => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.') + '.mock';
const token = jwt({ email: user.email });
const databaseToken = jwt({ role: 'authenticated', aud: 'authenticated' });
const records = Array.from({ length: 60 }, (_, index) => ({
  id: `history-${index}`, title: index === 1 ? 'Second ' + 'Long title '.repeat(40) : `History ${index}`,
  provider: 'deepseek', model: 'deepseek-v4-flash', userId: user.id,
  updatedAt: Date.now() - index * 1000, history: [{ role: 'user', content: `Message ${index}` }],
  ...(index === 4 ? { history_branches: [[{ role: 'user', content: 'Branch message' }]] } : {}),
}));

async function openHistoryPage(browser, options) {
  const context = await browser.newContext({ ...options, serviceWorkers: 'block' });
  const cloudRead = Promise.withResolvers();
  const releaseCloud = Promise.withResolvers();
  const operations = [];
  const changes = [{ ...records[0], id: 'cloud-new', title: 'New on another device', updatedAt: records[0].updatedAt + 1 },
    { ...records[4], authority: true, history_revision: '1' }];
  await context.addInitScript(({ user, token, records }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem(`conversations_${user.id}`, JSON.stringify(records));
    localStorage.setItem(`current_conversation_${user.id}`, JSON.stringify(records[0].id));
    localStorage.setItem('lang', 'en');
  }, { user, token, records });
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) return route.continue();
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
    const json = value => route.fulfill({ headers, json: value });
    if (request.method() === 'OPTIONS') return json({});
    if (url.hostname === 'api.sunland.dev') {
      if (url.pathname === '/refresh') return json({ token, user });
      if (url.pathname === '/v1/account/identity') return json({ userId: user.id });
      if (url.pathname === '/v1/database-token') return json({ token: databaseToken });
      if (url.pathname === '/v1/usage') return json({ userId: user.id, remain: 20, isPro: false });
      if (url.pathname === '/v1/conversations/operation') {
        const operation = request.postDataJSON();
        operations.push(operation);
        if (operation.action === 'restore_branch') {
          changes.push({ ...records[4], id: operation.target_id, history: records[4].history_branches[0], history_branches: [] });
        } else if (operation.action === 'rename') {
          changes.push({ ...changes.findLast(record => record.id === operation.conversation_id), title: operation.title });
        }
        return json({ record: { id: operation.target_id } });
      }
      return json({ items: [] });
    }
    if (url.hostname.endsWith('.supabase.co')) {
      if (url.pathname.endsWith('/sunland_read_conversation_delta')) {
        cloudRead.resolve();
        await releaseCloud.promise;
        return json({ cursor: String(changes.length), records: changes.slice(Number(request.postDataJSON().p_cursor || 0)), deleted: [] });
      }
      if (url.pathname.endsWith('/sunland_apply_conversation_delta')) {
        return json(request.postDataJSON().p_upserts.map(item => item.record));
      }
      if (url.pathname.endsWith('/ai_models')) return json([{ id: 'flash', provider: 'deepseek',
        display_name: 'DeepSeek V4 Flash', model_name: 'deepseek-v4-flash', free_enabled: true, enabled: true }]);
      return json([]);
    }
    return route.abort();
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(`${origin}/ai.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('html.app-ready').waitFor({ state: 'attached', timeout: 5000 });
  await page.locator('#chatList .chat-list-item').first().waitFor({ state: 'attached' });
  return { page, context, cloudRead: cloudRead.promise, releaseCloud: releaseCloud.resolve, operations, pageErrors };
}

const row = (page, index) => page.locator(`[data-conversation-id="history-${index}"]`);
const title = (page, index) => row(page, index).locator('.chat-list-title');
const waitSelection = (page, index) => row(page, index).locator('[aria-current="true"]').waitFor({ state: 'attached', timeout: 3000 });
const openDrawer = page => page.locator('#menuToggle').tap();
const waitMessage = (page, index) => page.locator('#chatInner').getByText(`Message ${index}`, { exact: true }).waitFor();

async function checkSyncDuringTap(browser) {
  const { page, context, cloudRead, releaseCloud, operations, pageErrors } = await openHistoryPage(browser, devices['Pixel 7']);
  try {
    await cloudRead;
    await openDrawer(page);
    await title(page, 1).tap({ trial: true });
    const { x, y, width, height } = await title(page, 1).boundingBox();
    const points = [{ x: Math.round(x + width / 2), y: Math.round(y + height / 2) }];
    await page.evaluate(() => {
      const target = document.querySelector('[data-conversation-id="history-1"] .chat-list-title');
      window.historyInputTrace = [];
      for (const type of ['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click']) {
        document.addEventListener(type, event => window.historyInputTrace.push(
          `${type}: ${event.target.closest('[data-conversation-id]')?.dataset.conversationId || event.target.id}; original connected=${target.isConnected}`), true);
      }
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });
    const cloudApplied = page.waitForResponse(response => response.url().endsWith('/sunland_apply_conversation_delta'));
    releaseCloud();
    await cloudApplied;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    try {
      await waitSelection(page, 1);
    } finally {
      console.log((await page.evaluate(() => window.historyInputTrace)).join('\n'));
    }
    await waitMessage(page, 1);
    const toggle = page.locator('#menuToggle');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await openDrawer(page);
    await page.locator('#closeHistoryDrawer').tap();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');

    for (let attempt = 0; attempt < 20; attempt++) {
      const selected = attempt % 2 === 0 ? 2 : 1;
      await openDrawer(page);
      await title(page, selected).tap();
      await waitSelection(page, selected);
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      await waitMessage(page, selected);
    }
    console.log('Android Chromium: 20/20 independent open-and-single-tap attempts, plus the cloud race');

    await openDrawer(page);
    const search = page.locator('#chatSearch');
    await search.fill('History 37');
    assert.equal(await page.locator('#chatList .chat-list-item').count(), 1);
    assert.equal(await title(page, 37).locator('mark').textContent(), 'History 37');
    await title(page, 37).tap();
    await waitMessage(page, 37);
    await openDrawer(page);
    await search.fill('');
    const sidebar = page.locator('#sidebar');
    const swipePoint = y => [{ x: 100, y }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: swipePoint(560) });
    for (const y of [520, 480, 420, 360, 300]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: swipePoint(y) });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.ok(await sidebar.evaluate(element => element.scrollTop > 0));
    await waitSelection(page, 37);
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await sidebar.evaluate(element => { element.scrollTop = 0; });

    const actions = page.locator('#historyActions');
    await row(page, 2).locator('.chat-list-actions').tap();
    await waitSelection(page, 37);
    page.once('dialog', dialog => dialog.accept('Renamed locally'));
    await actions.getByRole('button', { name: 'Rename chat' }).tap();
    assert.equal(await title(page, 2).textContent(), 'Renamed locally');
    await row(page, 4).locator('.chat-list-actions').tap();
    page.once('dialog', dialog => dialog.accept('Renamed in cloud'));
    await actions.getByRole('button', { name: 'Rename chat' }).tap();
    await title(page, 4).getByText('Renamed in cloud', { exact: true }).waitFor({ timeout: 4000 });
    assert.equal(operations.at(-1)?.expected_title, 'History 4');
    await row(page, 4).locator('.chat-list-actions').tap();
    await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/v1/conversations/operation'), { timeout: 3000 }),
      actions.getByRole('button', { name: 'Restore chat branch' }).tap({ timeout: 3000 }),
    ]);
    assert.equal(operations.at(-1)?.action, 'restore_branch');
    await page.locator('#chatInner').getByText('Branch message', { exact: true }).waitFor();
    await row(page, 2).locator('.chat-list-actions').tap();
    page.once('dialog', dialog => dialog.accept());
    await actions.getByRole('button', { name: 'Delete chat' }).tap();
    await row(page, 2).waitFor({ state: 'detached' });
    await page.locator(`[data-conversation-id="${operations.at(-1).target_id}"] [aria-current]`).waitFor({ state: 'attached' });
    assert.deepEqual(pageErrors, []);
    console.log('Android Chromium: search, native long-list scroll, rename, branch restore request, delete');
  } finally {
    await context.close();
  }
}

async function checkLayout(browser, name, options) {
  const { page, context, releaseCloud, pageErrors } = await openHistoryPage(browser, options);
  try {
    const sidebar = page.locator('#sidebar');
    const drawer = await page.locator('#app').getAttribute('data-sidebar-layout') === 'drawer';
    if (drawer) await openDrawer(page);
    await sidebar.locator('.chat-list-title').first().waitFor();
    const normal = row(page, 1);
    const action = normal.locator('.chat-list-actions');
    const style = locator => locator.evaluate(element => {
      const css = getComputedStyle(element);
      return { background: css.backgroundColor, shadow: css.boxShadow, transform: css.transform,
        border: css.borderTopWidth, blur: css.backdropFilter, opacity: css.opacity };
    });
    assert.equal((await style(normal)).background, 'rgba(0, 0, 0, 0)');
    const label = normal.locator('.chat-list-label');
    assert.ok(await label.evaluate(element => element.scrollWidth > element.clientWidth && getComputedStyle(element).textOverflow === 'ellipsis'));
    assert.ok((await normal.boundingBox()).height >= 44 && (await action.boundingBox()).width >= 44);
    for (const target of [title(page, 1), action]) {
      const css = await style(target);
      assert.deepEqual([css.shadow, css.transform, css.border, css.blur], ['none', 'none', '0px', 'none']);
    }
    if (options.hasTouch) {
      assert.equal((await style(action)).opacity, '1');
      await title(page, 1).tap();
      await waitMessage(page, 1);
    } else {
      assert.equal((await style(action)).opacity, '0');
      await normal.hover();
      await normal.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)));
      assert.notEqual((await style(normal)).background, 'rgba(0, 0, 0, 0)');
      assert.equal((await style(title(page, 1))).transform, 'none');
      await normal.locator('.chat-list-actions').click();
      assert.equal(await page.locator('#historyActions').isVisible(), true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#historyActions').isVisible(), false);
      await waitSelection(page, 0);
      await page.evaluate(() => {
        for (const index of [1, 2, 3]) document.querySelector(`[data-conversation-id="history-${index}"] .chat-list-title`).click();
      });
      await waitSelection(page, 3);
      await waitMessage(page, 3);
      const themes = [];
      for (const theme of ['light', 'dark', 'custom']) {
        await page.evaluate(theme => {
          const root = document.documentElement;
          root.classList.toggle('night', theme === 'dark');
          if (theme === 'custom') root.style.setProperty('--frost-brand', '#b00057');
        }, theme);
        const selected = row(page, 3);
        await selected.evaluate(element => { getComputedStyle(element).backgroundColor; return Promise.all(element.getAnimations().map(animation => animation.finished)); });
        themes.push((await style(selected)).background);
        assert.equal((await style(title(page, 3))).background, 'rgba(0, 0, 0, 0)');
      }
      assert.equal(new Set(themes).size, 3);
      await page.evaluate(() => {
        const chat = document.getElementById('chatInner');
        chat.appendChild = function failOnce() {
          delete chat.appendChild;
          throw new Error('Mock history render failure');
        };
      });
      await title(page, 4).click();
      await page.locator('#chatInner [role="alert"]').getByText('Could not load the chat. Try again.').waitFor();
      await title(page, 4).click();
      await waitMessage(page, 4);
    }
    releaseCloud();
    assert.deepEqual(pageErrors, []);
    console.log(`${name}: flat layout, title truncation, touch target, selection${options.hasTouch ? '' : ', hover, keyboard, last selection, error recovery, themes'}`);
  } finally {
    releaseCloud();
    await context.close();
  }
}

try {
  if (process.argv.includes('--webkit')) {
    const browser = await webkit.launch();
    try {
      for (const name of ['iPhone 13', 'iPad (gen 7)', 'iPad (gen 7) landscape']) await checkLayout(browser, `WebKit ${name}`, devices[name]);
    } finally { await browser.close(); }
  } else {
    const sandbox = process.env.SUNLAND_BROWSER_SINGLE_PROCESS === '1';
    const channel = process.env.SUNLAND_BROWSER_CHANNEL;
    if (!channel) {
      const browser = await chromium.launch({ args: sandbox ? ['--single-process', '--no-zygote'] : [] });
      try { await checkSyncDuringTap(browser); }
      finally { await browser.close(); }
    }
    for (const name of ['Desktop Chrome', 'iPhone 13', 'iPad (gen 7)', 'iPad (gen 7) landscape']) {
      const browser = await chromium.launch({ channel, args: sandbox ? ['--single-process', '--no-zygote'] : [] });
      try { await checkLayout(browser, `${channel || 'Chromium'} ${name}`, devices[name]); }
      finally { await browser.close(); }
    }
  }
} finally {
  server.close();
}
