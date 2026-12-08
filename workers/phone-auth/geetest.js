import { PhoneAuthError } from './errors.js';
import { requestJson } from './http.js';

const fields = ['lot_number', 'captcha_output', 'pass_token', 'gen_time'];
const encoder = new TextEncoder();

export function parseGeeTest(token) {
  let data;
  if (typeof token === 'string' && token.length <= 4096) {
    try { data = JSON.parse(token); } catch { /* Invalid client payload. */ }
  }
  if (!data || fields.some(name => typeof data[name] !== 'string' || !data[name]) ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(data.lot_number) || !/^\d{1,13}$/.test(data.gen_time)) {
    throw new PhoneAuthError('CAPTCHA_FAILED', 403);
  }
  return Object.fromEntries(fields.map(name => [name, data[name]]));
}

export function geetestConfig(env) {
  const key = [env.GEETEST_SERVER_KEY, env.GEETEST_KEY]
    .find(value => typeof value === 'string' && value.trim())?.trim();
  if (!key || typeof env.GEETEST_ID !== 'string' || !/^[0-9a-f]{32}$/i.test(env.GEETEST_ID)) {
    throw new PhoneAuthError('SMS_CONFIG', 503);
  }
  return { key, id: env.GEETEST_ID };
}

export async function verifyGeeTest(data, env, fetchImpl) {
  const { key, id } = geetestConfig(env);
  const signingKey = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', signingKey, encoder.encode(data.lot_number));
  const sign_token = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('');
  try {
    const { status, data: reply } = await requestJson(`https://gcaptcha4.geetest.com/validate?captcha_id=${id}`, {
      method: 'POST', cache: 'no-store', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ...data, sign_token }).toString(),
    }, { fetchImpl, timeoutMs: Number(env.PHONE_API_TIMEOUT_MS ?? 5000) });
    if (status === 200 && reply.result === 'success') return;
  } catch {
    // No SMS reservation or send can occur until the captcha is verified.
  }
  throw new PhoneAuthError('CAPTCHA_FAILED', 403);
}

export function phoneCaptchaField(env) {
  const provider = env.PHONE_CAPTCHA_PROVIDER ?? 'turnstile';
  if (provider === 'geetest') return 'geetest_token';
  if (provider === 'turnstile') return 'turnstile_token';
  throw new PhoneAuthError('SMS_CONFIG', 503);
}
