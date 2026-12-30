import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { IdentityAuthority } from '../ai/verified-identity.js';

const source = name => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const sid = '99999999-9999-4999-8999-999999999999';
const otherSid = '88888888-8888-4888-8888-888888888888';
const device = { id: '77777777-7777-4777-8777-777777777777', platform: 'native-v1', registered_at: '2026-12-12T01:00:00Z' };
const grant = 'd'.repeat(64);
const issued = (id = 'account-a', session = sid, exp = Math.floor(Date.now() / 1000) + 900) => ({
  session_id: session, user: { id, email: null },
  token: `e30.${Buffer.from(JSON.stringify({ id, sid: session, exp })).toString('base64url')}.sig`,
});
const wait = async (predicate) => {
  for (let tries = 0; tries < 100; tries++) {
    if (predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  assert.fail('Timed out waiting for UI');
};

function browser(t, html = '') {
  const dom = new JSDOM(html, { url: 'https://sunland.dev/login.html', runScripts: 'outside-only' });
  const w = dom.window;
  t.after(() => w.close());
  let lock = Promise.resolve();
  Object.defineProperty(w.navigator, 'locks', { value: { request(name, { signal }, callback) {
    assert.equal(name, 'sunland.web-session.v1');
    const turn = lock.then(() => { if (signal?.aborted) throw signal.reason; return callback(); });
    lock = turn.catch(() => {});
    return turn;
  } } });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.AbortSignal = AbortSignal;
  w.confirm = () => true;
  w.alert = message => assert.fail(message);
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new w.Event('close'));
  };
  w.eval(source('p/js/web-session.js'));
  return w;
}

function assertCookieRequest(init) {
  assert.equal(init.credentials, 'include');
  assert.equal(init.headers['X-Sunland-Session'], 'web-v1');
  assert.equal(init.headers.Authorization, undefined);
}

for (const mode of ['email', 'phone']) {
  test(`${mode}: device conflict keeps JWT and grant out of storage until an explicitly completed login`, async t => {
    const w = browser(t, source('login.html'));
    w.localStorage.setItem('lang','ja');
    const doc = w.document;
    const calls = [];
    let installation, completeCalls = 0;
    const result = issued();
    w.SunlandLoginBanStatus = { check: async ({ appToken, userId }) => {
      assert.equal(appToken, result.token);
      assert.equal(userId, result.user.id);
      return { isBanned: false };
    } };
    w.fetch = async (url, init) => {
      const path = new URL(url).pathname;
      if (path.endsWith('/capabilities')) return Response.json({ refresh_sessions: true, device_management: true });
      const body = JSON.parse(init.body);
      calls.push({ path, body });
      if (path === '/v1/phone/send-code') {
        assert.equal(init.credentials, 'omit');
        return Response.json({ success: true, challenge_id: body.challenge_id, expires_in: 300, retry_after: 60 });
      }
      assertCookieRequest(init);
      if (path.endsWith('/verify-code') || body.action === 'complete') assert.equal(init.headers['Accept-Language'],'ja');
      if (path.endsWith('/verify-code')) {
        installation = init.headers['X-Sunland-Device'];
        assert.match(installation, /^[0-9a-f-]{36}$/);
        return Response.json({ error: 'DEVICE_LIMIT', devices: [device], device_grant: grant }, { status: 409 });
      }
      assert.equal(path, '/v1/session/devices');
      assert.equal(init.headers['X-Sunland-Device'], installation);
      assert.equal(body.device_grant, grant);
      if (body.action === 'remove') {
        assert.equal(body.device_id, device.id);
        return Response.json({ devices: [] });
      }
      assert.equal(body.action, 'complete');
      if (++completeCalls === 1) return Response.json({ error: 'DEVICE_FREQUENCY' }, { status: 429 });
      return Response.json(result);
    };
    doc.querySelector('[name="sunland-unified-auth-enabled"]').content = 'false';
    w.eval(source('p/js/web-devices.js'));
    w.eval(source('p/js/phone-auth.js'));
    const phone = w.SunlandPhoneAuth;
    w.SunlandPhoneAuth = { ...phone, createClient: () => phone.createClient({ captcha: async () => 'test-captcha' }) };
    for (const script of doc.querySelectorAll('script:not([src])')) w.eval(script.textContent);
    const element = id => doc.getElementById(id);
    const button = name => [...doc.querySelectorAll('.web-devices-dialog button')].find(button => button.textContent === name);
    if (mode === 'phone') {
      element('phoneLoginTab').click();
      element('phoneInput').value = '13800000000';
      element('sendPhoneCodeBtn').click();
      await wait(() => element('loginMsg').textContent.includes('短信'));
      element('phoneCodeInput').value = '123456';
    } else {
      element('emailInput').value = 'test@example.com';
      element('codeInput').value = '123456';
    }
    element('agreeCheck').checked = true;
    element('agreeCheck').dispatchEvent(new w.Event('change'));
    element('loginBtn').click();
    await wait(() => doc.querySelector('.web-devices-dialog[open]') && button('移除'));
    assert.equal(w.localStorage.getItem('token'), null);
    assert.equal(JSON.stringify({ ...w.localStorage, ...w.sessionStorage }).includes(grant), false);
    button('移除').click();
    await wait(() => button('继续登录'));
    button('继续登录').click();
    await wait(() => doc.querySelector('.web-devices-dialog [role=status]').textContent.includes('过于频繁'));
    assert.equal(w.localStorage.getItem('token'), null);
    button('继续登录').click();
    await wait(() => w.localStorage.getItem('token') === result.token && !doc.querySelector('.web-devices-dialog'));
    assert.equal(JSON.parse(w.localStorage.getItem('user')).id, result.user.id);
    assert.equal(w.sessionStorage.getItem('sunland.phone.pending.v1'), null);
    assert.equal(calls.filter(call => call.path.endsWith('/verify-code')).length, 1);
    assert.deepEqual(calls.filter(call => call.path === '/v1/session/devices').map(call => call.body.action), ['remove', 'complete', 'complete']);
  });
}

