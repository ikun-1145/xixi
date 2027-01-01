import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { historyHasTurnMessage } from '../ai/conversation-turn.js';
import { JSDOM } from 'jsdom';
import { HistorySync, HistoryConflict } from '../ai/history-sync.js';
import { HistoryVault, vaultPrefix } from '../ai/history-vault.js';
import { filterConversationsForUser } from '../ai/conversation-recovery.js';
import { conversationIdKey } from '../ai/providers/conversation.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const app = read('ai/app.js');
const syncSource = app.slice(app.indexOf('let syncTimer = null;'), app.indexOf('function belongsToCurrentConversationNamespace'));

function storage(initial = {}) {
  const items = new Map(Object.entries(initial));
  return {
    get length() { return items.size; }, key: index => [...items.keys()][index],
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, String(value)),
  };
}

const conversation = (...contents) => ({
  id: 'stable-chat', userId: 'user', model: 'deepseek-v4-flash', provider: 'deepseek',
  title: '聊天', createdAt: 1, updatedAt: 1,
  history: contents.map(content => ({ role: 'user', content })),
});

test('a temporary conversation stays in the tab and out of history sync and recovery', async () => {
  const remote = server();
  const active = runtime(remote);
  const normal = conversation('普通消息');
  const temporary = { ...conversation('临时私密消息'), id: 'tmp-memory-test' };
  active.context.conversations = [temporary, normal];
  active.context.currentId = temporary.id;
  const write = active.local.setItem;
  active.local.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  assert.doesNotThrow(() => active.context.saveConversations(temporary.id));
  assert.throws(() => active.context.saveConversations(normal.id), { name: 'QuotaExceededError' });
  active.local.setItem = write;
  active.context.persistConversationStateLocally('user');
  await active.context.syncFromCloud();
  assert.deepEqual(remote.rows.map(row => row.id), [normal.id]);
  assert.equal(active.context.currentId, temporary.id);
  assert.equal(active.context.conversations.some(row => row.id === temporary.id), true);
  const restarted = runtime(remote, active.local, active.tab);
  assert.equal(restarted.context.conversations.some(row => row.id === temporary.id), false);
});

function server() {
  return {
    rows: [], deleted: [], cursor: 0, operations: [], errors: [], receipts: new Set(), databaseTokens: [],
    createClient(accessToken) {
      const transport = this;
      const query = (type, params) => ({
        select() { return this; },
        eq(column, value) { assert.equal(column, 'user_id'); assert.equal(value, 'user'); return this; },
        maybeSingle() { return this; },
        async abortSignal(signal) {
          assert.ok(signal instanceof AbortSignal, 'all history endpoints must have a deadline');
          const token = accessToken();
          transport.databaseTokens.push(token);
          if (type === 'sunland_read_conversation_delta') {
            const cursor = String(transport.cursor);
            const changed = params.p_cursor === '0' || params.p_cursor !== cursor;
            return { data: { cursor, reset: params.p_cursor === '0',
              records: changed ? structuredClone(transport.rows) : [],
              deleted: changed ? [...transport.deleted] : [] } };
          }
          transport.operations.push(structuredClone(params));
          if (transport.errors.length) {
            const planned = transport.errors.shift();
            if (planned instanceof Error) throw planned;
            return planned;
          }
          if (transport.legacyReceiptRows && transport.receipts.has(params.p_operation_id)) {
            return { data: structuredClone(transport.legacyReceiptRows) };
          }
          if (!transport.receipts.has(params.p_operation_id)) {
            for (const { record, expected_record } of params.p_upserts) {
              const current = transport.rows.find(row => row.id === record.id) || null;
              assert.deepEqual(structuredClone(expected_record), current);
              transport.rows = [...transport.rows.filter(row => row.id !== record.id), structuredClone(record)];
            }
            for (const { id } of params.p_deletes) {
              transport.rows = transport.rows.filter(row => row.id !== id);
              transport.deleted.push(id);
            }
            transport.cursor += 1;
            transport.receipts.add(params.p_operation_id);
          }
          if (transport.loseNextAck) {
            transport.loseNextAck = false;
            throw new DOMException('reply lost after commit', 'TimeoutError');
          }
          const key = params.p_upserts[0]?.record.id ?? params.p_deletes[0].id;
          return { data: structuredClone(transport.rows.filter(row => row.id === key)) };
        },
      });
      return {
        from: table => query(table),
        rpc: (name, params) => {
          assert.ok(['sunland_apply_conversation_delta', 'sunland_read_conversation_delta'].includes(name));
          return query(name, params);
        },
      };
    },
  };
}

