import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import { classifyAiResponseError } from '../ai/ai-request-errors.js';
import { historyAcknowledgesTurn } from '../ai/conversation-turn.js';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../ai/app.js');
const html = read('../ai.html');
const section = (start, end) => app.slice(app.indexOf(start), app.indexOf(end, app.indexOf(start)));
const statusSource = section('function updateWebSearchStatus(', 'async function runDeepSeekRequest(');
const renderFurrySource = section('function renderRequestFurryCard(', 'function addMessage(');
const runSource = section('async function runDeepSeekRequest(', 'const lastRealSendByConversation');
const buttonSource = section('function updateWebSearchButton()', 'function updateDeepButton()');

function buttonHarness() {
  const dom = new JSDOM('<button id="webSearchBtn"></button><div id="uploadPreview"></div>');
  const capability = { fileUpload: true };
  const init = section('const webSearchBtn =', 'let providerCapabilityState =');
  const create = new Function('document', 'window', 'uiText', 'providerCapabilityState',
    `${init}\n${buttonSource}\nupdateWebSearchButton(); return {
      button: webSearchBtn, enabled: () => webSearchEnabled,
      update: updateWebSearchButton, files: pendingFiles
    };`);
  return { ...create(dom.window.document, dom.window, x => x, capability), capability, dom };
}

function requestHarness({ enabled = true, response, visible = true, cancel = false, deep = false, turn, mobile = false, position, cloudTurn } = {}) {
  const dom = new JSDOM('<div id="bubble"></div>');
  const requests = [], messages = [], statuses = [], notices = [], errors = [], usage = [], labels = [], timers = [], drafts = [];
  const submissions = [];
  const completedReplies = [];
  let currentUserId = 'user-a';
  let historyReads = 0;
  const historySync = {
    state: { incoming: {}, bases: {} },
    isCurrent: () => true,
    enqueue: async action => action(),
    pullDeltas: async () => {
      historyReads++;
      const record = await cloudTurn;
      if (record) historySync.state.incoming[turn.wire.id] = record;
    },
  };
  const context = {
    webSearch: enabled, model: 'deepseek-v4-flash', deep,
    sessionGeneration: 0, userId: 'user-a', conversationId: 7, history: [{ role: 'user', content: '原始问题' }],
    controller: new AbortController(), bubble: dom.window.document.querySelector('#bubble'),
    ...(turn ? { turn, history: [{ role: 'system', content: 'bootstrap' },
      { role: 'user', content: 'older question' }, { role: 'assistant', content: 'older answer' },
      { role: 'user', content: 'latest question' }] } : {}),
  };
  const noop = () => {};
  const deps = {
    sessionGeneration: 0, window: { _isMobile: mobile }, document: dom.window.document,
    stoppedFurryReplies: new Map(),
    regenerationOperations: new Map(),
    locationSupported: () => Boolean(position), isTemporaryChat: () => false,
    locateDevice: async (_precision, {onStatus}) => { onStatus('locating'); return position; },
    authenticatedFetch: async (_, init) => { submissions.push(JSON.parse(init.body)); },
    uiText: x => x, isRequestVisible: () => visible, showToast: x => notices.push(x),
    newHistoryOperationId: () => 'request-7', setTimeout: (callback, delay) => { timers.push({ callback, delay }); return timers.length; }, clearTimeout: noop,
    stopRequest: noop, localStorage: { getItem: () => 'mock-token' },
    renderRequestError: (_, text) => errors.push(text), goToLogin: noop, classifyAiResponseError,
    buildFurryEventModelHistory: x => x, buildVisionMessages: x => x,
    DEEPSEEK_VISION_MODEL: 'vision',
    apiFetch: async (...args) => { requests.push(args); return response; },
    observeTraceResponse: () => 'trace', getCurrentUserId: () => currentUserId,
    getVerifiedToken: () => 'verified-app-token',
    persistTurnDraft: (_context, value) => drafts.push(value),
    parseRemaining: x => x === null ? null : Number(x), usageDate: () => '2026-10-19',
    renderRemaining: x => usage.push(x), refreshChatUsage: noop,
    abortMissingTarget: () => context.controller.signal.aborted || currentUserId !== context.userId,
    currentId: 7, showLimitModal: noop,
    requestCoordinator: { canWrite: () => !context.controller.signal.aborted && currentUserId === context.userId },
    ensureReasoningDisclosure: noop, ensureAssistantContent: x => x,
    renderSafeMarkdown: (target, text) => { target.textContent = text; },
    isNearBottom: () => false, chat: {}, getHistorySync: () => historySync,
    historyAcknowledgesTurn, logHistoryFailure: noop,
    createAssistantHistoryMessage: (content, reasoning) => ({ role: 'assistant', content, reasoning }),
    appendRequestMessage: (_, message) => { messages.push(message); return true; },
    renderCompletedDeepSeekResponse: (_, content) => completedReplies.push(content), scheduleRequestTitle: noop, scheduleManagedTitle: noop,
    addRegenerateButton: noop, decorateVisibleCodeBlocks: noop, saveConversations: noop,
    console: { error: (...args) => errors.push(args), warn: noop }, TextDecoder, Response,
  };
  const run = new Function(...Object.keys(deps), 'statuses', 'labels', `${renderFurrySource}
    ${statusSource}
    const originalStatus = updateWebSearchStatus;
    updateWebSearchStatus = (context, status) => {
      statuses.push(status); originalStatus(context, status);
      labels.push(context.bubble.querySelector('.web-search-status')?.getAttribute('aria-label') ?? null);
    };
    ${runSource}
    return runDeepSeekRequest;`)(...Object.values(deps), statuses, labels);
  if (cancel) context.controller.abort();
  return {
    run: () => run(context), setVisible: value => { visible = value; },
    context, requests, messages, statuses, notices, errors, usage, labels, timers, drafts, submissions, dom,
    completedReplies, historyReads: () => historyReads,
    switchAccount: () => { currentUserId = 'user-b'; },
  };
}

