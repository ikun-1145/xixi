(function (w) {
  'use strict';
  const copy = {
    register: ['注册新账号','Create an account','アカウントを作成'],
    title: ['注册前，请了解您的隐私','Your privacy before sign-up','登録前のプライバシーのご案内'],
    contact: ['我们使用邮箱或手机号与验证码创建账号。为保护账号安全，会处理 IP 地址、设备信息和验证记录。','We use an email address or phone number and a code to create your account. We process IP addresses, device details and verification records for security.','メールアドレスまたは電話番号と認証コードで登録します。安全のため IP アドレス、端末情報、認証記録を処理します。'],
    abroad: ['部分服务使用境外云设施，信息可能在中国大陆境外处理或存储。您可在设置中查看协议、管理信息和撤回授权。','Some services use cloud infrastructure outside mainland China, where data may be processed or stored. Review these documents, manage your information or withdraw consent in Settings.','一部のサービスでは中国本土外のクラウドで情報を処理・保存する場合があります。設定で文書の確認、情報の管理、同意の撤回ができます。'],
    impact: ['拒绝或撤回后，依赖境外服务的注册、登录及云端对话将不可用。账号、会员和历史记录不会因此删除。','Declining or withdrawing disables sign-up, sign-in and cloud chat that depend on overseas services. Your account, subscription and history are retained.','拒否・撤回すると、国外サービスを利用する登録、ログイン、クラウドチャットは利用できません。アカウント、会員資格、履歴は削除されません。'],
    next: ['同意并继续注册','Agree and continue sign-up','同意して登録を続ける'],
    cancel: ['暂不同意','Not now','今は同意しない'],
    agree: ['我已阅读并同意','I have read and agree to ','以下を読み同意します '],
    terms: ['《用户服务协议》','Terms of Service','利用規約'],
    and: ['和',' and ',' と '],
    privacy: ['《隐私政策》','Privacy Policy','プライバシーポリシー'],
    separate: ['我单独同意','I separately agree to the ','個別に同意します '],
    transfer: ['《个人信息出境说明》','Notice of Cross-Border Personal Information Transfers','個人情報の越境移転に関する説明'],
    required: ['请分别确认两项授权后再继续。','Confirm both agreements separately to continue.','両項目に個別に同意してください。'],
    newUser: ['新账号请先选择注册新账号。','Choose Create an account first.','新規登録を選択してください。'],
    ongoing: ['正在注册 · 返回登录','Signing up · Back to sign-in','登録中 · ログインに戻る'],
    withdraw: ['撤回出境授权','Withdraw transfer consent','越境移転の同意を撤回'],
    grant: ['授权并继续','Consent and continue','同意して続ける'],
    active: ['已授权','Granted','同意済み'],
    inactive: ['未授权或已撤回','Missing or withdrawn','未同意または撤回済み'],
    retry: ['无法确认授权，请重试','Cannot verify consent. Retry','同意を確認できません。再試行'],
    previous: ['本机曾授权。仅在服务端确认账号授权仍有效时可直接登录。','Previously granted here. Sign-in requires a valid consent record for this account.','この端末で同意済みです。サーバーで同意が有効な場合のみログインできます。'],
    check: ['查看授权状态','Check consent status','同意状況を確認'],
    continue: ['继续','Continue','続ける'],
  };
  const lang = () => ['en','ja'].includes(localStorage.lang) ? localStorage.lang : 'zh';
  const t = key => copy[key][['zh','en','ja'].indexOf(lang())];
  function translate(root) {
    root.querySelectorAll('[data-consent]').forEach(el => {
      const key = el.dataset.consent;
      el.textContent = t(key);
      if (el.tagName === 'A') el.href = '/' + (key === 'terms' ? 'xukexieyi' : key) + '.html?lang=' + lang();
    });
  }
  function prompt() {
    const dialog = document.createElement('dialog');
    dialog.className = 'privacy-sheet';
    dialog.setAttribute('data-site-i18n-ignore', '');
    dialog.setAttribute('aria-labelledby', 'registrationTitle');
    dialog.innerHTML = `<form method="dialog">
      <main><h1 id="registrationTitle" data-consent="title"></h1>
      <p data-consent="contact"></p><p data-consent="abroad"></p><p data-consent="impact"></p>
      <nav><a target="_blank" rel="noopener" data-consent="terms"></a>
      <a target="_blank" rel="noopener" data-consent="privacy"></a>
      <a target="_blank" rel="noopener" data-consent="transfer"></a></nav></main>
      <footer><button value="yes" data-consent="next"></button><button value="no" data-consent="cancel"></button></footer>
      </form>`;
    translate(dialog);
    document.body.append(dialog);
    return new Promise(resolve => {
      dialog.onclose = () => { dialog.remove(); resolve(dialog.returnValue === 'yes'); };
      dialog.showModal();
    });
  }
  const key = 'sunland.consent.web.1.1';
  const remember = active => active ? localStorage.setItem(key, 'yes') : localStorage.removeItem(key);
  const previous = () => localStorage.getItem(key) === 'yes';
  async function request(action, privacy = false, transfer = false) {
    const value = localStorage.getItem('token');
    if (!value) throw new Error('No session');
    const headers = { Authorization: 'Bearer ' + value };
    if (action) headers['Content-Type'] = 'application/json';
    if (action === 'grant') headers['X-Sunland-Consent'] = `web:${+privacy}:${+transfer}:login`;
    const response = await fetch('https://api.sunland.dev/v1/consent', {
      method: action ? 'POST' : 'GET', cache: 'no-store', redirect: 'error',
      headers, body: action ? JSON.stringify({action}) : undefined, signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw Object.assign(new Error('Consent unavailable'), {status:response.status});
    const result = await response.json();
    if (localStorage.getItem('token') !== value || typeof result.privacy !== 'boolean' ||
        typeof result.transfer !== 'boolean') throw new Error('Session changed');
    return { privacy: result.privacy && String(result.privacyVersion) === '1',
      transfer: result.transfer && String(result.transferVersion) === '1' };
  }
  w.TransferConsent = { request, t, translate, prompt, remember, previous, key };
})(window);
