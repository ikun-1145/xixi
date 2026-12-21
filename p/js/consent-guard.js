// Parser-blocking, before any AI clients. A single-use navigation hint avoids
// starting Supabase/Realtime before the isolated consent page checks the API.
// This hint is never used as authority by the server.
(() => {
  const consent = window.TransferConsent;
  const token = () => localStorage.getItem('token');
  if (!token()) return;
  const key = 'sunland.restore.once';
  const lifetime = new AbortController();
  const stop = () => {
    if (lifetime.signal.aborted) return;
    document.documentElement.hidden = true;
    lifetime.abort();
    window.SunlandDatabaseToken?.clear();
    window.stop();
  };
  const redirect = () => {
    if (lifetime.signal.aborted) return;
    sessionStorage.setItem('sunland.restore.target', location.pathname + location.search + location.hash);
    stop();
    location.replace('/consent.html');
  };
  const issued = Number(sessionStorage.getItem(key));
  sessionStorage.removeItem(key);
  if (!consent.previous() || !(Date.now() >= issued && Date.now() - issued < 15000)) {
    redirect();
    return;
  }

  // The SDK and streaming chat both capture fetch at startup. Preserve caller
  // cancellation and also stop consuming response bodies when access ends.
  consent.signal = lifetime.signal;
  consent.stop = stop;
  const fetchPage = window.fetch.bind(window);
  function requestSignal(caller) {
    if (!caller || caller === lifetime.signal) return lifetime.signal;
    if (AbortSignal.any) return AbortSignal.any([caller, lifetime.signal]);
    // Older Safari: keep cancellation alive through streaming body reads.
    if (caller.aborted) return caller;
    const combined = new AbortController();
    const cancel = () => {
      lifetime.signal.removeEventListener('abort', cancel);
      caller.removeEventListener('abort', cancel);
      combined.abort();
    };
    lifetime.signal.addEventListener('abort', cancel, {once:true});
    caller.addEventListener('abort', cancel, {once:true});
    return combined.signal;
  }
  window.fetch = async (input, init) => {
    const caller = init?.signal ?? input?.signal;
    if (lifetime.signal.aborted) throw new DOMException('Consent required', 'AbortError');
    const response = await fetchPage(input, {...init, signal:requestSignal(caller)});
    if (response.status === 428 && !lifetime.signal.aborted &&
        new URL(input.url || input, location.href).origin === 'https://api.sunland.dev' &&
        (await response.clone().json().catch(() => null))?.error === 'CONSENT_REQUIRED') {
      consent.remember(false);
      redirect();
    }
    return response;
  };
  let pending = false;
  async function sync() {
    if (pending || lifetime.signal.aborted || !token()) return;
    pending = true;
    try {
      const status = await consent.request();
      if (!status.privacy || !status.transfer) {
        consent.remember(false);
        redirect();
      }
    } catch (error) {
      // Keep unsent drafts on transient network errors. Protected APIs
      // independently require a valid grant on every request.
      if ([401, 403, 428].includes(error.status)) redirect();
    } finally { pending = false; }
  }
  window.addEventListener('storage', e => {
    if (e.key === consent.key && e.newValue !== 'yes' && token()) redirect();
    if (e.key === 'token' && e.newValue && !window.SunlandWebSession?.sameSession(e.oldValue, e.newValue)) redirect();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  // Do not display cached private DOM or revive old sockets on browser Back.
  window.addEventListener('pagehide', e => { if (e.persisted) stop(); });
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      sessionStorage.setItem('sunland.restore.target', location.pathname + location.search + location.hash);
      location.replace('/consent.html');
    }
  });
  setInterval(sync, 60000);
})();