function runtime(remote, local = storage({ token: 'app-user' }), tab = storage()) {
  const listeners = new Map(), timers = new Map(), logs = [], toasts = [];
  let now = 0, timerId = 0, databaseToken = 'db-user-1';
  const context = vm.createContext({
    localStorage: local, sessionStorage: tab, navigator: { onLine: true },
    historySessionGeneration: 1, conversations: [], currentId: null,
    historyHasTurnMessage, AbortSignal, HistorySync, HistoryVault, HistoryConflict, uiText: text => text, PROFILE_META_ID: '__xixi_user_profile__',
    Date: { now: () => now }, Math: { min: Math.min, random: () => 0, round: Math.round },
    setTimeout: (callback, wait) => { timers.set(++timerId, { callback, wait }); return timerId; },
    clearTimeout: timer => timers.delete(timer),
    window: {
      addEventListener: (name, handler) => listeners.set(name, handler),
      SunlandDatabaseToken: {
        get: async owner => { assert.equal(owner, 'user'); return databaseToken; },
        clear: () => { databaseToken = 'db-user-2'; },
      },
    },
    getCurrentUserId: () => 'user', startAccountBanRealtime: () => {},
    console: { warn: (...args) => logs.push(args) },
    createHistoryClient: accessToken => remote.createClient(accessToken),
    normalizeCloudData: rows => rows,
    filterConversationsForUser, conversationIdKey,
    persistCurrentConversationId: () => true, isConversationDeleted: () => false,
    requestCoordinator: { activeForConversation: () => false },
    updateRequestUiState: () => {},
    chatInner: { hasChildNodes: () => false, replaceChildren: () => {} },
    renderChatList: () => {},
    loadChat(id) {
      assert.ok(context.conversations.some(row => row.id === id));
      context.currentId = id;
    },
    showToast: value => toasts.push(value), alert: value => toasts.push(value),
  });
  vm.runInContext(syncSource, context);
  context.conversations = context.getHistoryVault('user').snapshot.records;
  return {
    context, local, tab, listeners, timers, logs, toasts,
    async advance(wait) {
      now += wait;
      const next = [...timers].find(([, timer]) => timer.wait === wait);
      assert.ok(next, 'the scheduled delay should match backoff');
      timers.delete(next[0]);
      next[1].callback();
      await context.syncFromCloud();
    },
  };
}

test('reload during the write debounce uploads a local chat without another edit', async () => {
  const remote = server(), first = runtime(remote);
  first.context.conversations = [conversation('persisted before debounce')];
  first.context.saveConversations();
  assert.deepEqual(remote.rows, []);
  const fresh = runtime(remote, first.local, first.tab);
  assert.deepEqual(fresh.context.conversations, [conversation('persisted before debounce')]);
  await fresh.context.syncFromCloud();
  await fresh.context.syncFromCloud();
  assert.deepEqual(remote.rows, [conversation('persisted before debounce')]);
  assert.equal(remote.operations.length, 1);
});