function streamResponse(events, split = false) {
  const text = events.map(value => `data: ${typeof value === 'string' ? value : JSON.stringify(value)}\n\n`).join('');
  const bytes = new TextEncoder().encode(text);
  return new Response(new ReadableStream({ start(controller) {
    if (split) {
      for (let i = 0; i < bytes.length; i += 7) controller.enqueue(bytes.slice(i, i + 7));
    } else controller.enqueue(bytes);
    controller.close();
  } }), { headers: { 'content-type': 'text/event-stream', 'x-remain': '11', 'x-usage-date': '2026-10-19' } });
}
const answer = { choices: [{ delta: { content: '正常回复' } }] };
const searchStatus = status => ({ type: 'web_search_status', status });

test('device location posts only the matching one-time request and stays outside saved messages', async () => {
  const call = {type:'client_location_request', requestId:'request-7', conversationId:'7',
    callId:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', precision:'city'};
  const position = {status:'success', city:'上海市'};
  const encoder = new TextEncoder();
  let streamController;
  const response = new Response(new ReadableStream({start(controller) {
    streamController = controller;
    for (const frame of [{...call, conversationId:'other'}, call, call]) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
    }
  }}), {headers:{'content-type':'text/event-stream'}});
  const h = requestHarness({response, position, enabled:false});
  const running = h.run();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.requests[0][0].client_location_v1, true);
  assert.equal(h.requests[0][0].auto_web_search_v1, undefined);
  assert.equal(h.requests[0][0].web_search, false);
  assert.deepEqual(h.submissions, [{requestId:call.requestId, conversationId:call.conversationId, callId:call.callId, result:position}]);
  for (const frame of [{...call, type:'client_location_result', status:'success'}, answer]) {
    streamController.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
  }
  streamController.enqueue(encoder.encode('data: [DONE]\n\n'));
  streamController.close();
  await running;
  assert.equal(h.messages.length, 1);
  assert.equal(h.messages[0].content, '正常回复');
});

