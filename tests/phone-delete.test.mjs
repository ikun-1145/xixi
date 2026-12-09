import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {normalizeUserId} from '../ai/user-identity.js';
import {vaultPrefix} from '../ai/history-vault.js';

const source=(await readFile(new URL('../ai/account-delete.js',import.meta.url),'utf8')).replace(/^import .*\n/gm,'').replaceAll('export ','');
const phoneSource=await readFile(new URL('../p/js/phone-auth.js',import.meta.url),'utf8');
const jwt=claims=>`h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;
const flush=()=>new Promise(resolve=>setImmediate(resolve));

async function deletionFixture(t, { phoneOnly = false, installPhone = phoneOnly, fetchImpl } = {}) {
  const {window}=new JSDOM('<button id="openAccountDeleteBtn">delete</button><dialog id="accountDeleteDialog"><button id="accountDeleteCloseBtn">close</button><div id="accountDeleteBody"></div></dialog>', {url:'https://sunland.dev/ai_settings.html',runScripts:'outside-only'});
  t.after(()=>window.close());
  const storage=window.localStorage;
  const email = phoneOnly ? null : 'owner@example.test';
  storage.setItem('token',jwt({id:'user-a',email}));
  storage.setItem('lang','ja');
  Object.assign(window,{normalizeUserId,vaultPrefix,SunlandDatabaseToken:{get:async()=>jwt({id:'user-a',email})}});
  if (fetchImpl) window.fetch = fetchImpl;
  if (installPhone) window.eval(phoneSource);
  const click=async id=>{window.document.getElementById(id).click();await flush();};
  const input=(id,value)=>{const element=window.document.getElementById(id);element.value=value;element.dispatchEvent(new window.Event('input'));};
  if (installPhone) {
    window.initGeetest4 = (_options, cb) => {
      let success;
      cb({ onSuccess(fn) { success = fn; }, onReady(fn) { fn(); }, onError() {}, showCaptcha() { success(); },
        getValidate() { return { lot_number: 'synthetic' }; } });
    };
    window.document.head.insertAdjacentHTML('beforeend', '<meta name="sunland-turnstile-sitekey" content="mock">');
  }
  window.eval(source.replace('await import("./verified-identity.js")','await Promise.reject()'));
  window.initAccountDelete();await flush();
  await click('openAccountDeleteBtn');await click('accountDeleteContinueBtn');
  return {window,storage,click,input};
}

test('email deletion preserves its authorization and execute contracts, and requires explicit confirmation',async t=>{
  const {window,storage,click,input}=await deletionFixture(t);
  const calls=[];
  const token=storage.getItem('token');
  window.fetch=async(_url,init)=>{
    assert.equal(init.headers['x-sunland-token'],token);
    const body=JSON.parse(init.body);calls.push(body);
    return Response.json(body.action==='authorize'?{deletion_job_id:'job-a',deletion_token:'delete-a'}:{ok:true,user_id:'user-a'});
  };
  input('accountDeleteCodeInput','12345');await click('accountDeleteVerifyBtn');assert.equal(calls.length,0);
  input('accountDeleteCodeInput','123456');await click('accountDeleteVerifyBtn');
  assert.equal(window.document.getElementById('accountDeleteFinalBtn').disabled,true);
  input('accountDeleteConfirmInput','删除我的账号');await click('accountDeleteFinalBtn');
  assert.deepEqual(calls,[{action:'authorize',email:'owner@example.test',code:'123456'},
    {action:'execute',deletion_job_id:'job-a',deletion_token:'delete-a',confirmation:'删除我的账号'}]);
  assert.equal(storage.getItem('token'),null);assert.equal(storage.getItem('lang'),'ja');
});

test('a late execute response cannot clear or render success in a different account session',async t=>{
  const {window,storage,click,input}=await deletionFixture(t);
  let finish;
  window.fetch=async(_url,init)=>JSON.parse(init.body).action==='authorize'
    ? Response.json({deletion_job_id:'job-a',deletion_token:'delete-a'}) : new Promise(resolve=>{finish=resolve;});
  input('accountDeleteCodeInput','123456');await click('accountDeleteVerifyBtn');
  input('accountDeleteConfirmInput','删除我的账号');await click('accountDeleteFinalBtn');
  storage.setItem('token','session-b');storage.setItem('user','{"id":"user-b"}');
  finish(Response.json({ok:true,user_id:'user-a'}));await flush();
  assert.equal(storage.getItem('token'),'session-b');assert.equal(JSON.parse(storage.getItem('user')).id,'user-b');
  assert.equal(window.document.getElementById('accountDeleteResultMessage'),null);
});

test('account switch during asynchronous diagnostics cleanup preserves the new account session',async t=>{
  const {window,storage}=await deletionFixture(t);
  let finish;
  const cleanup=window.clearAccountLocalStorage('user-a',{clearDiagnostics:()=>new Promise(resolve=>{finish=resolve;}),expectedToken:storage.getItem('token')});
  storage.setItem('token','session-b');storage.setItem('user','{"id":"user-b"}');finish();
  await assert.rejects(cleanup,error=>error.code==='SESSION_CHANGED');
  assert.equal(storage.getItem('token'),'session-b');assert.equal(JSON.parse(storage.getItem('user')).id,'user-b');
});

function apiHarness(t,response){
  const {window}=new JSDOM('',{url:'https://sunland.dev',runScripts:'outside-only'});
  t.after(()=>window.close());window.AbortController=AbortController;window.eval(phoneSource);
  const calls=[];
  const client=window.SunlandPhoneAuth.createClient({getToken:()=>jwt({id:'user-a'}),fetchImpl:async(url,init)=>{calls.push({url,init,body:JSON.parse(init.body)});return Response.json(response);}});
  return {client,calls};
}
const validProof='A'.repeat(43),validAuthorization={ok:true,deletion_job_id:'76ded2a7-dc8d-4cc1-a338-c914c3292530',deletion_token:validProof,expires_in:600};
test('shared client preserves identity and deletion authorization request contracts',async t=>{
  const identity=apiHarness(t,{user_id:'user-a',email:null,identity_status:'active',is_banned:true});
  assert.equal((await identity.client.deletionIdentity()).is_banned,true);
  assert.equal(identity.calls[0].url,'https://api.sunland.dev/v1/account-delete/identity');assert.deepEqual(identity.calls[0].body,{});
  assert.equal(identity.calls[0].init.method,'POST');assert.equal(identity.calls[0].init.credentials,'omit');assert.match(identity.calls[0].init.headers.Authorization,/^Bearer /);
  const authorization=apiHarness(t,validAuthorization);await authorization.client.authorizeDelete(validProof);
  assert.equal(authorization.calls[0].url,'https://api.sunland.dev/v1/phone/delete-authorize');assert.equal(authorization.calls[0].body.reauth_token,validProof);
  assert.match(authorization.calls[0].body.operation_id,/^[a-f0-9-]{36}$/);assert.deepEqual(Object.keys(authorization.calls[0].body).sort(),['operation_id','reauth_token']);
});
test('shared client rejects cross-account, retiring and malformed identity responses',async t=>{
  for(const response of [{user_id:'other',email:null,identity_status:'active',is_banned:false},{user_id:'user-a',email:null,identity_status:'deleted',is_banned:false},{user_id:'user-a',email:{private:'secret'},identity_status:'active',is_banned:false}]){
    await assert.rejects(apiHarness(t,response).client.deletionIdentity(),error=>error.code==='UNAUTHORIZED');
  }
});
test('shared client rejects invalid delete proof locally and malformed grants remotely',async t=>{
  const invalid=apiHarness(t,validAuthorization);await assert.rejects(invalid.client.authorizeDelete('invalid'),error=>error.code==='INVALID_REQUEST');assert.equal(invalid.calls.length,0);
  for(const response of [{...validAuthorization,expires_in:0},{...validAuthorization,deletion_token:'bad'},{...validAuthorization,deletion_job_id:'user-a'}]){
    await assert.rejects(apiHarness(t,response).client.authorizeDelete(validProof),error=>error.code==='SERVICE_UNAVAILABLE');
  }
});

test('phone-only deletion verifies bound number and reuses the authorization operation after a lost response', async t => {
  const calls = [];
  const {window, storage, click, input} = await deletionFixture(t, {
    phoneOnly: true,
    fetchImpl: async (url, init) => {
      const path = new URL(url).pathname;
      const body = JSON.parse(init.body);
      calls.push({ path, body });
      switch (path) {
        case '/v1/phone/status':
          return Response.json({ bound: true, phone: '+86 *******1234', has_email: false });
        case '/v1/phone/send-code':
          assert.equal(body.purpose, 'delete-reauth');
          return Response.json({ success: true, challenge_id: body.challenge_id, retry_after: 600, expires_in: 300 });
        case '/v1/phone/reauth/phone':
          assert.equal(body.action, 'delete');
          return Response.json({ reauth_token: validProof, expires_in: 300 });
        case '/v1/phone/delete-authorize':
          if (calls.filter(call => call.path === path).length === 1) throw Error('simulated lost response');
          return Response.json(validAuthorization);
        default:
          assert.equal(body.action, 'execute');
          return Response.json({ ok: true, user_id: 'user-a' });
      }
    },
  });
  assert.equal(window.document.getElementById('accountDeleteCodeInput').getAttribute('autocomplete'), 'one-time-code');
  input('accountDeletePhoneInput', '13800001234');
  await click('accountDeleteSendBtn');
  input('accountDeleteCodeInput', '123456');
  await click('accountDeleteVerifyBtn');
  assert.equal(window.document.getElementById('accountDeleteFinalBtn'), null);
  await click('accountDeleteVerifyBtn');
  const authorizations = calls.filter(call => call.path === '/v1/phone/delete-authorize');
  assert.equal(authorizations.length, 2);
  assert.deepEqual(authorizations[0].body, authorizations[1].body);
  assert.equal(calls.filter(call => call.path === '/v1/phone/reauth/phone').length, 1);
  assert.ok(storage.getItem('token'));
  input('accountDeleteConfirmInput', '删除我的账号');
  await click('accountDeleteFinalBtn');
  assert.equal(storage.getItem('token'), null);
});

test('dual-factor deletion offers both choices using fresh server data and isolates SMS from login', async t => {
  const calls = [];
  const {window, storage, click, input} = await deletionFixture(t, {
    phoneOnly: true,
    fetchImpl: async (url, init) => {
      const path = new URL(url).pathname;
      const body = JSON.parse(init.body);
      calls.push({path,body});
      switch (path) {
        case '/v1/phone/status':
          return Response.json({bound:true,phone:'+86 *******1234',has_email:true,email:'newly-linked@example.test'});
        case '/v1/phone/send-code':
          assert.equal(body.purpose,'delete-reauth');
          return Response.json({success:true,challenge_id:body.challenge_id,retry_after:600,expires_in:300});
        case '/v1/phone/reauth/phone':
          assert.equal(body.action,'delete');
          assert.equal(body.challenge_id,calls.find(call=>call.path==='/v1/phone/send-code').body.challenge_id);
          return Response.json({code:'CODE_INVALID'},{status:400});
        default:
          return assert.fail('Failed verification must never create a deletion job');
      }
    },
  });
  const $=id=>window.document.getElementById(id);
  await click('accountDeleteChooseEmail');
  assert.equal($('accountDeleteEmailInput').value,'newly-linked@example.test');
  const change=[...window.document.querySelectorAll('.account-delete-btn')].find(button=>button.textContent==='更换验证方式');
  change.click();await flush();
  await click('accountDeleteChoosePhone');
  input('accountDeletePhoneInput','13800001234');
  await click('accountDeleteSendBtn');
  input('accountDeleteCodeInput','123456');
  await click('accountDeleteVerifyBtn');
  assert.ok($('accountDeleteOtpStatus').textContent);
  assert.equal($('accountDeleteFinalBtn'),null);
  assert.ok(storage.getItem('token'));
});