test('offline local edits flush on online, then latest edits follow the same failed receipt with backoff', async () => {
  const remote = server(), browser = runtime(remote);
  browser.context.navigator.onLine = false;
  browser.context.conversations = [conversation('offline')];
  browser.context.saveConversations();
  await browser.context.syncFromCloud();
  assert.equal(remote.operations.length, 0);
  remote.errors.push({ status: 503, error: { code: '503' } }, new DOMException('timeout', 'TimeoutError'));
  browser.context.navigator.onLine = true;
  browser.listeners.get('online')();
  await browser.context.syncFromCloud();
  assert.equal(remote.operations.length, 1);
  await browser.context.syncFromCloud();
  assert.equal(remote.operations.length, 1, 'focus and new sends must respect the active backoff');

  browser.context.conversations = [conversation('offline', 'second turn', 'third turn')];
  browser.context.saveConversations();
  await browser.advance(750);
  assert.equal(remote.operations.length, 2);
  await browser.advance(1500);
  assert.equal(remote.operations.length, 4);
  assert.equal(remote.operations[1].p_operation_id, remote.operations[0].p_operation_id);
  assert.equal(remote.operations[2].p_operation_id, remote.operations[0].p_operation_id);
  assert.notEqual(remote.operations[3].p_operation_id, remote.operations[0].p_operation_id);
  assert.deepEqual(remote.rows, [conversation('offline', 'second turn', 'third turn')]);
  assert.deepEqual(browser.toasts, []);
  assert.ok(browser.logs.some(entry => entry[2] === '503'));
});

test('a rejected database JWT is renewed and the upload retries the same operation ID', async () => {
  const remote = server(), browser = runtime(remote);
  browser.context.conversations = [conversation('authenticated')];
  remote.errors.push({ status: 401, error: { code: 'PGRST301' } });
  await browser.context.syncFromCloud();
  assert.deepEqual(remote.rows, [conversation('authenticated')]);
  assert.equal(remote.operations.length, 2);
  assert.deepEqual(remote.operations[0], remote.operations[1]);
  assert.deepEqual(remote.databaseTokens.slice(-2), ['db-user-1', 'db-user-2']);
  assert.deepEqual(browser.toasts, []);
});

test('an older vault without a browser-session pointer remains account scoped and syncs its unsent history', async () => {
  const abandonedKey = vaultPrefix('user') + 'abandoned';
  const abandoned = JSON.stringify({ owner: 'user', branchId: 'abandoned', revision: 1, records: [conversation('legacy')] });
  const local = storage({
    token: 'app-user',
    [abandonedKey]: abandoned,
    [vaultPrefix('other') + 'abandoned']: JSON.stringify({ owner: 'other', branchId: 'abandoned', revision: 1,
      records: [{ ...conversation('other private'), userId: 'other' }] }),
  });
  const remote = server(), browser = runtime(remote, local);
  await browser.context.syncFromCloud();
  assert.deepEqual(remote.rows, [conversation('legacy')]);
  assert.equal(local.getItem(abandonedKey), abandoned);
});

test('chat and settings preserve Frosted themes with no history backup entry across supported locales', () => {
  const settings = read('ai_settings.html'), chat = read('ai.html');
  const bundle = [settings, chat, app, read('p/js/site-i18n.js'), read('p/js/site-i18n-extra.js')].join('\n');
  assert.doesNotMatch(bundle, /history-controls\.js|historyExportBtn|historyRecoverBtn|historyImportFile|历史备份与恢复|云端同步暂时失败|History backup and recovery|Cloud sync failed temporarily|履歴のバックアップと復元|同期が一時的に失敗/);
  for (const [source, theme] of [[settings, 'frost-settings.css'], [chat, 'frost-chat.css']]) {
    const dom = new JSDOM(source);
    try {
      assert.ok([...dom.window.document.styleSheets].length || dom.window.document.querySelector('style'));
      assert.ok(dom.window.document.querySelector(`link[href*="${theme}"]`));
      assert.equal(dom.window.document.querySelector('#historyImportFile'), null);
    } finally { dom.window.close(); }
  }
});

test('a user switch during token exchange cannot send the old history payload to either account', async () => {
  const remote = server(), browser = runtime(remote);
  browser.context.conversations = [conversation('private A')];
  let owner = 'user';
  let release;
  let exchangeStarted;
  const started = new Promise(resolve => { exchangeStarted = resolve; });
  browser.context.getCurrentUserId = () => owner;
  browser.context.window.SunlandDatabaseToken.get = () => new Promise(resolve => {
    release = resolve;
    exchangeStarted();
  });
  const sync = browser.context.getHistorySync(owner);
  const active = sync.save(() => browser.context.conversations);
  await started;
  owner = 'new-user';
  browser.context.historySessionGeneration++;
  release('expired-owner-token');
  await active;
  assert.equal(remote.operations.length, 0);
  assert.equal(Object.values(browser.context.getHistoryVault('user').snapshot.sync.outbox)[0].upserts[0].record.history[0].content, 'private A');
  assert.deepEqual(browser.toasts, []);
});

