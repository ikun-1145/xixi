// Parser-blocking, before any AI clients. A single-use navigation hint avoids
// starting Supabase/Realtime before the isolated consent page checks the API.
// This hint is never used as authority by the server.
(() => {
  const consent = window.TransferConsent;
  const token = () => localStorage.getItem('token');
  if (!token()) return;
  const key = 'sunland.restore.once';
  const redirect = () => {
    sessionStorage.setItem('sunland.restore.target', location.pathname + location.search + location.hash);
    window.stop();
    location.replace('/consent.html');
  };
  const issued = Number(sessionStorage.getItem(key));
  sessionStorage.removeItem(key);
  if (!consent.previous() || !(Date.now() >= issued && Date.now() - issued < 15000)) {
    redirect();
    return;
  }
  let pending = false;
  async function sync() {
    if (pending || document.hidden || !token()) return;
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
      if (error.status === 428) redirect();
    } finally { pending = false; }
  }
  window.addEventListener('storage', e => {
    if (e.key === consent.key && !consent.previous() && token()) redirect();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  setInterval(sync, 60000);
})();
