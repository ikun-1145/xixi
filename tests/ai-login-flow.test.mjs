import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const aiHtml = fs.readFileSync(new URL('../ai.html', import.meta.url), 'utf8');
const aiSettingsHtml = fs.readFileSync(new URL('../ai_settings.html', import.meta.url), 'utf8');
const loginHtml = fs.readFileSync(new URL('../login.html', import.meta.url), 'utf8');
const pricingHtml = fs.readFileSync(new URL('../pricing.html', import.meta.url), 'utf8');
const webSessionJs = fs.readFileSync(new URL('../p/js/web-session.js', import.meta.url), 'utf8');
const aiAppJs = fs.readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
const verifiedIdentityJs = fs.readFileSync(new URL('../ai/verified-identity.js', import.meta.url), 'utf8');

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
    dump() {
      return Object.fromEntries(map.entries());
    }
  };
}

function base64urlJson(data) {
  return Buffer.from(JSON.stringify(data), 'utf8')
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function createJwt(payload) {
  return `${base64urlJson({ alg: 'none', typ: 'JWT' })}.${base64urlJson(payload)}.sig`;
}

function getAiGuardScript() {
  const scripts = [...aiHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  return scripts.find(script => script.includes('window.__SUNLAND_AI_AUTH_OK__ = false'));
}

function runAiGuard(initialStorage) {
  const storage = createMockStorage(initialStorage);
  const redirects = [];
  const context = {
    window: {},
    localStorage: storage,
    location: {
      replace(target) {
        redirects.push(target);
      }
    },
    atob(input) {
      return Buffer.from(input, 'base64').toString('binary');
    },
    JSON,
    String
  };
  context.window = context;
  vm.runInNewContext(getAiGuardScript(), context);
  return {
    storage: storage.dump(),
    redirects,
    authOk: context.window.__SUNLAND_AI_AUTH_OK__
  };
}

function getLoginTarget(search) {
  const script = [...loginHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(match => match[1])
    .find(source => source.includes('function getPostLoginTarget()'));
  const context = {
    URLSearchParams,
    atob(input) {
      return Buffer.from(input, 'base64').toString('binary');
    },
    localStorage: createMockStorage(),
    location: { search, replace() {} },
  };
  context.window = context;
  vm.runInNewContext(script, context);
  return context.getPostLoginTarget();
}

test('ai.html checks local login before loading app logic', () => {
  const guardOffset = aiHtml.indexOf('window.__SUNLAND_AI_AUTH_OK__ = false');
  const scriptOffset = aiHtml.search(/appScript\.src\s*=\s*"ai\/app\.js(?:\?[^"]+)?"/);
  assert.ok(
    guardOffset > -1,
    'ai.html should check for a token before app.js runs'
  );
  assert.ok(
    aiHtml.search(/<script\b[^>]*\bsrc=/i) > guardOffset,
    'anonymous navigation must not wait for external chat scripts'
  );
  assert.ok(
    scriptOffset > guardOffset,
    'login guard must run before ai/app.js is loaded'
  );
  assert.match(aiHtml, /if \(window\.__SUNLAND_AI_AUTH_OK__\)/);
  assert.match(aiHtml, /location\.replace\("login\.html\?return=ai\.html"\)/);
  assert.doesNotMatch(aiHtml, /restoreUserFromToken|decodeJwtPayload/);
});

test('ai.html guard never derives identity or mutates user cache', () => {
  const token = createJwt({ email: 'fox@example.com', exp: Math.floor(Date.now() / 1000) + 3600 });
  const cached = JSON.stringify({ id: 'other-user', email: 'other@example.com' });
  const result = runAiGuard({ token, user: cached });

  assert.equal(result.authOk, true);
  assert.deepEqual(result.redirects, []);
  assert.equal(result.storage.user, cached);
});

test('ai.html guard redirects only when token is missing and defers validation', () => {
  assert.deepEqual(runAiGuard({}).redirects, ['login.html?return=ai.html']);

  const damaged = runAiGuard({ token: 'bad.jwt.token' });
  assert.equal(damaged.authOk, true);
  assert.deepEqual(damaged.redirects, []);
  assert.equal(damaged.storage.token, 'bad.jwt.token');
});

test('ai_settings.html redirects signed-out visitors through login to ai.html', () => {
  const guard = [...aiSettingsHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(match => match[1])
    .find(source => source.includes('localStorage.getItem("token")'));
  const redirects = [];

  assert.ok(guard, 'ai_settings.html should check login before loading page scripts');
  assert.match(guard, /location\.replace\("login\.html\?return=ai\.html"\)/);
  assert.ok(
    aiSettingsHtml.indexOf(guard) < aiSettingsHtml.indexOf('site-i18n-extra.js'),
    'settings login guard must run before deferred page scripts'
  );

  vm.runInNewContext(guard, {
    localStorage: createMockStorage(),
    location: { replace(target) { redirects.push(target); } }
  });
  assert.deepEqual(redirects, ['login.html?return=ai.html']);
});

test('login.html stores a normalized user object after successful login', () => {
  assert.match(loginHtml, /function normalizeLoginUser\(/);
  assert.match(loginHtml, /const loginUser = normalizeLoginUser\(data, email\)/);
  assert.match(loginHtml, /data\?\.userId/);
  assert.match(loginHtml, /payload\?\.email/);
  assert.doesNotMatch(loginHtml, /localStorage\.setItem\("user",\s*JSON\.stringify\(data\.user\)\)/);
});

test('login.html checks the own-profile ban status before persisting a new session', () => {
  assert.match(loginHtml, /<script src="ai\/database-token-client\.js"><\/script>/);
  assert.match(loginHtml, /<script src="ai\/login-ban-status\.js"><\/script>/);
  const banCheck = loginHtml.indexOf('await window.SunlandLoginBanStatus.check');
  const tokenWrite = loginHtml.indexOf('localStorage.setItem("token", data.token)');
  assert.ok(banCheck >= 0 && tokenWrite > banCheck, 'ban status must be checked before the token is persisted');
  assert.match(loginHtml, /let loginPending = false;[\s\S]*?if \(loginPending\) return;[\s\S]*?loginPending = true;/u);
  assert.match(loginHtml, /if \(banStatus\.isBanned\) \{[\s\S]*?showBannedAccount\(banStatus\.reason\);[\s\S]*?return;/u);
  assert.match(loginHtml, /暂时无法确认账号状态，请稍后再试/u);
  assert.doesNotMatch(loginHtml, /console\.log\("verify-code 返回:",\s*res\.status,\s*data\)/u);
});

test('login.html safely returns a completed login to verify.html', () => {
  assert.equal(getLoginTarget('?return=verify.html'), 'verify.html');
  assert.equal(getLoginTarget('?return=https://evil.example/verify.html'), 'ai.html');
});

test('pricing requires a local AI session and supplies a safe return target', () => {
  const guard = [...pricingHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(match => match[1])
    .find(source => source.includes('function requireLogin()'));
  assert.ok(pricingHtml.indexOf(guard) < pricingHtml.indexOf('id="purchaseProBtn"'));

  const now = Math.floor(Date.now() / 1000);
  for (const [token, allowed] of [
    [null, false],
    ['bad.jwt.token', false],
    [createJwt({ exp: now - 60 }), false],
    [createJwt({ exp: now + 3600 }), true],
    [createJwt({ exp: now - 60, sid: 'c8d3304c-b12d-4595-876e-eb07d53c6bb0' }), true],
  ]) {
    const redirects = [];
    const handlers = {};
    const localStorage = createMockStorage({ user: '{"id":"stale-cache"}' });
    if (token) localStorage.setItem('token', token);
    const style = {};
    const context = vm.createContext({ localStorage, atob, document: { documentElement: { style } },
      location: { replace: target => redirects.push(target) },
      addEventListener: (name, handler) => { handlers[name] = handler; } });
    context.window = context;
    vm.runInContext(webSessionJs, context);
    vm.runInContext(guard, context);

    assert.equal(style.display === 'none', !allowed);
    assert.equal(redirects.length, allowed ? 0 : 1);
    if (allowed) {
      localStorage.removeItem('token');
      handlers.pageshow({ persisted: true });
      assert.equal(style.display, 'none');
    }
    const login = new URL(redirects[0], 'https://sunland.dev/pricing');
    assert.equal(login.pathname, '/login');
    assert.equal(getLoginTarget(login.search), 'pricing.html');
  }
});

test('ai app resolves one verified identity before restoring user data', () => {
  assert.match(aiAppJs, /const identityAuthority = new IdentityAuthority\(\{ renewWebSession: true \}\)/);
  assert.match(aiAppJs, /await identityAuthority\.resolve\(\{/);
  assert.match(aiAppJs, /userId: session\.userId/);
  assert.doesNotMatch(aiAppJs, /normalizeStoredUser|session\.user\.id/);
  assert.match(verifiedIdentityJs, /source: "server-refresh"/);
  assert.match(verifiedIdentityJs, /claimUserId && responseUserId && claimUserId !== responseUserId/);
});

test('ai app does not block local login rendering on Supabase CDN load failure', () => {
  assert.doesNotMatch(aiAppJs, /import\s+\{\s*supabase\s*\}\s+from\s+['"]\.\.\/p\/js\/supabaseClient\.js['"]/);
  assert.match(aiAppJs, /function createOfflineSupabaseClient\(/);
  assert.match(aiAppJs, /import\(['"]\.\.\/p\/js\/supabaseClient\.js\?v=[\w-]+['"]\)/);
  assert.match(aiAppJs, /module\?\.supabaseData/);
  assert.match(aiAppJs, /supabase\s*=\s*module\.supabaseData/);
  assert.match(aiAppJs, /Supabase 客户端加载失败，已启用本地离线模式/);
});