test('an observed tombstone suppresses stale cache and keeps independent local work', async () => {
  const remote = server(), browser = runtime(remote);
  remote.rows = [conversation('shared')];
  remote.cursor++;
  await browser.context.syncFromCloud();
  const stale = browser.context.conversations[0];
  remote.deleted.push(stale.id);
  remote.rows = [];
  remote.cursor++;
  const fresh = { ...conversation('new independent work'), id: 'fresh' };
  browser.context.conversations = [stale, fresh];
  browser.context.saveConversations();
  await browser.context.syncFromCloud();
  assert.deepEqual(remote.rows, [fresh]);
  assert.deepEqual(browser.context.getHistoryVault('user').snapshot.records, [fresh]);
  assert.deepEqual(remote.operations.map(op => op.p_upserts[0]?.record.id), ['fresh']);
  assert.ok(browser.context.getHistorySync('user').state.deleted.includes(stale.id));
});

test('a remote delta survives reload without replacing the record owned by an active reply', async () => {
  const remote = server(), browser = runtime(remote);
  remote.rows = [conversation('shared')];
  remote.cursor++;
  await browser.context.syncFromCloud();
  const current = browser.context.conversations[0];
  browser.context.requestCoordinator.activeForConversation = () => true;
  const newer = { ...conversation('shared', 'remote update'),
    history_branches: [[{ role: 'user', content: 'different context' }]] };
  remote.rows = [newer];
  remote.cursor++;
  await browser.context.syncFromCloud();
  assert.equal(browser.context.conversations[0], current);
  assert.deepEqual(browser.context.getHistoryVault('user').snapshot.sync.incoming[current.id], newer);
  const resumed = runtime(remote, browser.local, browser.tab);
  await resumed.context.syncFromCloud();
  assert.deepEqual(resumed.context.getHistoryVault('user').snapshot.records, [newer]);
  assert.equal(remote.operations.length, 0);
});

test('a rejected record stays queued without starving a second conversation', async () => {
  const remote = server(), browser = runtime(remote);
  const bad = conversation('keep for recovery');
  const safe = { ...conversation('valid'), id: 'safe' };
  browser.context.conversations = [bad, safe];
  browser.context.saveConversations();
  remote.errors.push({ status: 400, error: { code: 'PT400', message: 'HISTORY_INVALID_PARENT' } });
  await browser.context.syncFromCloud();
  assert.deepEqual(remote.rows, [safe]);
  assert.deepEqual(browser.context.getHistoryVault('user').snapshot.records, [bad, safe]);
  await browser.advance(750);
  assert.deepEqual(remote.operations.map(op => op.p_upserts[0]?.record.id), [bad.id, safe.id]);
  const parked = Object.values(browser.context.getHistoryVault('user').snapshot.sync.outbox);
  assert.equal(parked.length, 1);
  assert.equal(parked[0].permanent, true);
  assert.deepEqual(parked[0].upserts[0].record, bad);
});

test('an offline deletion persists through reload and removes the cached row after replay', async () => {
  const remote = server(), browser = runtime(remote);
  remote.rows = [conversation('delete me')];
  remote.cursor++;
  await browser.context.syncFromCloud();
  browser.context.navigator.onLine = false;
  await browser.context.getHistorySync('user').delete('stable-chat');
  assert.equal(remote.operations.length, 0);
  const restarted = runtime(remote, browser.local, browser.tab);
  await restarted.context.syncFromCloud();
  assert.deepEqual(remote.rows, []);
  assert.deepEqual(remote.deleted, ['stable-chat']);
  assert.deepEqual(restarted.context.getHistoryVault('user').snapshot.records, []);
  assert.equal(Object.keys(restarted.context.getHistorySync('user').state.deleteIntents).length, 0);
});

