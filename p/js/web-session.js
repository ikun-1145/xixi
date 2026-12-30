(function (global) {
  'use strict';
  const api = 'https://api.sunland.dev';
  const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const hex = /^[0-9a-f]{64}$/;
  const installationKey = 'sunland.web-installation.v1';
  const attemptKey = 'sunland.web-renewal.v1';
  const token = () => global.localStorage.getItem('token');
  const fetchDefault = (...args) => global.fetch(...args);
  const timeout = () => global.AbortSignal.timeout(12_000);

  function claims(value) {
    try {
      const body = value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(global.atob(body.padEnd(Math.ceil(body.length / 4) * 4, '=')));
    } catch { return null; }
  }
  const sessionId = value => {
    const sid = claims(value)?.sid;
    return uuid.test(sid ?? '') ? sid : null;
  };
  function hasLocalSession(value) {
    if (typeof value !== 'string' || !value) return false;
    const payload = claims(value);
    // Managed sessions can still renew an expired access token. Legacy opaque tokens
    // are verified by the backend when used.
    if (!payload) return !value.includes('.');
    return Boolean(sessionId(value) || !payload.exp || payload.exp * 1000 > Date.now() + 5000);
  }
  const needsRenewal = (value, leadMs = 60_000) => Boolean(sessionId(value) &&
    !(claims(value)?.exp * 1000 > Date.now() + leadMs));
  const sameSession = (previous, next) => Boolean(sessionId(previous) &&
    sessionId(previous) === sessionId(next) && claims(previous)?.id === claims(next)?.id);

  // Login, refresh and logout share one origin-wide lock because the API uses one cookie.
  function serialize(callback, signal) {
    const locks = global.navigator?.locks;
    return locks ? locks.request('sunland.web-session.v1', { signal }, callback) : callback();
  }

  async function capabilities(fetchImpl = fetchDefault) {
    try {
      const response = await fetchImpl(`${api}/v1/session/capabilities`, {
        credentials: 'omit', cache: 'no-store', redirect: 'error', signal: global.AbortSignal.timeout(3_000),
      });
      return response.ok ? await response.json() : null;
    } catch { return null; }
  }

  function loginLanguage() {
    const preferred = global.SiteI18n?.getLanguage?.() || global.localStorage.getItem('lang') || global.document?.documentElement.lang;
    return /^(zh|en|ja)\b/i.exec(preferred || '')?.[1].toLowerCase() || 'zh';
  }

  async function loginOptions(fetchImpl = fetchDefault) {
    if (!global.navigator?.locks || !global.crypto?.randomUUID || !global.crypto?.subtle) return {};
    const features = await capabilities(fetchImpl);
    if (features?.refresh_sessions !== true) return {};
    const headers = { 'X-Sunland-Session': 'web-v1' };
    if (features.device_management === true) {
      let installation = global.localStorage.getItem(installationKey);
      if (!uuid.test(installation ?? '')) {
        installation = global.crypto.randomUUID();
        global.localStorage.setItem(installationKey, installation);
      }
      headers['X-Sunland-Device'] = installation;
      headers['Accept-Language'] = loginLanguage();
    }
    return { credentials: 'include', redirect: 'error', headers };
  }

  function post(path, body, { fetchImpl = fetchDefault, signal = timeout(), credentials = 'include', headers = {} } = {}) {
    const installation = global.localStorage.getItem(installationKey);
    return fetchImpl(`${api}/v1/session/${path}`, {
      method: 'POST', credentials, redirect: 'error', cache: 'no-store', signal,
      headers: { 'Content-Type': 'application/json', 'X-Sunland-Session': 'web-v1',
        ...(body.action === 'complete' ? { 'Accept-Language': loginLanguage() } : {}),
        ...(uuid.test(installation ?? '') ? { 'X-Sunland-Device': installation } : {}), ...headers },
      body: JSON.stringify(body),
    });
  }

  const toHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  async function terminalOrUnavailable(response, check) {
    const code = (await response.clone().json().catch(() => null))?.error;
    check();
    if ((response.status === 401 && ['SESSION_INVALID', 'SESSION_REPLAYED'].includes(code)) ||
        (response.status === 403 && ['ACCOUNT_BANNED', 'ACCOUNT_NOT_ACTIVE'].includes(code))) {
      return { response, data: null };
    }
    throw new Error('session-unavailable');
  }

  function issued(data, previous = null) {
    const sid = sessionId(data?.token);
    const id = claims(data?.token)?.id;
    return Boolean(sid && sid === data.session_id && id && data.user?.id === id &&
      !Object.hasOwn(data, 'refresh_token') && !Object.hasOwn(data, 'next_refresh') && (!previous || sameSession(previous, data.token)));
  }

  async function renew(value, { fetchImpl, signal = timeout(), isCurrent = () => true } = {}) {
    if (!global.navigator?.locks || !sessionId(value)) throw new Error('session-unavailable');
    return serialize(async () => {
      const check = () => {
        if (token() !== value || !isCurrent() || signal.aborted) throw new Error('session-changed');
      };
      check();
      const fingerprint = toHex(new Uint8Array(await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
      check();
      let saved;
      try { saved = JSON.parse(global.localStorage.getItem(attemptKey)); } catch { /* Invalid metadata. */ }
      // Keep a pre-upgrade attempt intact. Changing it after a lost response
      // would be treated as a replay by the server.
      let pending = saved?.fingerprint === fingerprint && hex.test(saved.attempt ?? '') ? saved : null;
      const session_id = sessionId(value);
      for (let pass = 0; pass < 2; pass++) {
        if (!pending) {
          const preparation = await post('prepare', { session_id }, { fetchImpl, signal });
          check();
          if (!preparation.ok) return terminalOrUnavailable(preparation, check);
          const result = await preparation.json();
          check();
          if (!hex.test(result?.attempt ?? '') || Object.keys(result).length !== 1) throw new Error('session-unavailable');
          pending = { fingerprint, attempt: result.attempt, prepared: true };
          const encoded = JSON.stringify(pending);
          global.localStorage.setItem(attemptKey, encoded);
          if (global.localStorage.getItem(attemptKey) !== encoded) throw new Error('session-unavailable');
        }
        check();
        const response = await post('refresh', { session_id, attempt: pending.attempt,
          ...(pending.prepared === true ? { prepared: true } : {}) }, { fetchImpl, signal });
        check();
        if (response.status === 409 && pending.prepared === true) {
          const error = (await response.clone().json().catch(() => null))?.error;
          check();
          if (error === 'SESSION_ADVANCE') {
            global.localStorage.removeItem(attemptKey);
            pending = null;
            continue;
          }
          if (error === 'SESSION_PREPARE_REQUIRED') {
            // Cookie eviction cannot justify a different attempt. Retry the
            // original operation once under the existing replay policy.
            pending = { fingerprint, attempt: pending.attempt };
            continue;
          }
        }
        if (!response.ok) return terminalOrUnavailable(response, check);
        const data = await response.json();
        check();
        if (!issued(data, value)) throw new Error('session-unavailable');
        return { response, data };
      }
      throw new Error('session-unavailable');
    }, signal);
  }

  function clear(value) {
    if (token() !== value) return false;
    global.localStorage.removeItem('token');
    global.localStorage.removeItem('user');
    global.localStorage.removeItem(attemptKey);
    global.SunlandDatabaseToken?.clear?.();
    return true;
  }

  async function revokeIssued(data) {
    if (!issued(data)) return;
    try { await post('logout', { session_id: data.session_id }); } catch { /* A discarded sign-in cannot be resumed locally. */ }
  }

  async function logout(value) {
    return serialize(async () => {
      const current = token();
      if (current !== value && !sameSession(value, current)) return { cleared: false, revoked: false };
      const sid = sessionId(current);
      let revoked = !sid;
      if (sid) {
        try { revoked = (await post('logout', { session_id: sid })).ok; } catch { /* Local logout still applies. */ }
      }
      return { cleared: clear(current), revoked };
    });
  }

  async function devices(action, { value, grant, id, isCurrent = () => true, onComplete } = {}) {
    const perform = async () => {
      if (!isCurrent() || (value && token() !== value)) throw new Error('session-changed');
      const response = await post('devices', { action, ...(id ? { device_id: id } : {}), ...(grant ? { device_grant: grant } : {}) }, {
        credentials: grant ? 'include' : 'omit', headers: grant ? {} : { Authorization: `Bearer ${value}` },
      });
      const data = await response.json().catch(() => null);
      if (!isCurrent() || (value && token() !== value)) {
        if (response.ok && action === 'complete') await revokeIssued(data);
        throw new Error('session-changed');
      }
      if (response.ok && action === 'complete' && issued(data)) return onComplete(data);
      if (response.ok && Array.isArray(data?.devices)) return data.devices;
      throw Object.assign(new Error('devices-unavailable'), { status: response.status, payload: conflict(data) });
    };
    return grant ? serialize(perform) : perform();
  }

  function conflict(data) {
    return data?.error === 'DEVICE_LIMIT' && hex.test(data.device_grant ?? '') && Array.isArray(data.devices)
      ? { grant: data.device_grant, devices: data.devices } : null;
  }

  global.SunlandWebSession = Object.freeze({ sessionId, hasLocalSession, sameSession, needsRenewal, capabilities,
    serialize, loginOptions, issued, renew, clear, revokeIssued, logout, devices, conflict });
})(globalThis);