test('search toggle starts off, toggles via native button, survives conversation changes and resets on fresh initialization', () => {
  const first = buttonHarness();
  assert.equal(first.enabled(), false);
  assert.equal(first.button.getAttribute('aria-pressed'), 'false');
  first.button.click();
  assert.equal(first.enabled(), true);
  assert.equal(first.button.getAttribute('aria-pressed'), 'true');
  first.dom.window.dispatchEvent(new first.dom.window.Event('site-language-change'));
  assert.equal(first.enabled(), true);
  assert.doesNotMatch(section('function loadChat(', 'input.addEventListener("input"'), /webSearchEnabled\s*=/);
  assert.equal(buttonHarness().enabled(), false);
  first.button.click();
  assert.equal(first.enabled(), false);
});

test('unsupported provider and attached images disable search and restore the in-memory preference', () => {
  const ui = buttonHarness();
  ui.button.click();
  ui.capability.fileUpload = false;
  ui.update();
  assert.equal(ui.button.disabled, true);
  assert.equal(ui.button.getAttribute('aria-pressed'), 'false');
  ui.button.click();
  assert.equal(ui.enabled(), true);
  ui.capability.fileUpload = true;
  ui.files.push({});
  ui.update();
  assert.equal(ui.button.disabled, true);
  ui.files.pop();
  ui.update();
  assert.equal(ui.button.disabled, false);
  assert.equal(ui.button.getAttribute('aria-pressed'), 'true');
});

test('disabled search sends explicit false and preserves messages, model, quota and stream output', async () => {
  const h = requestHarness({ enabled: false, response: streamResponse([answer, '[DONE]'], true) });
  await h.run();
  assert.equal(h.requests.length, 1);
  assert.equal(h.requests[0][0].web_search, false);
  assert.equal(h.requests[0][0].model, 'deepseek-v4-flash');
  assert.deepEqual(h.requests[0][0].messages, h.context.history);
  assert.equal(h.requests[0][2], h.context.controller.signal);
  assert.equal(h.messages[0].content, '正常回复');
  assert.equal(h.requests[0][0].request_id, 'request-7');
  assert.equal(h.context.webSearchConfirmed, undefined);
  assert.deepEqual(h.notices, []);
  assert.equal(h.context.bubble.querySelector('.web-search-status'), null);
});

test('search completion event drives processing before normal SSE output, without extra history messages', async () => {
  const h = requestHarness({ response: streamResponse([searchStatus('search_complete'), answer, '[DONE]'], true) });
  await h.run();
  assert.equal(h.requests[0][0].web_search, true);
  assert.equal(h.context.webSearchConfirmed, true);
  assert.ok(h.statuses.indexOf('search_complete') < h.statuses.indexOf('answering'));
  assert.ok(h.labels.includes('正在搜索网络…'));
  assert.ok(h.labels.includes('正在整理搜索结果…'));
  assert.equal(h.messages.length, 1);
  assert.equal(h.messages[0].content, '正常回复');
  assert.deepEqual(h.notices, []);
  assert.equal(h.context.bubble.querySelector('.web-search-status'), null);
});

test('search failure warns once and continues the normal answer', async () => {
  const h = requestHarness({ response: streamResponse([searchStatus('search_failed'), answer, '[DONE]']) });
  await h.run();
  assert.deepEqual(h.notices, ['联网搜索失败，已使用普通模式回答']);
  assert.equal(h.messages[0].content, '正常回复');
  assert.deepEqual(h.errors, []);
});

test('HTTP 200 legacy stream without search confirmation warns without replay or fabricated success', async () => {
  const h = requestHarness({ response: streamResponse([answer, answer, '[DONE]']) });
  await h.run();
  assert.equal(h.context.webSearchConfirmed, undefined);
  assert.equal(h.requests.length, 1);
  assert.deepEqual(h.notices, ['未确认联网搜索，当前回答可能未使用网络资料']);
  assert.equal(h.messages[0].content, '正常回复正常回复');
  assert.ok(!h.statuses.includes('search_complete'));
});

test('reasoning fragments preserve DeepSeek thinking and answer after search completes', async () => {
  const h = requestHarness({ deep: true, response: streamResponse([
    searchStatus('search_complete'),
    { choices: [{ delta: { reasoning_content: '先查询' } }] },
    { choices: [{ delta: { reasoning_content: '再整理' } }] },
    answer, '[DONE]',
  ], true) });
  await h.run();
  assert.equal(h.context.reasoningContent, '先查询再整理');
  assert.deepEqual(h.messages, [{ role: 'assistant', content: '正常回复', reasoning: '先查询再整理' }]);
  assert.deepEqual(h.notices, []);
  assert.equal(h.context.bubble.querySelector('.web-search-status'), null);
});