test('an upgraded tab replays the exact committed legacy operation before accepting newer cloud data', async () => {
  const remote = server(), browser = runtime(remote);
  const vault = browser.context.getHistoryVault('user');
  const older = conversation('old reply');
  const next = { ...conversation('independent'), id: 'other-chat' };
  const pending = { id: 'legacy-v1-receipt', upserts: [
    { expected_record: null, record: older }, { expected_record: null, record: next },
  ], deletes: [] };
  vault.update({ records: [older, next], sync: { pending } });
  remote.receipts.add(pending.id);
  remote.rows = [conversation('newer server reply'), next];
  remote.cursor++;
  const restarted = runtime(remote, browser.local, browser.tab);
  // This fixture exposes the records touched by the legacy receipt.
  remote.legacyReceiptRows = structuredClone(remote.rows);
  await restarted.context.syncFromCloud();
  assert.deepEqual(remote.operations, [{ p_operation_id: pending.id, p_upserts: pending.upserts, p_deletes: [] }]);
  assert.deepEqual(restarted.context.getHistoryVault('user').snapshot.records, remote.rows);
});

test('uncommitted v1 batch keeps explicit replace intent when upgraded to single records', async () => {
  const remote = server(), browser = runtime(remote);
  const vault = browser.context.getHistoryVault('user');
  const original = conversation('keep', 'remove');
  const edited = conversation('keep');
  const next = { ...conversation('new independent'), id: 'other-chat' };
  const pending = { id: 'legacy-v1-unsent', upserts: [
    { expected_record: original, record: edited, mode: 'replace' }, { expected_record: null, record: next },
  ], deletes: [] };
  vault.update({ records: [edited, next], sync: { pending } });
  remote.rows = [original];
  remote.cursor++;
  remote.errors.push({ status: 409, error: { code: 'PT409', message: 'HISTORY_LEGACY_BATCH_PENDING' } });
  const restarted = runtime(remote, browser.local, browser.tab);
  await restarted.context.syncFromCloud();
  assert.equal(remote.operations.length, 3);
  assert.equal(remote.operations[0].p_operation_id, pending.id);
  assert.equal(remote.operations[1].p_upserts[0].mode, 'replace');
  assert.deepEqual(remote.rows, [edited, next]);
  assert.deepEqual(restarted.context.getHistoryVault('user').snapshot.records, remote.rows);
});

test('a lost response after commit resumes on refresh with the identical receipt', async () => {
  const remote = server(), browser = runtime(remote);
  const initial = conversation('sent once');
  browser.context.conversations = [initial];
  browser.context.saveConversations();
  remote.loseNextAck = true;
  await browser.context.syncFromCloud();
  assert.deepEqual(remote.rows, [initial]);
  const restarted = runtime(remote, browser.local, browser.tab);
  await restarted.context.syncFromCloud();
  assert.deepEqual(remote.operations, [remote.operations[0], remote.operations[0]]);
  assert.deepEqual(remote.rows, [initial]);
  assert.deepEqual(restarted.context.getHistoryVault('user').snapshot.records, [initial]);
  assert.equal(Object.keys(restarted.context.getHistorySync('user').state.outbox).length, 0);
});

test('a clean local history adopts the canonical provider while retaining the other causal path', async () => {
  const remote = server(), browser = runtime(remote);
  const original = conversation('deepseek local path');
  remote.rows = [original];
  remote.cursor++;
  await browser.context.syncFromCloud();
  const canonical = { ...conversation('sunland canonical path'), provider: 'sunland', model: 'frost',
    history_branches: [original.history] };
  remote.rows = [canonical];
  remote.cursor++;
  await browser.context.syncFromCloud();
  const [cached] = browser.context.getHistoryVault('user').snapshot.records;
  assert.equal(cached.provider, 'sunland');
  assert.deepEqual(cached.history, canonical.history);
  assert.deepEqual(cached.history_branches, canonical.history_branches);
  assert.equal(remote.operations.length, 0);
});

