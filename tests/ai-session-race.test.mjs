import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { IdentityAuthority, getVerifiedToken, getVerifiedUserId, isVerifiedIdentity } from '../ai/verified-identity.js';
import { RequestCoordinator } from '../ai/request-context.js';

const source = fs.readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
const fixtureExpiry = Math.floor(Date.now() / 1000) + 3600;
const tokenFor = (id, version = 1) => {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'test' })}.${encode({ id, version, exp: fixtureExpiry })}.fixture`;
};
const responseFor = (id, version = 1) => Response.json({ token: tokenFor(id, version), user: { id } });
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

function harness(initialToken = tokenFor('A'), values = new Map()) {
  if (initialToken) values.set('token', initialToken);
  const effects = [], listeners = new Map(), refreshes = [];
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  };
  const authority = new IdentityAuthority({ fetchImpl: () => {
    const request = deferred(); refreshes.push(request); return request.promise;
  } });
  const noop = () => {};
  const context = vm.createContext({
    IdentityAuthority, getVerifiedToken, getVerifiedUserId, isVerifiedIdentity,
    identityAuthority: authority, localStorage: storage, sessionStorage: storage,
    session: null, sessionToken: storage.getItem('token'), sessionGeneration: 0, credentialGeneration: 0,
    historySessionGeneration: 0, restoreVersion: 0, checkLoginPromise: null,
    historyRetryTimer: null, historyRetryAt: 0, historyRetryAttempts: 0,
    navigator: { onLine: true }, setTimeout: () => 0,
    restoreLoginPromise: null, restoreLoginPromiseVersion: 0,
    stopProActivationPolling: null, deletedConversationIds: new Set(), deletingConversationIds: new Set(),
    stoppedFurryReplies: new Map(),
    history: [{ role: 'system' }], conversations: [], currentId: null, currentProfile: null,
    pendingFiles: [], composerDrafts: new Map(), composerScope: null,
    restoredTurnDrafts: new Map(), requestErrorsByConversation: new Map(), lastRealSendByConversation: new Map(), regenerationOperations: new Map(),
    syncTimer: null, chatRenderVersion: 0, accountBanned: false,
    usageVersion: 0, hideGlobalLoading: noop, sessionReady: false, lastIdentityErrorReason: '',
    requestCoordinator: { requests: new Map(), abort: noop, finish: noop },
    chatInner: { replaceChildren: () => effects.push('clear-chat'), style: {} },
    input: { value: '' }, deepMode: false,
    location: { replace: url => effects.push(url) },
    window: { addEventListener: (event, handler) => listeners.set(event, handler) },
    document: { getElementById: () => null },
    stopAccountBanRealtime: noop, updateDeepButton: noop, updateRequestUiState: noop,
    clearPendingAttachments: () => { context.pendingFiles = []; }, renderChatList: () => effects.push('render-list'),
    isTemporaryChat: id => String(id).startsWith('tmp-memory-'),
    scheduleRenderUser: () => effects.push('render-user'), updateProviderCapabilityUI: noop,
    bumpRestoreVersion: () => ++context.restoreVersion,
    isRestoreStale: version => version != null && version !== context.restoreVersion,
    sunlandDiagnosticsRuntime: { initialize: async () => {} },
    preserveSunlandLegacyState: () => effects.push('legacy'),
    loadCachedProfile: () => null, loadUserProfileFromCloud: async () => effects.push('profile'),
    restoreLocalConversationState: () => ({ conversations: [], currentId: null }),
    getHistoryVault: () => ({ snapshot: { records: [], currentId: null } }),
    syncFromCloud: async () => effects.push('sync'), checkActivation: async () => {},
    startActivationPolling: noop, loadChat: id => { context.currentId = id; effects.push('load-chat'); },
    showToast: () => effects.push('toast'), SUNLAND_LOGIN_STATE_MESSAGE: 'fixture',
    showBannedAccountOverlay: () => {
      effects.push('ban-overlay');
      storage.removeItem('token');
      storage.removeItem('user');
      context.clearVerifiedSession();
    },
    console: { log: noop, warn: noop, error: noop }, clearTimeout, Headers, AbortSignal,
    alert: () => effects.push('alert'), goToLogin: () => effects.push('login-redirect'),
    fetch: async () => Response.json({ ok: true }),
    restoreLoginState: options => context.checkLogin(options),
  });
  vm.runInContext(source.slice(source.indexOf('function captureSessionState()'), source.indexOf('let isActivated =')), context);
  vm.runInContext(source.slice(source.indexOf('async function checkLogin('), source.indexOf('function renderUserCore(')), context);
  vm.runInContext(source.slice(source.indexOf('async function authenticatedFetch('), source.indexOf('async function apiFetch(')), context);
  vm.runInContext(source.slice(source.indexOf('async function requireLoginForAction('), source.indexOf('function handleFile(')), context);
  const start = source.indexOf('window.addEventListener("storage", event => {');
  vm.runInContext(source.slice(start, source.indexOf('function getHistoryVault(', start)), context);
  return {
    context, values, effects, refreshes, storage, authority,
    resolve: options => context.resolveIdentityResult({ token: storage.getItem('token'), ...options }),
    external(token, key = 'token') {
      const oldValue = storage.getItem('token');
      if (token == null) values.delete('token'); else values.set('token', token);
      listeners.get('storage')({ key, oldValue, newValue: token, storageArea: storage });
    },
  };
}

test('a late A refresh cannot overwrite a newer B login even before its storage event', async () => {
  const app = harness();
  const pending = app.resolve();
  app.values.set('token', tokenFor('B'));
  app.values.set('user', JSON.stringify({ id: 'B' }));
  app.refreshes[0].resolve(responseFor('A', 2));
  assert.equal((await pending).reason, 'stale-resolution');
  assert.equal(app.values.get('token'), tokenFor('B'));
  assert.equal(app.authority.current(), null);
  assert.equal(app.context.session, null);
  assert.deepEqual(app.effects, []);
});

for (const outcome of ['success', '401', 'ban', 'timeout']) {
  test(`checkLogin ignores late A ${outcome} after B login`, async () => {
    const app = harness();
    const pending = app.context.checkLogin({ waitForUserState: true });
    app.values.set('token', tokenFor('B'));
    app.values.set('user', JSON.stringify({ id: 'B' }));
    if (outcome === 'ban') app.refreshes[0].resolve(Response.json({ error: 'ACCOUNT_BANNED' }, { status: 403 }));
    else if (outcome === 'timeout') app.refreshes[0].reject(new Error('fixture timeout'));
    else app.refreshes[0].resolve(outcome === '401' ? new Response('', { status: 401 }) : responseFor('A', 2));
    await pending;
    assert.equal(app.values.get('token'), tokenFor('B'));
    assert.equal(app.context.session, null);
    assert.deepEqual(app.effects, []);
  });
}

test('logout in another tab revokes pending refresh and cannot be undone', async () => {
  const app = harness();
  const pending = app.resolve();
  app.external(null);
  await app.context.checkLoginPromise;
  app.effects.length = 0;
  app.refreshes[0].resolve(responseFor('A', 2));
  assert.equal((await pending).reason, 'stale-resolution');
  assert.equal(app.values.has('token'), false);
  assert.equal(app.context.session, null);
  assert.deepEqual(app.effects, []);
});

test('remote revocation opens login from background recovery without a toast', async () => {
  const app = harness();
  const pending = app.context.checkLogin({ background: true });
  app.refreshes[0].resolve(Response.json({ error: 'SESSION_INVALID' }, { status: 401 }));
  await pending;
  assert.equal(app.values.has('token'), false);
  assert.ok(app.effects.includes('login.html?return=ai.html'));
  assert.ok(!app.effects.includes('toast'));
});

test('only a confirmed account ban shows the overlay during Web session recovery', async () => {
  for (const [status, error, banned] of [
    [403, 'ACCOUNT_BANNED', true],
    [401, 'SESSION_INVALID', false],
    [403, 'ACCOUNT_NOT_ACTIVE', false],
  ]) {
    const app = harness();
    const pending = app.context.checkLogin();
    app.refreshes[0].resolve(Response.json({ error }, { status }));
    await pending;
    assert.equal(app.values.has('token'), false);
    assert.equal(app.effects.includes('ban-overlay'), banned);
    assert.equal(app.effects.includes('toast'), !banned && status !== 401);
    assert.equal(app.effects.includes('login.html?return=ai.html'), status === 401);
  }
});

test('Web API denial shows the ban overlay only for the credential that was denied', async () => {
  for (const switched of [false, true]) {
    const app = harness();
    const login = app.resolve();
    app.refreshes[0].resolve(responseFor('A'));
    await login;
    const denial = deferred();
    app.context.fetch = () => denial.promise;
    const pending = app.context.authenticatedFetch('https://api.sunland.dev');
    const nextToken = tokenFor('B');
    if (switched) app.values.set('token', nextToken);
    denial.resolve(Response.json({ error: 'ACCOUNT_BANNED' }, { status: 403 }));
    assert.equal(await pending, null);
    assert.equal(app.effects.includes('ban-overlay'), !switched);
    assert.equal(app.storage.getItem('token'), switched ? nextToken : null);
  }
});

test('storage login switches to B immediately without waiting for A refresh', async () => {
  const app = harness();
  const old = app.context.checkLogin();
  app.external(tokenFor('B'));
  assert.equal(app.refreshes.length, 2);
  app.refreshes[1].resolve(responseFor('B', 2));
  await app.context.checkLoginPromise;
  assert.equal(app.context.session.userId, 'B');
  app.effects.length = 0;
  app.refreshes[0].resolve(new Response('', { status: 401 }));
  await old;
  assert.equal(app.context.session.userId, 'B');
  assert.equal(app.values.get('token'), tokenFor('B'));
  assert.deepEqual(app.effects, []);
});

test('page reload recovery coalesces duplicate refreshes and loads only current user data', async () => {
  const app = harness();
  const first = app.context.checkLogin({ waitForUserState: true });
  const second = app.context.checkLogin();
  assert.equal(app.refreshes.length, 1);
  app.refreshes[0].resolve(responseFor('A', 2));
  await Promise.all([first, second]);
  assert.equal(app.context.session.userId, 'A');
  assert.equal(app.values.get('token'), tokenFor('A', 2));
  assert.ok(app.effects.includes('profile'));
  assert.ok(app.effects.includes('sync'));
});

test('same-account focus recovery keeps the live chat and composer when cached selection differs', async () => {
  const app = harness();
  const login = app.context.checkLogin();
  app.refreshes[0].resolve(responseFor('A'));
  await login;

  const { context, effects } = app;
  const records = [{ id: 'one' }, { id: 'two' }];
  const image = new File(['image draft'], 'draft.png', { type: 'image/png' });
  context.conversations = records;
  context.currentId = context.composerScope = 'two';
  context.input.value = 'draft in two';
  context.pendingFiles = [image];
  context.getHistoryVault = () => ({ snapshot: { records: structuredClone(records), currentId: 'one' } });
  effects.length = 0;

  await context.checkLogin({ skipCloudSync: true });

  assert.equal(context.currentId, 'two');
  assert.equal(context.composerScope, 'two');
  assert.equal(context.input.value, 'draft in two');
  assert.deepEqual(context.pendingFiles, [image]);
  assert.ok(!effects.includes('load-chat'));
});

async function openDrafts() {
  const app = harness();
  const login = app.context.checkLogin();
  app.refreshes[0].resolve(responseFor('A'));
  await login;
  const { context } = app;
  const normal = { id: 'normal-chat', userId: 'A', provider: 'deepseek', history: [] };
  const temporary = { ...normal, id: 'tmp-memory-draft' };
  const conversations = [normal, temporary];
  const file = new File(['draft image'], 'draft.png', { type: 'image/png' });
  const savedDraft = { text: 'normal draft', files: [file] };
  const generation = context.sessionGeneration;
  const historyGeneration = context.historySessionGeneration;
  context.conversations = conversations;
  context.currentId = context.composerScope = temporary.id;
  context.input.value = 'temporary draft';
  context.pendingFiles = [file];
  context.composerDrafts.set(normal.id, savedDraft);
  context.requestErrorsByConversation.set(normal.id, { message: 'old request error' });
  context.deletedConversationIds.add('deleted-chat');
  return { app, normal, temporary, conversations, file, savedDraft, generation, historyGeneration };
}

test('same-account storage updates and duplicate notifications preserve drafts and live chat state', async () => {
  const { app, normal, temporary, conversations, file, savedDraft, generation, historyGeneration } = await openDrafts();
  const { context, effects, refreshes } = app;
  effects.length = 0;

  app.external(tokenFor('A', 2));
  const verify = context.checkLoginPromise;
  app.external(tokenFor('A', 2));
  assert.equal(context.getCurrentUserId(), null);
  assert.equal(context.input.value, 'temporary draft');
  assert.equal(await context.authenticatedFetch('https://fixture.invalid'), null);
  assert.equal(refreshes.length, 2);
  refreshes[1].resolve(responseFor('A', 3));
  await verify;
  const effectCount = effects.length;
  app.external(tokenFor('A', 2));

  assert.equal(effects.length, effectCount);
  assert.equal(context.getCurrentUserId(), 'A');
  assert.equal(context.sessionGeneration, generation);
  assert.equal(context.historySessionGeneration, historyGeneration);
  assert.equal(context.conversations, conversations);
  assert.equal(context.currentId, temporary.id);
  assert.equal(context.composerScope, temporary.id);
  assert.equal(context.input.value, 'temporary draft');
  assert.deepEqual(context.pendingFiles, [file]);
  assert.equal(context.composerDrafts.get(normal.id), savedDraft);
  assert.ok(context.requestErrorsByConversation.has(normal.id));
  assert.ok(context.deletedConversationIds.has('deleted-chat'));
  assert.ok(!effects.includes('clear-chat') && !effects.includes('load-chat'));
});

test('temporary cross-tab verification failure and a blocked send keep the drafts for retry', async () => {
  const { app, normal, temporary, file, savedDraft } = await openDrafts();
  const { context, effects, refreshes } = app;
  app.external(tokenFor('A', 2));
  const verify = context.checkLoginPromise;
  refreshes[1].reject(new Error('fixture timeout'));
  await verify;

  const action = context.requireLoginForAction();
  refreshes[2].resolve(new Response('temporarily unavailable', { status: 503 }));
  assert.equal(await action, false);
  assert.equal(app.values.get('token'), tokenFor('A', 2));
  assert.equal(context.getCurrentUserId(), null);
  assert.equal(context.currentId, temporary.id);
  assert.equal(context.input.value, 'temporary draft');
  assert.deepEqual(context.pendingFiles, [file]);
  assert.equal(context.composerDrafts.get(normal.id), savedDraft);
  assert.ok(!effects.includes('login-redirect') && !effects.includes('clear-chat'));

  const retry = context.checkLogin({ retainToken: true });
  refreshes[3].resolve(responseFor('A', 3));
  await retry;
  assert.equal(context.getCurrentUserId(), 'A');
  assert.equal(context.input.value, 'temporary draft');
  assert.equal(context.composerDrafts.get(normal.id), savedDraft);
});

for (const result of ['logout', 'different account']) {
  test(`${result} clears visible and saved drafts and account-scoped conversation state`, async () => {
    const { app, normal, generation } = await openDrafts();
    const { context, effects, refreshes } = app;
    if (result === 'logout') {
      app.external(null);
    } else {
      const nextChat = { id: normal.id, userId: 'B', history: [] };
      context.getHistoryVault = userId => ({ snapshot: { records: userId === 'B' ? [nextChat] : [], currentId: normal.id } });
      app.external(tokenFor('B'));
      assert.equal(context.getCurrentUserId(), null);
      refreshes[1].resolve(responseFor('B'));
    }
    await context.checkLoginPromise;

    assert.equal(context.getCurrentUserId(), result === 'logout' ? null : 'B');
    assert.equal(context.conversations.length, result === 'logout' ? 0 : 1);
    assert.ok(context.conversations.every(chat => chat.userId === 'B'));
    assert.equal(context.input.value, '');
    assert.equal(context.pendingFiles.length, 0);
    assert.equal(context.composerDrafts.size, 0);
    assert.equal(context.requestErrorsByConversation.size, 0);
    assert.equal(context.deletedConversationIds.size, 0);
    assert.equal(context.sessionGeneration, generation + 1);
    assert.equal(effects.filter(effect => effect === 'clear-chat').length, 1);
  });
}

test('late API 401 and network failure cannot clear or redirect a newer session', async () => {
  for (const outcome of ['401', 'timeout']) {
    const app = harness();
    const login = app.resolve(); app.refreshes[0].resolve(responseFor('A')); await login;
    const response = deferred(); app.context.fetch = () => response.promise;
    const pending = app.context.authenticatedFetch('https://fixture.invalid');
    app.values.set('token', tokenFor('B'));
    app.effects.length = 0;
    if (outcome === 'timeout') response.reject(new Error('fixture timeout'));
    else response.resolve(new Response('', { status: 401 }));
    assert.equal(await pending, null);
    assert.equal(app.values.get('token'), tokenFor('B'));
    assert.deepEqual(app.effects, []);
  }
});

test('API refresh failure after B login does not remove B credentials', async () => {
  const app = harness();
  const login = app.resolve(); app.refreshes[0].resolve(responseFor('A')); await login;
  app.context.fetch = async () => new Response('', { status: 401 });
  const pending = app.context.authenticatedFetch('https://fixture.invalid');
  await new Promise(resolve => setImmediate(resolve));
  app.values.set('token', tokenFor('B'));
  app.effects.length = 0;
  app.refreshes[1].resolve(new Response('', { status: 401 }));
  assert.equal(await pending, null);
  assert.equal(app.values.get('token'), tokenFor('B'));
  assert.deepEqual(app.effects, []);
});

test('a cleared authority starts a fresh request even when the same token returns', async () => {
  const requests = [];
  const authority = new IdentityAuthority({ fetchImpl: () => {
    const next = deferred(); requests.push(next); return next.promise;
  } });
  const first = authority.resolve({ token: tokenFor('A') });
  authority.clear();
  const second = authority.resolve({ token: tokenFor('A') });
  assert.equal(requests.length, 2);
  requests[0].resolve(responseFor('A'));
  assert.equal((await first).reason, 'stale-resolution');
  const third = authority.resolve({ token: tokenFor('A') });
  assert.equal(requests.length, 2);
  requests[1].resolve(responseFor('A', 2));
  const results = await Promise.all([second, third]);
  assert.ok(results.every(result => result.ok));
});

test('changing credentials during refresh JSON parsing cannot establish old identity', async () => {
  const app = harness();
  const body = deferred(), pending = app.resolve();
  app.refreshes[0].resolve({ ok: true, json: () => body.promise });
  await Promise.resolve();
  app.values.delete('token');
  body.resolve({ token: tokenFor('A'), user: { id: 'A' } });
  assert.equal((await pending).reason, 'stale-resolution');
  assert.equal(app.authority.current(), null);
  assert.equal(app.values.has('token'), false);
});

test('concurrent authenticated calls share one refresh and both complete without signing out', async () => {
  const app = harness();
  const requests = [];
  app.context.fetch = async (_url, init) => { requests.push(init.headers.authorization); return Response.json({ ok: true }); };
  const first = app.context.authenticatedFetch('https://fixture.invalid/one');
  const second = app.context.authenticatedFetch('https://fixture.invalid/two');
  assert.equal(app.refreshes.length, 1);
  app.refreshes[0].resolve(responseFor('A', 2));
  const results = await Promise.all([first, second]);
  assert.ok(results.every(result => result?.ok));
  assert.deepEqual(requests, [1, 2].map(() => `Bearer ${tokenFor('A', 2)}`));
  assert.equal(app.context.session.userId, 'A');
});

test('a current-session timeout retains credentials and a subsequent refresh can recover', async () => {
  const app = harness();
  const first = app.resolve({ force: true });
  app.refreshes[0].reject(new Error('fixture timeout'));
  assert.equal((await first).reason, 'verification-unavailable');
  assert.equal(app.values.get('token'), tokenFor('A'));
  const retry = app.resolve({ force: true });
  app.refreshes[1].resolve(responseFor('A', 2));
  assert.equal((await retry).ok, true);
  assert.equal(app.context.session.userId, 'A');
});

test('storage clear and A to B to A invalidate old work despite the same final user and token', async () => {
  const app = harness();
  const old = app.resolve();
  app.external(null, null);
  await app.context.checkLoginPromise;
  app.external(tokenFor('B'));
  const b = app.context.checkLoginPromise;
  app.external(tokenFor('A'));
  const a = app.context.checkLoginPromise;
  app.refreshes[2].resolve(responseFor('A'));
  await a;
  app.effects.length = 0;
  app.refreshes[1].resolve(responseFor('B'));
  app.refreshes[0].resolve(responseFor('A'));
  await b;
  assert.equal((await old).reason, 'stale-resolution');
  assert.equal(app.context.session.userId, 'A');
  assert.deepEqual(app.effects, []);
});

test('old profile success and failure cannot mutate a new A session after A to B to A', async () => {
  for (const outcome of ['success', 'failure']) {
    const app = harness();
    const initial = app.resolve(); app.refreshes[0].resolve(responseFor('A')); await initial;
    const profile = deferred();
    const query = { select() { return query; }, eq() { return query; }, maybeSingle: () => profile.promise };
    app.context.supabase = { from: () => query };
    app.context.cacheProfile = () => app.effects.push('cache-profile');
    app.context.startAccountBanRealtime = () => app.effects.push('realtime');
    vm.runInContext(source.slice(source.indexOf('async function loadUserProfileFromCloud()'), source.indexOf('function getAvatarUrl(')), app.context);
    const old = app.context.loadUserProfileFromCloud();
    app.external(tokenFor('B'));
    const b = app.context.checkLoginPromise;
    app.external(tokenFor('A'));
    const a = app.context.checkLoginPromise;
    // Avoid initiating a new profile request: this test isolates the old response.
    app.context.loadUserProfileFromCloud = async () => {};
    app.refreshes[2].resolve(responseFor('A')); await a;
    app.effects.length = 0;
    if (outcome === 'failure') profile.reject(new Error('old fixture failure'));
    else profile.resolve({ data: { name: 'OLD PROFILE', is_banned: true }, error: null });
    await old;
    assert.deepEqual(app.effects, []);
    assert.equal(app.context.currentProfile, null);
    app.refreshes[1].resolve(responseFor('B')); await b;
  }
});

test('request writes remain valid across normal token refresh but not across a new session', async () => {
  const app = harness();
  const login = app.resolve(); app.refreshes[0].resolve(responseFor('A')); await login;
  const conversation = { id: 1, provider: 'deepseek', userId: 'A', history: [] };
  const coordinator = new RequestCoordinator({ getConversation: () => conversation,
    getCurrentUserId: () => app.context.getCurrentUserId(), getSessionGeneration: () => app.context.sessionGeneration });
  const request = coordinator.begin({ conversation, identity: app.context.session.identity, userId: 'A', providerId: 'deepseek' });
  app.context.input.value = 'temporary draft';
  app.context.composerScope = 'tmp-memory-test';
  app.context.composerDrafts.set('normal-chat', {text:'normal draft', files:[]});
  const renewed = app.resolve({ force: true }); app.refreshes[1].resolve(responseFor('A', 2)); await renewed;
  assert.equal(coordinator.canWrite(request), true);
  assert.equal(app.context.input.value, 'temporary draft');
  assert.equal(app.context.composerDrafts.get('normal-chat').text, 'normal draft');
  app.context.clearVerifiedSession();
  assert.equal(app.context.input.value, '');
  assert.equal(app.context.composerScope, null);
  assert.equal(app.context.composerDrafts.size, 0);
  const restored = app.resolve(); app.refreshes[2].resolve(responseFor('A', 2)); await restored;
  assert.equal(coordinator.canWrite(request), false);
  assert.equal(coordinator.appendMessage(request, { role: 'assistant', content: 'old private answer' }), false);
  assert.deepEqual(conversation.history, []);
});

test('focus recovery notices a same-tab credential change before allocating its restore version', async () => {
  const app = harness();
  app.context.bumpRestoreVersion = () => ++app.context.restoreVersion;
  app.context.finalizeRenderUser = () => app.effects.push('final-render');
  const start = source.indexOf('async function restoreLoginState(');
  vm.runInContext(source.slice(start, source.indexOf('window.addEventListener("focus"', start)), app.context);
  app.values.set('token', tokenFor('B'));
  const restore = app.context.restoreLoginState();
  assert.equal(app.refreshes.length, 1);
  app.refreshes[0].resolve(responseFor('B'));
  await restore;
  assert.equal(app.context.session.userId, 'B');
  assert.ok(app.effects.includes('final-render'));
});

test('external credential verification does not broadcast another token and cause refresh echo', async () => {
  const app = harness();
  app.external(tokenFor('B'));
  app.refreshes[0].resolve(responseFor('B', 2));
  await app.context.checkLoginPromise;
  assert.equal(app.values.get('token'), tokenFor('B'));
  assert.equal(app.context.session.identity.token, tokenFor('B'));
  assert.equal(app.context.session.userId, 'B');
});

for (const status of [200, 401]) {
  test(`normal same-user renewal preserves another in-flight ${status} response`, async () => {
    const app = harness();
    const login = app.resolve(); app.refreshes[0].resolve(responseFor('A')); await login;
    const responses = [deferred(), deferred()];
    // Use the real membership request guard too: token renewal invalidates its snapshot.
    Object.assign(app.context, { URL, AbortSignal, atob });
    Object.assign(app.context.window, { localStorage: app.storage, setTimeout, clearTimeout });
    vm.runInContext(fs.readFileSync(new URL('../ai/pro-payment.js', import.meta.url), 'utf8'), app.context);
    app.context.window.SunlandProPayment.setIdentity('A', tokenFor('A'));
    let calls = 0;
    app.context.fetch = () => ++calls <= 2 ? responses[calls - 1].promise : Promise.resolve(Response.json({ ok: true }));
    const first = app.context.authenticatedFetch('https://fixture.invalid/one');
    const second = app.context.authenticatedFetch('https://fixture.invalid/two');
    responses[0].resolve(new Response('', { status: 401 }));
    await new Promise(resolve => setImmediate(resolve));
    app.refreshes[1].resolve(responseFor('A', 2));
    assert.equal((await first).ok, true);
    responses[1].resolve(Response.json({ ok: true }, { status }));
    assert.equal((await second)?.ok, true);
    assert.equal(app.refreshes.length, 2);
    assert.equal(app.values.get('token'), tokenFor('A', 2));
  });
}

test('login restoration opens durable local history while cloud history is still pending', async () => {
  const app = harness();
  const cloud = deferred();
  const saved = { id: 'local-chat', userId: 'A', history: [{ role: 'user', content: 'offline' }] };
  app.context.getHistoryVault = () => ({ snapshot: { records: [saved], currentId: saved.id } });
  app.context.syncFromCloud = () => { app.effects.push('sync-started'); return cloud.promise; };
  const restore = app.context.checkLogin({ waitForUserState: true });
  app.refreshes[0].resolve(responseFor('A'));
  await restore;
  assert.equal(app.context.currentId, saved.id);
  assert.deepEqual(app.effects.filter(effect => ['sync-started', 'load-chat'].includes(effect)), ['load-chat', 'sync-started']);
  cloud.resolve();
});
