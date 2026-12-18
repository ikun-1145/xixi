import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { conversationTurn, historyHasTurnMessage, latestSavedFurryCard, runningGeneration } from '../ai/conversation-turn.js';
import { HistoryVault } from '../ai/history-vault.js';

test('first send uses a stable client id, root parent, and text-only durable attachment metadata', () => {
  const conversation = { id: 42, title: '新对话', history: [{ role: 'system', content: 'bootstrap' }] };
  const prepared = conversationTurn(conversation, { id: 'request-1', message: { content: '问题' }, hasAttachments: true });
  assert.deepEqual(prepared, { requestId: 'request-1', wire: {
    id: '42', parent_id: null, title: '问题', message_id: 'user-request-1',
    user_text: '问题', has_attachments: true,
  }});
});

test('append and regeneration keep canonical identities and reject unresolved legacy ancestry', () => {
  const user = { id: 'u1', role: 'user', content: '问题' };
  const assistant = { id: 'a1', role: 'assistant', content: '回复' };
  const conversation = { id: 'chat', title: '名称', history: [user, assistant] };
  assert.equal(conversationTurn(conversation, { id: 'turn-2', message: user }).wire.parent_id, 'a1');
  assert.deepEqual(conversationTurn(conversation, { id: 'regen-1', replace: assistant }).wire, {
    id: 'chat', parent_id: 'u1', title: '名称', mode: 'regenerate', replace_id: 'a1',
  });
  assert.equal(conversationTurn({ ...conversation, history: [{ role: 'user', content: 'legacy' }] },
    { id: 'turn-2', message: user }), null);
});

test('a previously accepted send can be reconciled on an alternate causal path and live generation expires', () => {
  const generation = { id: 'turn', state: 'running', expires_at: '2100-01-01T00:00:00Z' };
  const conversation = { history: [], history_branches: [[{ id: 'user-turn' }]], generation };
  assert.equal(historyHasTurnMessage(conversation, 'user-turn'), true);
  assert.equal(historyHasTurnMessage(conversation, 'other'), false);
  assert.equal(runningGeneration(conversation), generation);
  assert.equal(runningGeneration({ generation: { ...generation, expires_at: '2000-01-01T00:00:00Z' } }), null);
});


test('persisted server furry card carries paging identity without making card text into model history', () => {
  const result = { type: 'furry_event_result', status: 'no_results', pageQuery: { city: '广州' },
    eventReference: 'opaque-event-reference', nextCursor: 'cursor-2', events: [] };
  const card = latestSavedFurryCard([{ role: 'user', content: '广州兽聚' },
    { role: 'assistant', content: '没有找到', furryResult: result }]);
  assert.equal(card.isFurryCard, true);
  assert.equal(card.isEmpty, true);
  assert.equal(card.content, '');
  assert.deepEqual(card.furryPage, { query: result.pageQuery, eventReference: result.eventReference, nextCursor: result.nextCursor });
});

test('only an explicit online New Chat action publishes an empty DeepSeek conversation once', async () => {
  const app = readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  const src = app.slice(app.indexOf('const explicitDeepSeekDrafts ='), app.indexOf('function createNewChat('));
  const calls = [], syncRequests = [];
  const context = vm.createContext({
    navigator: { onLine: true }, getCurrentUserId: () => 'owner',
    newHistoryOperationId: () => 'explicit-create-id',
    conversationMutation: (...args) => calls.push(args), scheduleHistorySync: user => syncRequests.push(user),
  });
  const publish = vm.runInContext(src + '\npublishDeepSeekDraft', context);
  const draft = { id: 8, provider: 'deepseek', model: 'deepseek-v4-flash', title: '新对话' };
  await publish(draft, 'owner'); // boot
  context.navigator.onLine = false;
  await publish(draft, 'owner', { type: 'click' });
  context.navigator.onLine = true;
  await publish({ ...draft, provider: 'sunland' }, 'owner', { type: 'click' });
  assert.equal(calls.length, 0);
  await publish(draft, 'owner', { type: 'click' });
  await publish(draft, 'owner', { type: 'click' });
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [['operation', {
    operation_id: 'explicit-create-id', conversation_id: '8', action: 'create', provider: 'deepseek',
    title: '新对话', model: 'deepseek-v4-flash',
  }, 'owner']]);
  assert.deepEqual(syncRequests, ['owner']);
});