test('managed records adopt server state while sending a persisted deletion only to the Worker', async () => {
  const remote = server(), browser = runtime(remote);
  const canonical = { ...conversation('managed'), authority: true };
  remote.rows = [canonical];
  remote.cursor++;
  await browser.context.syncFromCloud();
  browser.context.conversations = [{ ...canonical, title: 'stale local change' }];
  browser.context.saveConversations();
  await browser.context.syncFromCloud();
  assert.deepEqual(remote.operations, []);
  browser.context.navigator.onLine = false;
  await browser.context.getHistorySync('user').delete(canonical.id, false, true);
  const restarted = runtime(remote, browser.local, browser.tab);
  const operation = restarted.context.getHistorySync('user').state.deleteIntents[canonical.id];
  const workerCalls = [];
  restarted.context.getCurrentVerifiedIdentity = () => ({ userId: 'user' });
  restarted.context.getVerifiedUserId = identity => identity?.userId;
  restarted.context.getVerifiedToken = () => 'app-user';
  restarted.context.authenticatedFetch = async (url, init, _retried, auth) => {
    workerCalls.push([url, JSON.parse(init.body), auth.userId]);
    remote.rows = [];
    remote.deleted.push(canonical.id);
    remote.cursor++;
    return { ok: true };
  };
  await restarted.context.syncFromCloud();
  assert.deepEqual(workerCalls, [['https://api.sunland.dev/v1/conversations/operation', {
    action: 'delete', conversation_id: canonical.id, operation_id: operation.operationId,
  }, 'user']]);
  assert.deepEqual(restarted.context.getHistoryVault('user').snapshot.records, []);
  assert.deepEqual(remote.operations, []);
});

test('queued legacy delete upgrades to the Worker if another device makes the chat authoritative', async () => {
  const remote = server(), browser = runtime(remote);
  const legacy = conversation('legacy');
  remote.rows = [legacy];
  remote.cursor++;
  await browser.context.syncFromCloud();
  await browser.context.getHistorySync('user').delete(legacy.id);
  remote.rows = [{ ...legacy, authority: true }];
  remote.cursor++;
  const calls = [];
  browser.context.getCurrentVerifiedIdentity = () => ({ userId: 'user' });
  browser.context.getVerifiedUserId = identity => identity?.userId;
  browser.context.getVerifiedToken = () => 'app-user';
  browser.context.authenticatedFetch = async (_url, init) => {
    calls.push(JSON.parse(init.body));
    return { ok: true };
  };
  await browser.context.syncFromCloud();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].action, 'delete');
  assert.equal(calls[0].conversation_id, legacy.id);
  assert.equal(typeof calls[0].operation_id, 'string');
  assert.deepEqual(remote.operations, []);
});

test('branch recovery keeps the same operation and target across an uncertain response and selects the server copy', async () => {
  const remote = server(), initial = runtime(remote);
  const source = { ...conversation('main path'), authority: true, history_revision: '42',
    history_branches: [[{ id: 'branch-user', parent_id: null, role: 'user', content: 'preserved branch' }]] };
  remote.rows = [source];
  remote.cursor++;
  const operations = [];
  function attach(runtime) {
    runtime.context.getCurrentVerifiedIdentity = () => ({ userId: 'user' });
    runtime.context.getVerifiedUserId = identity => identity?.userId;
    runtime.context.getVerifiedToken = () => 'app-user';
    runtime.context.belongsToCurrentConversationNamespace = (record, owner) => record.userId === owner;
    runtime.context.newHistoryOperationId = () => crypto.randomUUID();
    runtime.context.authenticatedFetch = async (_url, init) => {
      const command = JSON.parse(init.body);
      operations.push(command);
      if (operations.length === 1) {
        remote.rows.push({ ...source, id: command.target_id, history: source.history_branches[0], history_branches: [], syncForkOf: source.id });
        remote.cursor++;
        throw new DOMException('unknown reply after commit', 'TimeoutError');
      }
      return Response.json({ record: { id: operations[0].target_id } });
    };
  }
  attach(initial);
  await initial.context.syncFromCloud();
  await initial.context.restoreBranchForCurrentUser(source, 0);
  const restarted = runtime(remote, initial.local, initial.tab);
  attach(restarted);
  await restarted.context.restoreBranchForCurrentUser(source, 0);
  assert.deepEqual(operations, [operations[0], operations[0]]);
  assert.equal(restarted.context.currentId, operations[0].target_id);
  assert.equal(restarted.context.getHistoryVault('user').snapshot.currentId, operations[0].target_id);
  await restarted.context.restoreBranchForCurrentUser(source, 0);
  assert.notEqual(operations[2].target_id, operations[0].target_id);
  assert.equal(operations[0].action, 'restore_branch');
  assert.equal(operations[0].branch, 0);
  assert.equal(operations[0].expected_revision, '42');
  assert.equal(restarted.context.currentId, operations[0].target_id);
  assert.deepEqual(restarted.context.getHistoryVault('user').snapshot.records.find(row => row.id === operations[0].target_id).history,
    source.history_branches[0]);
  assert.deepEqual(remote.operations, []);
});

