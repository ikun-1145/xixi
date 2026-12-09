import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildStandalonePhoneWorker } from '../../../scripts/build-phone-auth-worker.mjs';

const workerRoot = process.env.SUNLAND_AUTH_WORKER_ROOT ||
  fileURLToPath(new URL('../../../../../sunland_ai_app/worker', import.meta.url));
const { Miniflare, convertV4MiniflareOptions } = createRequire(resolve(workerRoot, 'package.json'))('miniflare');
const { code } = await buildStandalonePhoneWorker({workerRoot});
const secret = 'synthetic-admin-phone-lookup-key-v1';
const phone = '+8613800001234';
const hmac = value => createHmac('sha256', secret).update(value).digest('hex');
let wrongCanary = false;
let identityReads = 0;
const runtime = new Miniflare(convertV4MiniflareOptions({ workers: [
  {
    name: 'caller', modules: true, compatibilityDate: '2026-03-21',
    script: `export default { async fetch(request, env) {
      return Response.json(await env.PHONE.lookup(await request.text()));
    } };`,
    serviceBindings: { PHONE: { name: 'phone-auth', entrypoint: 'AdminPhoneLookup' } },
  },
  {
    name: 'phone-auth', modules: true, compatibilityDate: '2026-03-21', script: code,
    bindings: {
      PHONE_IDENTITY_LOOKUP_KEY: secret, PHONE_IDENTITY_LOOKUP_KEY_ID: 'v1',
      SUPABASE_PROJECT_URL: 'https://database.invalid', SUPABASE_SECRET_KEY: 'sb_secret_synthetic',
    },
    outboundService: async request => {
      const url = new URL(request.url);
      assert.equal(url.hostname, 'database.invalid');
      assert.equal(request.method, 'GET');
      assert.equal(url.href.includes(phone), false);
      assert.equal(request.headers.get('apikey'), 'sb_secret_synthetic');
      if (url.pathname.endsWith('/sunland_phone_auth_config')) {
        return Response.json([{ lookup_key_id: 'v1', lookup_check: wrongCanary ? '0'.repeat(64) : hmac('sunland-phone-index-canary:v1\0') }]);
      }
      assert.equal(url.pathname, '/rest/v1/sunland_phone_identities');
      assert.equal(url.searchParams.get('select'), 'user_id,last4');
      assert.equal(url.searchParams.get('lookup_key_id'), 'eq.v1');
      assert.equal(url.searchParams.get('limit'), '1');
      identityReads++;
      return Response.json(url.searchParams.get('phone_hash') === 'eq.' + hmac('sunland-phone-index:v1\0' + phone) ?
        [{user_id: 'fixture-user', last4: '1234'}] : []);
    },
  },
] }));
try {
  const lookup = async value => (await runtime.dispatchFetch('https://caller.invalid/', {method: 'POST', body: value})).json();
  assert.deepEqual(await lookup(phone), {match: {userId:'fixture-user', phoneMasked:'+86 *******1234', phoneBound:true}});
  assert.deepEqual(await lookup('+8613800001235'), {match:null});
  assert.deepEqual(await lookup('13800001234'), {unavailable:true});
  wrongCanary = true;
  assert.deepEqual(await lookup(phone), {unavailable:true});
  assert.equal(identityReads, 2);
  const publicWorker = await runtime.getWorker('phone-auth');
  const publicResponse = await publicWorker.fetch('https://api.sunland.dev/v1/phone/_admin/lookup', {method: 'POST', body: phone});
  assert.equal(publicResponse.status, 404);
  console.log('PASS: real named RPC binding, minimal response, canary fails closed, public route absent');
} finally {
  await runtime.dispose();
}
