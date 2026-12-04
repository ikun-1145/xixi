import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { getVerifiedToken, getVerifiedUserId, IdentityAuthority } from '../ai/verified-identity.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('memory rereads after renewal, keeps same-account drafts and ignores late prior-account responses', async t => {
  const {window} = new JSDOM(read('ai_settings.html'), {url:'https://sunland.dev/ai_settings'});
  t.after(() => window.close());
  const {document, localStorage} = window;
  const accounts = {first:'owner-one', renewed:'owner-one', switched:'owner-two'};
  const memory = content => ({content, enabled:false, revision:1, usedBytes:content.length, maxBytes:2000});
  const response = value => ({ok:true, json:async () => value});
  let lateResponse;
  let holdNextRead = false;
  const fetch = async (url, {headers}) => {
    const owner = accounts[headers.Authorization.slice('Bearer '.length)];
    assert.ok(owner);
    if (url.endsWith('/refresh')) return response({user:{id:owner}});
    if (holdNextRead) {
      holdNextRead = false;
      return new Promise(resolve => { lateResponse = resolve; });
    }
    return response(memory(owner));
  };
  const context = vm.createContext({window, document, localStorage, location:window.location, fetch, AbortSignal, TextEncoder,
    getVerifiedToken, getVerifiedUserId,
    IdentityAuthority:class extends IdentityAuthority { constructor() { super({fetchImpl:fetch}); } },
    renderSafeMarkdown(element, value) { element.textContent = value; },
  });
  const request = () => vm.runInContext("request('read')", context);
  const switchToken = token => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    window.dispatchEvent(new window.StorageEvent('storage', {key:'token', storageArea:localStorage}));
  };
  const editor = document.querySelector('#memory-editor');
  const draft = document.querySelector('#memory-draft');
  const summary = document.querySelector('#memory-summary');
  localStorage.setItem('token', 'first');
  vm.runInContext(read('ai/memory-settings.js').replace(/^import .+$/gm, ''), context);
  await request();
  document.querySelector('[data-memory=edit]').click();
  draft.value = '未保存的 Markdown';
  draft.dispatchEvent(new window.Event('input'));
  assert.equal(document.querySelector('#memory-progress').value, Buffer.byteLength(draft.value));
  assert.equal(summary.hidden, true);
  document.querySelector('#memory').open = true;

  switchToken('renewed');
  assert.equal(summary.textContent, '');
  await setImmediate();
  assert.equal(editor.hidden, false);
  assert.equal(draft.value, '未保存的 Markdown');

  holdNextRead = true;
  const late = request();
  await setImmediate();
  assert.equal(typeof lateResponse, 'function');
  switchToken('switched');
  assert.equal(summary.textContent, '');
  assert.equal(editor.hidden, true);
  await setImmediate();
  assert.equal(summary.textContent, 'owner-two');
  assert.equal(summary.hidden, false);
  assert.equal(draft.value, '');
  lateResponse(response(memory('old reply')));
  await late;
  assert.equal(summary.textContent, 'owner-two');

  switchToken(null);
  assert.equal(summary.textContent, '');
  assert.equal(document.querySelector('#memory-enabled').disabled, true);
});