test('renewal retries with the same attempt, never Bearer, and refuses a late response after account switch', async t => {
  const w = browser(t);
  const old = issued('account-a', sid, 1);
  const fresh = issued();
  const switched = issued('account-b', otherSid);
  w.localStorage.setItem('token', old.token);
  let attempt;
  const sessions = w.SunlandWebSession;
  const fetchImpl = async (url, init) => {
    assertCookieRequest(init);
    const body = JSON.parse(init.body);
    if (new URL(url).pathname === '/v1/session/prepare') {
      assert.deepEqual(body, { session_id: sid });
      return Response.json({ attempt: 'a'.repeat(64) });
    }
    assert.equal(new URL(url).pathname, '/v1/session/refresh');
    assert.deepEqual(Object.keys(body).sort(), ['attempt', 'prepared', 'session_id']);
    assert.equal(body.prepared, true);
    assert.equal(body.session_id, sid);
    assert.match(body.attempt, /^[0-9a-f]{64}$/);
    if (!attempt) { attempt = body.attempt; throw new Error('lost response'); }
    assert.equal(body.attempt, attempt);
    return Response.json(fresh);
  };
  await assert.rejects(sessions.renew(old.token, { fetchImpl }), /lost response/);
  assert.equal((await sessions.renew(old.token, { fetchImpl })).data.token, fresh.token);
  const pending = sessions.renew(old.token, { fetchImpl: async (...args) => {
    const response = await fetchImpl(...args);
    w.localStorage.setItem('token', switched.token);
    return response;
  } });
  await assert.rejects(pending, /session-changed/);
  assert.equal(w.localStorage.getItem('token'), switched.token);
  assert.equal(JSON.stringify({ ...w.localStorage }).includes(old.token), false);
});

test('managed identity verifies a retained token without rotating, and renews with Cookie on demand', async t => {
  const w = browser(t);
  const old = issued('account-a', sid, Math.floor(Date.now() / 1000) + 120);
  const fresh = issued();
  w.localStorage.setItem('token', old.token);
  globalThis.SunlandWebSession = w.SunlandWebSession;
  t.after(() => { delete globalThis.SunlandWebSession; });
  const called = [];
  const authority = new IdentityAuthority({ renewWebSession: true, fetchImpl: async (url, init) => {
    called.push(new URL(url).pathname);
    if (called.at(-1) === '/v1/session/prepare') return Response.json({ attempt: 'a'.repeat(64) });
    if (called.at(-1) === '/refresh') {
      assert.equal(init.headers.Authorization, `Bearer ${old.token}`);
      return Response.json(old);
    }
    assertCookieRequest(init);
    return Response.json(fresh);
  } });
  assert.equal((await authority.resolve({ token: old.token, retainToken: true })).identity.token, old.token);
  assert.equal((await authority.resolve({ token: old.token, force: true })).identity.token, fresh.token);
  assert.deepEqual(called, ['/refresh', '/v1/session/prepare', '/v1/session/refresh']);
});