test('Realtime waits for scoped JWT installation, refreshes it, and reconciles on reconnect', async () => {
  const app = readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  const realtime = app.slice(app.indexOf('function stopAccountBanRealtime('), app.indexOf('function captureSessionState('));
  let owner = 'owner', deferred, authEntered;
  const installing = new Promise(resolve => { authEntered = resolve; });
  const credentials = ['database-token-1', 'database-token-2', 'database-token-3'];
  const installed = [], watched = [], pulled = [], alarms = new Map();
  let activeHandler;
  const fakeChannel = {
    on(_kind, filter, callback) { watched.push({ filter, callback }); return this; },
    subscribe(callback) { activeHandler = callback; return this; },
    unsubscribe() {},
  };
  let nextAlarm = 0;
  const context = vm.createContext({
    accountBanRealtimeChannel: null, accountBanRealtimeUserId: null, accountBanRealtimeStart: null,
    accountRealtimeRefreshTimer: null, accountRealtimeReconnectTimer: null,
    accountRealtimeReconnectAttempts: 0, accountRealtimeAuth: Promise.resolve(), accountBanned: false,
    sessionGeneration: 0, navigator: { onLine: true }, localStorage: { getItem: () => "app-user" },
    window: { SunlandDatabaseToken: { get: async (expected, minimum) => {
      assert.equal(expected, owner);
      assert.equal(minimum, 300_000);
      return credentials.shift();
    } } },
    supabase: {
      channel: () => fakeChannel,
      realtime: { setAuth: async token => {
        installed.push(token);
        if (installed.length === 1) {
          authEntered();
          await new Promise(resolve => { deferred = resolve; });
        }
      } },
    },
    getCurrentUserId: () => owner, scheduleHistorySync: user => pulled.push(user),
    setTimeout: (callback, delay) => { alarms.set(++nextAlarm, { callback, delay }); return nextAlarm; },
    clearTimeout: handle => alarms.delete(handle), console: { warn() {} },
  });
  vm.runInContext(realtime, context);
  const startup = context.startAccountBanRealtime(owner);
  await installing;
  assert.equal(watched.length, 0);
  deferred();
  await startup;
  assert.deepEqual(watched.filter(entry => entry.filter.table === 'conversation_delta_changes')
    .map(({filter}) => [filter.event, filter.filter]), [['INSERT','user_id=eq.owner'], ['UPDATE','user_id=eq.owner']]);
  activeHandler('SUBSCRIBED');
  watched.find(entry => entry.filter.event === 'UPDATE').callback();
  assert.deepEqual(pulled, ['owner','owner']);
  const refresh = [...alarms.values()].find(alarm => alarm.delay === 240_000);
  await refresh.callback();
  assert.deepEqual(installed, ['database-token-1','database-token-2']);
  activeHandler('CLOSED');
  assert.deepEqual(pulled, ['owner','owner','owner']);
  const reconnect = [...alarms.values()].find(alarm => alarm.delay === 1000);
  reconnect.callback();
  await context.startAccountBanRealtime(owner);
  assert.deepEqual(installed, ['database-token-1','database-token-2','database-token-3']);
  owner = 'other';
  watched.find(entry => entry.filter.event === 'INSERT').callback();
  activeHandler('SUBSCRIBED');
  assert.deepEqual(pulled, ['owner','owner','owner']);
});

test('first managed title uses the existing endpoint and fences the rename by the previous title', async () => {
  const app = readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  const code = app.slice(app.indexOf('async function scheduleManagedTitle('), app.indexOf('const restoredTurnDrafts'));
  const calls = [];
  const context = vm.createContext({
    sessionGeneration: 9, getCurrentUserId: () => 'owner', getVerifiedToken: () => 'app-user',
    generateTitleFromAI: async (...args) => { calls.push(args); return '简短标题'; },
    conversationMutation: async (...args) => { calls.push(args); return { ok: true }; },
    scheduleHistorySync: owner => calls.push(owner),
  });
  vm.runInContext(code, context);
  await context.scheduleManagedTitle({ userId: 'owner', sessionGeneration: 9,
    history: [{ role: 'user', content: '新问题' }], turn: {
      requestId: 'operation-id', autoTitle: true, wire: { id: 'conversation-id', title: '新问题' },
    },
  }, '回复');
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ['conversation-id','新问题','回复',{ userId: 'owner', token: 'app-user', background: true }],
    ['operation', { operation_id: 'operation-id-title', conversation_id: 'conversation-id', action: 'rename',
      title: '简短标题', expected_title: '新问题' }, 'owner'],
    'owner',
  ]);
});

test('the same unaccepted turn restores its draft again on the next send attempt', () => {
  const app = readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  const code = app.slice(app.indexOf('const restoredTurnDrafts'), app.indexOf('function addCanonicalRegenerateButton'));
  const tab = new Map();
  const vault = new HistoryVault({ owner: 'owner',
    storage: { length: 0, getItem: () => null, setItem() { throw new DOMException('full', 'QuotaExceededError'); } },
    tabStorage: { getItem: key => tab.get(key) ?? null, setItem: (key, value) => tab.set(key, value),
      removeItem: key => tab.delete(key) },
  });
  const input = { value: '', dispatchEvent() {} };
  const conversation = { id: 'thread', accepted: false };
  const context = vm.createContext({
    Event, input, currentId: conversation.id, getCurrentUserId: () => 'owner',
    pendingFiles: [], isTemporaryChat: () => false, clearPendingAttachments: () => {},
    belongsToCurrentConversationNamespace: () => true, getHistoryVault: () => vault,
    historyHasTurnMessage: record => record.accepted, logHistoryFailure: (_, error) => { throw error; },
  });
  vm.runInContext(code, context);
  const request = { userId: 'owner', conversationId: conversation.id, turn: {
    requestId: 'same-operation', wire: { message_id: 'same-message', parent_id: 'parent' },
  } };
  for (let attempt = 0; attempt < 2; attempt++) {
    context.persistTurnDraft(request, '待发送');
    input.value = '';
    context.restoreTurnDraft(conversation);
    assert.equal(input.value, '待发送');
  }
  conversation.accepted = true;
  context.restoreTurnDraft(conversation);
  assert.equal(input.value, '');
  assert.equal(vault.getTurnDraft(conversation.id), null);
});
