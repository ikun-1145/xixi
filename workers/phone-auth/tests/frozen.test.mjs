import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createPhoneAuthWorker } from '../routes.js';

test('the identity gate closes every phone route and relay keeps management disabled', async () => {
  const worker = createPhoneAuthWorker({ fetch: () => new Response('unrelated') }, {
    json: (body, status) => Response.json(body, { status }),
  });
  const env = { PHONE_IDENTITY_ENABLED: 'false', PHONE_SMS_ENABLED: 'true', PHONE_ACCOUNT_MANAGEMENT_ENABLED: 'true' };
  for (const route of ['send-code', 'verify-code', 'unified/verify', 'unified/email/send',
    'unified/register', 'unified/register-phone', 'status', 'reauth/email/send',
    'reauth/email', 'reauth/phone', 'bind', 'change', 'unbind', 'delete-authorize', 'bind-email/send', 'bind-email']) {
    const response = await worker.fetch(new Request(`https://example.test/v1/phone/${route}`, { method: 'POST' }), env);
    assert.equal(response.status, 503, route);
    assert.equal((await response.json()).code, 'IDENTITY_DISABLED', route);
  }
  const relay = { ...env, PHONE_IDENTITY_ENABLED: 'true', PHONE_SMS_PROVIDER: 'relay' };
  for (const route of ['reauth/email/send', 'reauth/email', 'reauth/phone', 'bind', 'change', 'unbind',
    'bind-email/send', 'bind-email']) {
    const response = await worker.fetch(new Request(`https://example.test/v1/phone/${route}`, { method: 'POST' }), relay);
    assert.equal(response.status, 503, route);
    assert.equal((await response.json()).code, 'IDENTITY_DISABLED', route);
  }
  const invalid = await worker.fetch(new Request('https://example.test/v1/phone/send-code', { method: 'POST' }), relay);
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).code, 'INVALID_REQUEST');
  assert.equal(await (await worker.fetch(new Request('https://example.test/v1/email/login'), env)).text(), 'unrelated');
});