test('403 and 429 fail without retrying, persisting empty answers, or leaving search status', async () => {
  for (const status of [403, 429]) {
    const h = requestHarness({ response: new Response('{}', { status }) });
    await h.run();
    assert.equal(h.requests.length, 1, String(status));
    assert.equal(h.messages.length, 0, String(status));
    assert.ok(h.errors.length > 0, String(status));
    assert.equal(h.context.bubble.querySelector('.web-search-status'), null, String(status));
    assert.equal(h.context.webSearchConfirmed, undefined, String(status));
  }
});

test('switching conversation while the real request awaits response isolates all later status and output', async () => {
  let resolveResponse;
  const response = new Promise(resolve => { resolveResponse = resolve; });
  const h = requestHarness({ response });
  const pending = h.run();
  assert.equal(h.requests.length, 1);
  const status = h.context.bubble.querySelector('.web-search-status');
  assert.equal(status.getAttribute('aria-label'), '正在搜索网络…');
  assert.equal(status.textContent, '');
  assert.equal(status.getAttribute('role'), 'status');
  h.setVisible(false);
  // Loading another conversation replaces the visible chat DOM while this request remains pending.
  h.context.bubble.replaceChildren();
  resolveResponse(streamResponse([searchStatus('search_failed'), answer, '[DONE]'], true));
  await pending;
  assert.equal(h.context.bubble.textContent, '');
  assert.deepEqual(h.notices, []);
  assert.deepEqual(h.messages, [{ role: 'assistant', content: '正常回复', reasoning: '' }]);
  assert.equal(h.requests.length, 1);
});

test('legacy JSON completion keeps the answer with an unconfirmed search notice and no replay', async () => {
  const h = requestHarness({ response: new Response(JSON.stringify({
    choices: [{ message: { content: '旧网关回复' } }],
  }), { headers: { 'content-type': 'application/json; charset=utf-8' } }) });
  await h.run();
  assert.deepEqual(h.messages, [{ role: 'assistant', content: '旧网关回复', reasoning: '' }]);
  assert.deepEqual(h.notices, ['未确认联网搜索，当前回答可能未使用网络资料']);
  assert.equal(h.requests.length, 1);
  assert.equal(h.context.webSearchConfirmed, undefined);
  assert.equal(h.context.bubble.querySelector('.web-search-status'), null);
});

test('invalid or empty JSON completions never persist empty chat history or report search success', async () => {
  for (const payload of ['{invalid', '{}', '{"choices":[{"message":{"content":" "}}]}']) {
    const h = requestHarness({ response: new Response(payload, {
      headers: { 'content-type': 'application/json' },
    }) });
    await h.run();
    assert.equal(h.messages.length, 0, payload);
    assert.equal(h.requests.length, 1, payload);
    assert.ok(h.errors.length > 0, payload);
    assert.equal(h.context.webSearchConfirmed, undefined, payload);
    assert.equal(h.context.bubble.querySelector('.web-search-status'), null, payload);
  }
});

test('cancelled and hidden conversations never leak search status or answer into visible conversation', async () => {
  const cancelled = requestHarness({ cancel: true, response: streamResponse([answer]) });
  await cancelled.run();
  assert.equal(cancelled.messages.length, 0);
  assert.equal(cancelled.context.bubble.querySelector('.web-search-status'), null);
  const hidden = requestHarness({ visible: false, response: streamResponse([searchStatus('search_failed'), answer, '[DONE]']) });
  await hidden.run();
  assert.deepEqual(hidden.notices, []);
  assert.equal(hidden.context.bubble.textContent, '');
  assert.equal(hidden.messages[0].content, '正常回复');
});