test('managed Cookie renewal preserves the distinction between ban and revocation', async t => {
  const w = browser(t);
  const old = issued('account-a', sid, 1);
  w.localStorage.setItem('token', old.token);
  globalThis.SunlandWebSession = w.SunlandWebSession;
  t.after(() => { delete globalThis.SunlandWebSession; });
  for (const [status, error, reason] of [
    [403, 'ACCOUNT_BANNED', 'account-banned'],
    [401, 'SESSION_INVALID', 'invalid-token'],
  ]) {
    const fetchImpl = async (url, init) => {
      if (new URL(url).pathname === '/v1/session/prepare') return Response.json({ attempt: 'a'.repeat(64) });
      assert.equal(new URL(url).pathname, '/v1/session/refresh');
      assertCookieRequest(init);
      return Response.json({ error }, { status });
    };
    const authority = new IdentityAuthority({ renewWebSession: true, fetchImpl });
    assert.deepEqual(await authority.resolve({ token: old.token }), { ok: false, reason, status });

    w.fetch = fetchImpl;
    w.eval(source('ai/database-token-client.js'));
    await assert.rejects(w.SunlandDatabaseToken.get(), failure =>
      failure.message === 'database-token-unavailable' && failure.code === (status === 403 ? error : undefined));
  }
});

test('logout serializes with login and never clears another session owner', async t => {
  const w = browser(t);
  const sessions = w.SunlandWebSession;
  const old = issued();
  const other = issued('account-a', otherSid); // Even the same user can have a different session.
  w.localStorage.setItem('token', old.token);
  let called = 0;
  w.fetch = async (url, init) => {
    called++;
    assert.equal(new URL(url).pathname, '/v1/session/logout');
    assertCookieRequest(init);
    assert.deepEqual(JSON.parse(init.body), { session_id: otherSid });
    return Response.json({ ok: true });
  };
  const signIn = sessions.serialize(() => w.localStorage.setItem('token', other.token));
  assert.equal((await sessions.logout(old.token)).cleared, false);
  await signIn;
  assert.equal(w.localStorage.getItem('token'), other.token);
  assert.equal(called, 0);
  assert.equal((await sessions.logout(other.token)).revoked, true);
  assert.equal(w.localStorage.getItem('token'), null);
  assert.equal(called, 1);
});

test('abandoned device continuation revokes its newly issued Cookie session', async t => {
  const w = browser(t);
  const session = w.SunlandWebSession;
  const result = issued();
  let current = true;
  const calls = [];
  w.fetch = async (url, init) => {
    assertCookieRequest(init);
    const path = new URL(url).pathname;
    calls.push(path);
    if (path.endsWith('/devices')) {
      current = false;
      return Response.json(result);
    }
    assert.deepEqual(JSON.parse(init.body), { session_id: result.session_id });
    return Response.json({ ok: true });
  };
  await assert.rejects(session.devices('complete', {
    grant, isCurrent: () => current, onComplete: () => assert.fail('stale login completed'),
  }), /session-changed/);
  assert.deepEqual(calls, ['/v1/session/devices', '/v1/session/logout']);
  assert.equal(w.localStorage.getItem('token'), null);
});

test('device-limit continuation allows a single removal and reports a slot taken by another login', async t => {
  const w = browser(t);
  w.eval(source('p/js/web-devices.js'));
  const remaining = { ...device, id: '66666666-6666-4666-8666-666666666666' };
  const calls = [];
  w.fetch = async (_url, init) => {
    assertCookieRequest(init);
    const body = JSON.parse(init.body);
    calls.push(body.action);
    if (body.action === 'remove') return Response.json({ devices: [remaining] });
    return Response.json({ error: 'DEVICE_LIMIT', devices: [remaining], device_grant: grant }, { status: 409 });
  };
  w.SunlandWebDevices.open({ conflict: { grant, devices: [device, remaining] }, isCurrent: () => true });
  const doc = w.document;
  const button = label => [...doc.querySelectorAll('.web-devices-dialog button')].find(item => item.textContent === label);
  button('移除').click();
  await wait(() => button('继续登录') && !button('继续登录').disabled);
  assert.equal(button('移除'), undefined);
  button('继续登录').click();
  await wait(() => doc.querySelector('[role=status]').textContent.includes('名额再次用满'));
  assert.equal(button('移除'), undefined);
  assert.equal(button('继续登录').disabled, false);
  assert.deepEqual(calls, ['remove', 'complete']);
});

test('legacy capability response leaves login transport and storage unchanged', async t => {
  const w = browser(t);
  const options = await w.SunlandWebSession.loginOptions(async (_url, init) => {
    assert.equal(init.credentials, 'omit');
    return Response.json({ refresh_sessions: false });
  });
  assert.deepEqual(Object.keys(options), []);
  assert.equal(w.localStorage.length, 0);
});

test('authenticated settings lists and removes the current device with bearer and no grant', async t => {
  const w = browser(t);
  w.eval(source('p/js/web-devices.js'));
  const result = issued();
  w.localStorage.setItem('token', result.token);
  const seen = [];
  w.fetch = async (url, init) => {
    assert.equal(new URL(url).pathname, '/v1/session/devices');
    assert.equal(init.headers.Authorization, `Bearer ${result.token}`);
    assert.equal(init.credentials, 'omit');
    const input = JSON.parse(init.body);
    seen.push(input);
    return Response.json({ devices: input.action === 'list' ? [{ ...device, current: true }] : [] });
  };
  let removed = false;
  w.SunlandWebDevices.open({ value: result.token, isCurrent: () => true, onCurrentRemoved: () => { removed = true; } });
  await wait(() => w.document.querySelector('.web-devices-dialog li button'));
  assert.match(w.document.querySelector('li span').textContent, /当前设备/);
  w.document.querySelector('li button').click();
  await wait(() => !w.document.querySelector('.web-devices-dialog'));
  assert.equal(removed, true);
  assert.deepEqual(seen, [{ action: 'list' }, { action: 'remove', device_id: device.id }]);
});

