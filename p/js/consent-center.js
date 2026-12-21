(() => {
  const {t, translate, request, remember, previous} = window.TransferConsent;
  const el = id => document.getElementById(id);
  const settings = el('changeTransfer');
  const privacy = el('privacyGrant'), transfer = el('transferGrant');
  const status = granted => t(granted ? 'active' : 'inactive');
  const grant = el('grantConsent'), check = el('checkStatus');
  const owner = localStorage.getItem('token');
  let busy = false;
  translate(document);
  function resume() {
    const target = sessionStorage.getItem('sunland.restore.target') || '/ai.html';
    sessionStorage.removeItem('sunland.restore.target');
    sessionStorage.setItem('sunland.restore.once', Date.now());
    location.replace(/^\/(ai|ai_settings|announcements|achievements|pricing|copilot|verify)(\.html)?([?#]|$)/.test(target) ? target : '/ai.html');
  }
  async function run(action) {
    if (busy) return;
    const before = localStorage.getItem('token');
    // A choice made on one account must never be submitted for another.
    if (before !== owner && !window.SunlandWebSession?.sameSession(owner, before)) {
      if (privacy) privacy.checked = false;
      if (transfer) transfer.checked = false;
      location.reload();
      return;
    }
    busy = true;
    if (settings) settings.disabled = true;
    else grant.disabled = check.disabled = true;
    try {
      const result = await request(action, privacy?.checked === true, transfer?.checked === true);
      if (window.TransferConsent.signal?.aborted) return;
      const valid = result.privacy && result.transfer;
      remember(valid);
      if (settings) {
        if (!valid) {
          if (action === 'withdraw') sessionStorage.setItem('sunland.checkAfterWithdrawal', '1');
          sessionStorage.setItem('sunland.restore.target', '/ai_settings.html');
          window.TransferConsent.stop?.();
          location.replace('/consent.html');
          return;
        }
        el('transferStatus').textContent = t('privacy') + ' v1 · ' + status(result.privacy) +
          ' / ' + t('transfer') + ' v1 · ' + status(result.transfer);
        settings.textContent = t('withdraw');
        settings.onclick = () => { if (confirm(t('impact') + '\n' + t('withdraw') + '?')) run('withdraw'); };
      } else if (valid) resume();
      else {
        privacy.hidden = result.privacy;
        transfer.hidden = result.transfer;
        privacy.checked = transfer.checked = false;
        el('privacyState').textContent = status(result.privacy);
        el('transferState').textContent = status(result.transfer);
        el('consentError').textContent = '';
      }
    } catch (error) {
      if (before !== localStorage.getItem('token')) { location.reload(); return; }
      if (error.status === 401 && !settings) {
        const value = before;
        if (value && window.SunlandWebSession.sessionId(value) && !sessionStorage.getItem('sunland.consent.renewing')) {
          sessionStorage.setItem('sunland.consent.renewing', '1');
          try {
            const {data, response} = await window.SunlandWebSession.renew(value);
            if (data && value === localStorage.getItem('token')) {
              localStorage.setItem('token', data.token);
              location.reload();
              return;
            }
            if (response.status !== 401) { el('consentError').textContent = t('retry'); return; }
          } catch { el('consentError').textContent = t('retry'); return; }
          finally { sessionStorage.removeItem('sunland.consent.renewing'); }
        }
        if (localStorage.getItem('token') !== value) { location.reload(); return; }
        if (value) window.SunlandWebSession.clear(value);
        location.replace('/login.html');
        return;
      }
      if (settings) {
        settings.textContent = t('retry');
        settings.onclick = () => run();
      } else el('consentError').textContent = t('retry');
    } finally {
      busy = false;
      if (settings) settings.disabled = false;
      else {
        grant.disabled = check.disabled = false;
        document.querySelector('main').hidden = false;
      }
    }
  }
  if (!settings) {
    const theme = localStorage.getItem('theme');
    document.documentElement.classList.toggle('dark', theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
    if (!localStorage.getItem('token')) { location.replace('/login.html'); return; }
    grant.onclick = () => {
      if ((!privacy.hidden && !privacy.checked) || (!transfer.hidden && !transfer.checked)) {
        el('consentError').textContent = t('required'); return;
      }
      run('grant');
    };
    check.onclick = () => run();
  }
  if (settings || previous() || sessionStorage.getItem('sunland.checkAfterWithdrawal')) {
    sessionStorage.removeItem('sunland.checkAfterWithdrawal');
    if (!settings) document.querySelector('main').hidden = true;
    run();
  }
})();