test('six-language catalog translates all search UI labels and cache version is updated', () => {
  const dom = new JSDOM('<html></html>', { runScripts: 'outside-only', url: 'https://sunland.dev' });
  dom.window.eval(read('../p/js/site-i18n-extra.js'));
  dom.window.eval(read('../p/js/site-i18n.js'));
  const labels = ['联网搜索', '正在搜索网络…', '正在整理搜索结果…', '联网搜索失败，已使用普通模式回答', '未确认联网搜索，当前回答可能未使用网络资料', '当前模式暂不支持联网搜索'];
  for (const language of ['en', 'ja', 'zh-Hant', 'ko', 'es']) {
    dom.window.SiteI18n.setLanguage(language, { persist: false });
    for (const label of labels) assert.notEqual(dom.window.SiteI18n.translate(label), label, `${language}: ${label}`);
  }
  dom.window.SiteI18n.setLanguage('zh', { persist: false });
  for (const label of labels) assert.equal(dom.window.SiteI18n.translate(label), label);
  assert.match(html, /site-i18n\.js\?v=[a-f0-9]{16}"/);
  assert.match(html, /id="webSearchBtn"[^>]*aria-pressed="false"/);
  dom.window.close();
});


test('slow requests clear search progress in both normal and deep thinking modes', async () => {
  for (const deep of [false, true]) {
    let resolveResponse;
    const response = new Promise(resolve => { resolveResponse = resolve; });
    const h = requestHarness({ deep, response });
    const pending = h.run();
    assert.ok(h.context.bubble.querySelector('.web-search-status'));
    const dots = h.dom.window.document.createElement('span');
    dots.className = 'thinking';
    h.context.bubble.append(dots);
    h.timers.find(timer => timer.delay === 15000).callback();
    assert.equal(h.context.bubble.querySelector('.web-search-status'), null);
    assert.equal(h.context.webSearchStatus, 'answering');
    assert.equal(h.context.bubble.textContent, '');
    assert.equal(h.context.bubble.querySelector('.thinking'), dots);
    resolveResponse(streamResponse([answer, '[DONE]']));
    await pending;
    assert.equal(h.messages[0].content, '正常回复');
  }
});

const makeServerTurn = () => ({ requestId: 'request-turn-7', draft: { text: 'latest question' }, wire: {
  id: '7', message_id: 'user-request-turn-7', parent_id: 'a1', user_text: 'latest question',
} });

test('authoritative request sends only new model input, pins the owner, and never writes SSE history', async () => {
  const turn = makeServerTurn();
  const response = streamResponse([answer, '[DONE]']);
  response.headers.set('x-conversation-turn', turn.requestId);
  const h = requestHarness({ response, turn });
  await h.run();
  assert.equal(h.requests.length, 1);
  assert.equal(h.requests[0][0].request_id, turn.requestId);
  assert.deepEqual(h.requests[0][0].conversation, turn.wire);
  assert.deepEqual(h.requests[0][0].messages, [
    { role: 'system', content: 'bootstrap' }, { role: 'user', content: 'latest question' },
  ]);
  assert.deepEqual(h.requests[0][4], { userId: 'user-a', token: 'verified-app-token', background: true });
  assert.deepEqual(h.messages, []);
  assert.deepEqual(h.drafts, [null]);
  assert.equal(turn.accepted, true);
  assert.equal(h.historyReads(), 0);
});

test('memory SSE without an acknowledgement continues when cloud history confirms the exact user message', async () => {
  const turn = makeServerTurn();
  const event = { type: 'memory_updated', status: 'updated' };
  const h = requestHarness({ turn, response: streamResponse([event, answer, '[DONE]'], true),
    cloudTurn: { authority: true, history: [{ id: turn.wire.message_id, role: 'user' }] } });
  await h.run();
  assert.equal(h.historyReads(), 1);
  assert.equal(turn.accepted, true);
  assert.deepEqual(h.drafts, [null]);
  assert.equal(h.context.memoryStatus, 'updated');
  assert.deepEqual(h.completedReplies, ['正常回复']);
  assert.deepEqual(h.errors, []);
  assert.equal(h.requests.length, 1);
});

test('a lost chat response clears the draft only when cloud history confirms that turn', async () => {
  for (const persisted of [true, false]) {
    const turn = makeServerTurn();
    const h = requestHarness({ turn, response: null, cloudTurn: { authority: true,
      history: [{ id: persisted ? turn.wire.message_id : 'different-user-message', role: 'user' }] } });
    await h.run();
    assert.equal(h.historyReads(), 1);
    assert.equal(Boolean(turn.accepted), persisted);
    assert.deepEqual(h.drafts, persisted ? [null] : []);
    assert.equal(h.requests.length, 1);
  }
});

test('changing accounts during receipt confirmation leaves the old draft and stream untouched', async () => {
  const turn = makeServerTurn();
  const { promise, resolve } = Promise.withResolvers();
  const h = requestHarness({ turn, cloudTurn: promise, response: streamResponse([answer, '[DONE]']) });
  const request = h.run();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.historyReads(), 1);
  h.switchAccount();
  resolve({ authority: true, history: [{ id: turn.wire.message_id, role: 'user' }] });
  await request;
  assert.equal(turn.accepted, undefined);
  assert.deepEqual(h.drafts, []);
  assert.deepEqual(h.completedReplies, []);
  assert.deepEqual(h.errors, []);
});