test('device list offers a retry and removing a remote device keeps this login', async t => {
  const w = browser(t);
  w.eval(source('p/js/web-devices.js'));
  const { token } = issued();
  w.localStorage.setItem('token', token);
  const calls = [];
  w.fetch = async (_url, init) => {
    assert.equal(init.headers.Authorization, `Bearer ${token}`);
    assert.equal(init.credentials, 'omit');
    calls.push(JSON.parse(init.body));
    if (calls.length === 1) return Response.json({ error: 'SESSION_UNAVAILABLE' }, { status: 503 });
    return Response.json({ devices: calls.length === 2 ? [device] : [] });
  };
  w.SunlandWebDevices.open({
    value: token,
    isCurrent: () => w.localStorage.getItem('token') === token,
    onCurrentRemoved: () => assert.fail('remote removal signed out this device'),
  });
  const doc = w.document;
  const status = doc.querySelector('[role=status]');
  await wait(() => status.textContent.includes('暂时无法管理设备'));
  [...doc.querySelectorAll('button')].find(button => button.textContent === '刷新').click();
  await wait(() => doc.querySelector('li button'));
  doc.querySelector('li button').click();
  await wait(() => status.textContent.includes('没有其他登录设备'));
  assert.ok(doc.querySelector('dialog[open]'));
  assert.equal(w.localStorage.getItem('token'), token);
  assert.deepEqual(calls, [{ action: 'list' }, { action: 'list' }, { action: 'remove', device_id: device.id }]);
});

test('prepared Cookie recovery needs an authenticated second rotation and stops after one retry', async t => {
  for (const failAgain of [false, true]) {
    const w = browser(t);
    const old = issued('account-a', sid, 1);
    w.localStorage.setItem('token', old.token);
    let prepared = 0, rotated = 0;
    const fetchImpl = async (url, init) => {
      assertCookieRequest(init);
      const body = JSON.parse(init.body);
      if (url.endsWith('/prepare')) return Response.json({ attempt: String(++prepared).repeat(64) });
      assert.equal(body.attempt, String(++rotated).repeat(64));
      assert.equal(body.prepared, true);
      if (rotated === 1 || failAgain) return Response.json({ error: 'SESSION_ADVANCE' }, { status: 409 });
      return Response.json(issued());
    };
    const result = w.SunlandWebSession.renew(old.token, { fetchImpl });
    if (failAgain) await assert.rejects(result, /session-unavailable/);
    else assert.equal((await result).data.session_id, sid);
    assert.equal(rotated, 2);
    assert.equal(prepared, 2);
    assert.equal(w.localStorage.getItem('token'), old.token);
  }
});

test('missing reservation reuses the same legacy attempt and never turns stale or unknown refusals into logout', async t => {
  const w = browser(t);
  const old = issued('account-a', sid, 1);
  const attempt = 'a'.repeat(64);
  w.localStorage.setItem('token', old.token);
  let preparations = 0, retries = 0;
  for (const error of ['SESSION_STALE', 'UNKNOWN']) {
    await assert.rejects(w.SunlandWebSession.renew(old.token, { fetchImpl: async (url, init) => {
      if (url.endsWith('/prepare')) { preparations++; return Response.json({ attempt }); }
      const body = JSON.parse(init.body);
      assert.equal(body.attempt, attempt);
      if (body.prepared) return Response.json({ error: 'SESSION_PREPARE_REQUIRED' }, { status: 409 });
      retries++;
      return Response.json({ error }, { status: 401 });
    } }), /session-unavailable/);
    assert.equal(w.localStorage.getItem('token'), old.token);
  }
  assert.equal(preparations, 1);
  assert.equal(retries, 2);
  const key = 'sunland.web-renewal.v1';
  const legacy = JSON.parse(w.localStorage.getItem(key));
  delete legacy.prepared;
  w.localStorage.setItem(key, JSON.stringify(legacy));
  const { data } = await w.SunlandWebSession.renew(old.token, { fetchImpl: async (url, init) => {
    assert.equal(new URL(url).pathname, '/v1/session/refresh');
    assert.deepEqual(JSON.parse(init.body), { session_id: sid, attempt });
    return Response.json(issued());
  } });
  assert.equal(data.session_id, sid);
});
