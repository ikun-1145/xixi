import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

function harness(t, page = 'consent.html') {
  const load = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const {window:w} = new JSDOM(load(page), {url:'https://sunland.dev/' + page, runScripts:'outside-only', pretendToBeVisual:true});
  t.after(() => w.close());
  w.matchMedia = () => ({matches:false});
  w.AbortSignal = AbortSignal;
  w.localStorage.token = 'mock-session';
  const calls = [];
  const state = {privacy:true,transfer:true,privacyVersion:'1',transferVersion:'1'};
  w.fetch = async (url,init) => {
    assert.equal(url,'https://api.sunland.dev/v1/consent');
    calls.push(init);
    return Response.json(state);
  };
  const run = name => w.eval(load('p/js/' + name + '.js'));
  run('transfer-consent');
  return {w, state, run, calls, el:id=>w.document.getElementById(id)};
}
const flush=()=>new Promise(resolve=>setTimeout(resolve,0));

test('unknown browser waits for the user and never submits an unchecked declaration', async t => {
  const {w, run, calls, el} = harness(t);
  run('consent-center');
  await flush();
  assert.equal(calls.length,0);
  el('grantConsent').click();
  el('transferGrant').click();
  el('grantConsent').click();
  await flush();
  assert.equal(calls.length,0);
  assert.equal(w.localStorage.token,'mock-session');
});

for (const item of ['privacy','transfer']) test('changing only '+item+' version never submits a grant for the unaffected agreement', async t => {
  const {w, state, run, calls, el} = harness(t);
  state[item+'Version']='2';
  w.TransferConsent.remember(true);
  run('consent-center');
  await flush();
  assert.equal(calls[0].method,'GET');
  assert.equal(w.TransferConsent.previous(),false);
  assert.equal(el('privacyGrant').hidden,item!=='privacy');
  assert.equal(el('transferGrant').hidden,item!=='transfer');
  assert.equal(el(item+'Grant').checked,false);
  el(item+'Grant').click();
  el('grantConsent').click();
  await flush();
  assert.equal(calls[1].headers['X-Sunland-Consent'],item==='privacy'?'web:1:0:login':'web:0:1:login');
  assert.equal(w.TransferConsent.previous(),false);
});

test('another device withdrawing is detected on foreground without erasing the local account', async t => {
  const {w, state, run, calls} = harness(t, 'ai_settings.html');
  w.TransferConsent.remember(true);
  w.sessionStorage.setItem('sunland.restore.once', Date.now());
  let stopped = false;
  w.stop = () => {stopped = true;};
  run('consent-guard');
  state.transfer = false;
  w.document.dispatchEvent(new w.Event('visibilitychange'));
  await flush();
  assert.equal(calls.length,1);
  assert.equal(calls[0].method,'GET');
  assert.equal(w.TransferConsent.previous(),false);
  assert.equal(stopped,true);
  assert.equal(w.localStorage.token,'mock-session');
});