test('authoritative stale, busy, and duplicate responses never auto-retry or discard the draft', async () => {
  for (const [error, notice] of Object.entries({
    CONVERSATION_BUSY: '此对话正在生成回复，稍后可查看同步结果。',
    HISTORY_STALE: '对话已在其他位置更新，正在同步最新记录。',
    TURN_DUPLICATE: '这次请求已提交，正在同步结果。',
  })) {
    const turn = makeServerTurn();
    const h = requestHarness({ turn, response: Response.json({ error }, { status: 409 }), mobile: true });
    await h.run();
    assert.equal(h.requests.length, 1);
    assert.deepEqual(h.messages, []);
    assert.deepEqual(h.drafts, []);
    assert.deepEqual(h.errors, [notice]);
    assert.equal(turn.accepted, undefined);
  }
});

test('regeneration without a receipt requires its generation id or assistant id, never the original user message', async () => {
  const original = [{ id: 'user-original', role: 'user' }, { id: 'assistant-original', role: 'assistant' }];
  for (const evidence of ['generation', 'branch', 'unrelated', 'lost-response']) {
    const turn = { requestId: 'regen-7', wire: { id: '7', mode: 'regenerate', parent_id: original[0].id, replace_id: original[1].id } };
    const cloudTurn = { authority: true, history: original,
      generation: { id: evidence === 'generation' ? turn.requestId : 'another-operation' },
      ...(evidence === 'branch' ? { history_branches: [[original[0], { id: 'assistant-regen-7', role: 'assistant' }]] } : {}),
    };
    const response = evidence === 'lost-response' ? null : streamResponse([answer, '[DONE]']);
    const h = requestHarness({ turn, response, cloudTurn, mobile: true });
    await h.run();
    const accepted = evidence === 'generation' || evidence === 'branch';
    assert.equal(h.historyReads(), 1);
    assert.equal(Boolean(turn.accepted), accepted);
    assert.deepEqual(h.completedReplies, accepted ? ['正常回复'] : []);
    assert.deepEqual(h.errors, accepted ? [] : ['暂时无法确认重新生成结果，已保留原回答并同步记录。']);
    assert.deepEqual(h.drafts, []);
    assert.equal(h.requests.length, 1);
  }
});

test('a truncated accepted SSE reply remains server-owned and is never uploaded or replayed', async () => {
  const turn = makeServerTurn();
  const response = streamResponse([answer]);
  response.headers.set('x-conversation-turn', turn.requestId);
  const h = requestHarness({ response, turn, mobile: true });
  await h.run();
  assert.equal(h.requests.length, 1);
  assert.deepEqual(h.messages, []);
  assert.deepEqual(h.drafts, [null]);
  assert.equal(turn.accepted, true);
  assert.equal(h.errors.length, 1);
});

test('text length error tells the user to split the message', async () => {
  const response = Response.json({error:'INPUT_TOO_LONG',message:'untrusted'}, {status:413});
  assert.deepEqual(await classifyAiResponseError(response), {
    message:'这条消息太长了，请分成几段发送。',showLimitModal:false,
  });
});
