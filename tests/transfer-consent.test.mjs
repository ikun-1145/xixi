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
  w.AbortController = AbortController;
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

function guarded(t, fetchImpl) {
  const ctx = harness(t, 'ai_settings.html');
  const {w,run} = ctx;
  if (fetchImpl) w.fetch = fetchImpl;
  w.TransferConsent.remember(true);
  w.sessionStorage.setItem('sunland.restore.once', Date.now());
  run('consent-guard');
  return ctx;
}

test('withdrawal stops pending fetch, clears DB token, blocks retries and keeps login', async t => {
  let clears = 0;
  const {w} = guarded(t, (_, init) => new Promise((resolve,reject) => {
    init.signal.addEventListener('abort', () => reject(init.signal.reason));
  }));
  w.SunlandDatabaseToken = {clear(){clears++;}};
  const pending = w.fetch('/fixture', {signal:new AbortController().signal});
  w.dispatchEvent(new w.StorageEvent('storage', {key:w.TransferConsent.key,newValue:null}));
  await assert.rejects(pending, {name:'AbortError'});
  await assert.rejects(w.fetch('/retry'), {name:'AbortError'});
  assert.equal(clears,1);
  assert.equal(w.document.documentElement.hidden,true);
  assert.equal(w.localStorage.token,'mock-session');
});

test('back-forward cache does not show previously authorized content', t => {
  const {w} = guarded(t);
  w.dispatchEvent(new w.PageTransitionEvent('pagehide',{persisted:true}));
  assert.equal(w.document.documentElement.hidden,true);
  w.dispatchEvent(new w.PageTransitionEvent('pageshow',{persisted:true}));
  assert.equal(w.TransferConsent.signal.aborted,true);
  assert.equal(w.sessionStorage.getItem('sunland.restore.target'),'/ai_settings.html');
});

test('gateway denial ends cloud access before the next timer check', async t => {
  const {w} = guarded(t, async () => Response.json({error:'CONSENT_REQUIRED'}, {status:428}));
  await w.fetch('https://api.sunland.dev/v1/database-token');
  assert.equal(w.TransferConsent.signal.aborted,true);
  assert.equal(w.TransferConsent.previous(),false);
});

test('upgrade-required 428 is not a withdrawal', async t => {
  const {w} = guarded(t, async () => Response.json({error:'UPGRADE_REQUIRED'},{status:428}));
  const response = await w.fetch('https://api.sunland.dev/v1/chat');
  assert.equal((await response.json()).error,'UPGRADE_REQUIRED');
  assert.equal(w.TransferConsent.signal.aborted,false);
});

test('a stale consent form cannot grant on a different account', async t => {
  const {w,run,el,calls} = harness(t);
  run('consent-center');
  el('privacyGrant').click();
  el('transferGrant').click();
  w.localStorage.token = 'different-account';
  el('grantConsent').click();
  await flush();
  assert.equal(calls.length,0);
  assert.equal(el('transferGrant').checked,false);
});

test('withdrawal also interrupts an existing caller signal without AbortSignal.any', async t => {
  const {w} = guarded(t, (_, init) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => reject(init.signal.reason));
  }));
  w.AbortSignal = {};
  const caller = new AbortController();
  const pending = w.fetch('/fixture', {signal:caller.signal});
  w.TransferConsent.stop();
  await assert.rejects(pending, {name:'AbortError'});
  assert.equal(caller.signal.aborted,false);
});