test('a follow-up waits for a post-commit pull even when an older pull was active', async () => {
  const remote = server(), { context } = runtime(remote);
  const canonical = { ...conversation('宁波的'), authority: true };
  remote.rows = [canonical];
  remote.cursor++;
  await context.syncFromCloud();
  const sync = context.getHistorySync('user');
  const read = sync.read.bind(sync);
  let release, started;
  const barrier = new Promise(resolve => { started = resolve; });
  sync.read = async cursor => {
    const result = await read(cursor);
    sync.read = read;
    await new Promise(resolve => { release = resolve; started(); });
    return result;
  };
  const old = context.syncFromCloud();
  await barrier;
  canonical.history.push({ id: 'assistant-current', role: 'assistant', content: '宁波一场' });
  remote.cursor++;
  context.refreshTurnHistory('user', canonical.id);
  const waiting = context.pendingTurnRefresh('user', canonical.id);
  assert.ok(waiting);
  assert.equal(context.pendingTurnRefresh('other', canonical.id), undefined);
  assert.equal(context.pendingTurnRefresh('user', 'other'), undefined);
  release();
  await old;
  await waiting;
  assert.equal(context.conversations[0].history.at(-1).id, 'assistant-current');
  assert.equal(context.pendingTurnRefresh('user', canonical.id), undefined);
  assert.deepEqual(remote.operations, []);
});

test('a failed post-turn pull blocks stale sends until a successful read, never replaying a turn', async () => {
  const remote = server(), { context } = runtime(remote);
  const record = { ...conversation('宁波的'), authority: true };
  remote.rows = [record];
  remote.cursor++;
  context.navigator.onLine = false;
  assert.equal(await context.refreshTurnHistory('user', record.id), false);
  assert.equal(await context.pendingTurnRefresh('user', record.id), false);
  context.navigator.onLine = true;
  assert.equal(await context.pendingTurnRefresh('user', record.id), true);
  assert.equal(context.pendingTurnRefresh('user', record.id), undefined);
  assert.equal(context.conversations[0].id, record.id);
  assert.deepEqual(remote.operations, []);
});

test('a deferred pull cannot run under a new history generation', async () => {
  const remote = server(), { context } = runtime(remote);
  context.navigator.onLine = false;
  await context.refreshTurnHistory('user', 'c');
  context.historySessionGeneration++;
  context.navigator.onLine = true;
  assert.equal(context.pendingTurnRefresh('user', 'c'), undefined);
  assert.deepEqual(remote.databaseTokens, []);
});

test('only an acknowledged completed turn can bridge a delayed history snapshot', async () => {
  const { context } = runtime(server());
  const chat = conversation('浙江的');
  const turn = { requestId: 'r1', accepted: true };
  await context.refreshTurnHistory('user', chat.id, turn);
  assert.equal(context.confirmedReply('user', chat), null);
  await context.refreshTurnHistory('user', chat.id, { ...turn, completed: true });
  assert.equal(context.confirmedReply('user', chat), 'assistant-r1');
  assert.equal(context.confirmedReply('other', chat), null);
  assert.equal(context.confirmedReply('user', { id: 'other' }), null);
  chat.history.push({ id: 'assistant-r1', role: 'assistant' }, { id: 'newer', role: 'user' });
  assert.equal(context.confirmedReply('user', chat), null);
});
