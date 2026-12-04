import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createPhoneAuthWorker } from '../routes.js';

test('phone routes stay disabled even when existing flags are enabled', async () => {
  const worker = createPhoneAuthWorker({ fetch: () => new Response('unrelated') }, {
    json: (body, status) => Response.json(body, { status }),
  });
  const env = { PHONE_IDENTITY_ENABLED: 'true', PHONE_SMS_ENABLED: 'true' };
  for (const route of ['send-code', 'verify-code', 'unified/verify', 'unified/email/send',
    'unified/register', 'unified/register-phone', 'status', 'reauth/email/send',
    'reauth/email', 'reauth/phone', 'bind', 'change', 'unbind', 'delete-authorize']) {
    const response = await worker.fetch(new Request(`https://example.test/v1/phone/${route}`, { method: 'POST' }), env);
    assert.equal(response.status, 503, route);
    assert.equal((await response.json()).code, 'IDENTITY_DISABLED', route);
  }
  assert.equal(await (await worker.fetch(new Request('https://example.test/v1/email/login'), env)).text(), 'unrelated');
});
