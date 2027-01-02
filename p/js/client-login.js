(() => {
  'use strict';
  const labels = {
    zh: ['其他登录方式','使用霜蓝 AI 客户端登录','正在生成二维码…','请打开霜蓝 AI 客户端，在设置中选择「扫一扫」','已扫码，等待确认','正在登录…','登录成功','已取消登录','二维码已过期','授权确认超时','网络异常，请重试','登录失败，请重试','刷新','返回其他登录方式','打开霜蓝 AI','未能唤起？请在系统浏览器中打开，或安装、更新客户端。授权后请返回此页面。','下载客户端','设备数量已达上限，请先在客户端移除旧设备','尝试其他打开方式','请在客户端确认','已授权，请勾选协议完成登录'],
    en: ['Other sign-in methods','Sign in with Sunland AI','Generating QR code…','Open Settings in Sunland AI and choose Scan','Scanned. Waiting for approval','Signing in…','Signed in','Sign-in cancelled','QR code expired','Approval timed out','Network error. Try again.','Sign-in failed. Try again.','Refresh','Back to sign-in options','Open Sunland AI','App didn’t open? Use your system browser or install or update the app. Return here after approval.','Download app','Device limit reached. Remove an old device in the app.','Try another way to open','Confirm in the app','Approved. Accept the terms to sign in.'],
    ja: ['その他のログイン方法','霜藍 AI アプリでログイン','QRコードを生成中…','霜藍 AI の設定から「スキャン」を選択してください','読み取り済み。承認待ち','ログイン中…','ログインしました','ログインをキャンセルしました','QRコードの期限が切れました','承認がタイムアウトしました','通信エラーです。再試行してください','ログインできません。再試行してください','更新','他のログイン方法に戻る','霜藍 AI を開く','開かない場合は標準ブラウザを使うか、アプリをインストール・更新してください。承認後にこのページに戻ってください。','ダウンロード','端末数の上限です。アプリから古い端末を削除してください。','別の方法で開く','アプリで承認してください','承認済みです。規約に同意してログインしてください。'],
    'zh-Hant':['其他登入方式','使用霜藍 AI 用戶端登入','正在產生 QR 碼…','請開啟霜藍 AI，在設定中選擇「掃描」','已掃描，等待確認','正在登入…','登入成功','已取消登入','QR 碼已過期','授權確認逾時','網路異常，請重試','登入失敗，請重試','重新整理','返回其他登入方式','開啟霜藍 AI','無法開啟？請使用系統瀏覽器，或安裝、更新用戶端。授權後請返回此頁。','下載用戶端','裝置數已達上限，請先移除舊裝置','嘗試其他開啟方式','請在用戶端確認','已授權，請勾選協議完成登入'],
    ko:['다른 로그인 방법','Sunland AI 앱으로 로그인','QR 코드 생성 중…','Sunland AI 설정에서 스캔을 선택하세요','스캔 완료. 승인 대기 중','로그인 중…','로그인 성공','로그인 취소됨','QR 코드 만료','승인 시간 초과','네트워크 오류입니다. 다시 시도하세요','로그인 실패. 다시 시도하세요','새로고침','로그인 방법으로 돌아가기','Sunland AI 열기','열리지 않으면 기본 브라우저를 사용하거나 앱을 설치 또는 업데이트하세요. 승인 후 여기로 돌아오세요.','앱 다운로드','기기 한도에 도달했습니다. 기존 기기를 삭제하세요','다른 방법으로 열기','앱에서 승인하세요','승인되었습니다. 약관에 동의하여 로그인하세요.'],
    es:['Otras formas de acceder','Acceder con Sunland AI','Generando código QR…','Abre Ajustes en Sunland AI y elige Escanear','Escaneado. Esperando aprobación','Accediendo…','Sesión iniciada','Acceso cancelado','Código QR caducado','Se agotó el tiempo de aprobación','Error de red. Inténtalo de nuevo.','No se pudo acceder. Inténtalo de nuevo.','Actualizar','Volver a las opciones','Abrir Sunland AI','Si no se abre, usa el navegador del sistema o instala o actualiza la aplicación. Vuelve aquí tras aprobar.','Descargar aplicación','Límite de dispositivos alcanzado. Elimina uno antiguo en la aplicación.','Probar otra forma de abrir','Confirma en la aplicación','Autorizado. Acepta los términos para iniciar sesión.']
  };
  const api = 'https://api.sunland.dev/v1/session/client';
  window.mountClientLogin = ({modal,agree,start,current,finish,invalidate}) => {
    const box = modal.querySelector('.modal-content');
    let t = labels[window.SiteI18n?.getLanguage()] || labels.zh;
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const loading = {zh:'正在加载…','zh-Hant':'正在載入…',en:'Loading…',ja:'読み込み中…',ko:'불러오는 중…',es:'Cargando…'};
    const loadingText = () => loading[window.SiteI18n?.getLanguage()] || loading.zh;
    const el = (tag,text) => {
      const node = document.createElement(tag);
      if (tag === 'button') node.type = 'button';
      if (text) node.textContent = text;
      return node;
    };
    const providers = el('section'), panel = el('section');
    providers.className = 'client-providers';
    panel.className = 'client-panel';
    for (const node of [providers,panel]) node.dataset.siteI18nIgnore = '';
    const entry = el('button'), icon = el('span'), caption = el('span');
    const names = {zh:'霜蓝 AI','zh-Hant':'霜藍 AI',ja:'霜藍 AI',ko:'선랜드 AI'};
    const labelEntry = () => {
      entry.title = t[1];
      entry.setAttribute('aria-label',t[1]);
      caption.textContent = names[window.SiteI18n?.getLanguage() || 'zh'] || 'Sunland AI';
    };
    icon.className = 'client-phone';
    icon.setAttribute('aria-hidden','true');
    labelEntry();
    entry.append(icon,caption);
    providers.append(el('span',t[0]),entry);
    const status = el('p'), image = el('img'), clock = el('div'), links = el('div');
    status.setAttribute('role','status');
    image.alt = t[1];
    const back = el('button',t[13]), retry = el('button',t[12]), launch = el('button',t[1]);
    const agreement = agree.closest('label');
    const anchor = document.createComment('agreement');
    agreement.before(anchor);
    panel.append(status,image,clock,links,launch,retry,back);
    panel.hidden = true;
    box.append(providers,panel);
    let flow, attempt, wasHidden;
    const active = f => f === flow && current(attempt);
    const clear = () => {
      retry.hidden = true;
      image.hidden = true;
      image.removeAttribute('src');
      links.replaceChildren();
      clock.textContent = '';
    };
    function stop(cancel = true) {
      const f = flow;
      flow = null;
      clear();
      if (!f) return;
      clearInterval(f.timer);
      f.controller?.abort();
      if (cancel && f.id) send(f,'cancel').catch(()=>{});
    }
    function end(index) {
      stop(index !== 6);
      status.textContent = index === 'frequency' ? window.SunlandWebDevices.text('frequency') : t[index];
      retry.hidden = index === 6;
      back.disabled = index === 6;
    }
    async function send(f,action) {
      const cancel = action === 'cancel';
      const controller = new AbortController();
      if (!cancel) f.controller = controller;
      const timeout = setTimeout(()=>controller.abort(),action === 'watch' ? 26000 : 12000);
      try {
        const response = await fetch(api,{...f.options,method:'POST',cache:'no-store',keepalive:cancel,
          headers:{...f.options.headers,'Content-Type':'application/json'},signal:controller.signal,
          body:JSON.stringify({action,id:f.id,proof:f.proof,known:f.known})});
        const data = await response.json();
        if (!response.ok) {
          const index = data.error === 'DEVICE_FREQUENCY' && window.SunlandWebDevices ? 'frequency'
            : data.error === 'DEVICE_LIMIT' ? 17 : response.status >= 500 ? 10 : 11;
          throw Object.assign(new Error(),{index});
        }
        return data;
      } finally { clearTimeout(timeout); }
    }
    function show(f,data) {
      clearInterval(f.timer);
      f.known = data.state;
      if (data.state === 'approved') {
        clear();
        status.textContent = t[t.length-1];
      } else if (data.state === 'scanned') {
        clear();
        status.textContent = t[mobile?19:4];
      } else if (data.state === 'waiting') {
        status.textContent = t[mobile?15:3];
        if (mobile) {
          const open = el('a',t[14]), alternate = el('a',t[18]), download = el('a',t[16]);
          // Safari keeps same-domain HTTPS links in the browser. Use the app's
          // registered scheme for iOS and leave HTTPS available as a fallback.
          const scheme = 'sunland://client-login#'+f.id;
          const https = ios ? alternate : open;
          https.href = f.link;
          https.target = download.target = '_blank';
          https.rel = download.rel = 'noopener noreferrer';
          (ios ? open : alternate).href = scheme;
          download.href = 'https://sunland.dev/download.html';
          links.replaceChildren(open,alternate,download);
        } else {
          image.src = f.image;
          image.hidden = retry.hidden = false;
        }
      } else return end(({cancelled:7,expired:8,timeout:9})[data.state] || 11);
      const until = Date.now()+data.remaining;
      const tick = () => {
        const seconds = Math.ceil((until-Date.now())/1000);
        if (seconds <= 0) {
          if (f.known === 'approved') return end(9);
          clearInterval(f.timer);
          clear();
          status.textContent = t[f.known === 'waiting'?8:9];
          // Reconcile an in-flight scan at the boundary before allowing refresh.
          if (!document.hidden) f.controller?.abort();
        } else clock.textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      };
      f.timer = setInterval(tick,250);
      tick();
    }
    async function watch(f) {
      if (f.running || f.claiming || document.hidden || !active(f)) return;
      const epoch = f.watchEpoch;
      const watching = () => epoch === f.watchEpoch && active(f) && !document.hidden;
      f.running = true;
      try {
        while (watching()) {
          let data;
          try { data = await send(f,'watch'); }
          catch (error) {
            if (!watching()) return;
            if (!error.index && !f.retried) { f.retried=true; continue; }
            throw error;
          }
          if (!watching()) return;
          f.retried = false;
          if (data.state !== 'approved') { show(f,data); continue; }
          if (document.hidden) return;
          clearInterval(f.timer);
          clear();
          if (!agree.checked) { show(f,data); return; }
          agreement.hidden = true;
          status.textContent = t[5];
          back.disabled = true;
          f.claiming = true;
          const ok = await window.SunlandWebSession.serialize(async () => {
            if (!active(f) || !agree.checked) return false;
            const issued = await send(f,'claim');
            if (!issued.token || !issued.session_id) return false;
            return finish(issued,attempt);
          },AbortSignal.timeout(15000));
          if (flow === f) end(ok?6:11);
          return;
        }
        if (flow === f && !active(f)) end(7);
      } catch (error) { if (flow === f) end(error.index || 10); }
      finally {
        if (epoch !== f.watchEpoch) return;
        f.running = false;
        if (flow === f && !active(f)) end(7);
      }
    }
    async function begin() {
      if ((mobile && !agree.checked) || flow) return;
      const f = flow = {watchEpoch:0};
      launch.hidden = retry.hidden = true;
      agreement.hidden = mobile;
      status.textContent = mobile ? loadingText() : t[2];
      try {
        f.proof = Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
        f.options = await window.SunlandWebSession.loginOptions();
        if (!active(f)) { if (flow === f) end(7); return; }
        if (!f.options.headers?.['X-Sunland-Device']) return end(11);
        const data = await send(f,'create');
        Object.assign(f,{id:data.id,link:data.link,image:data.image});
        if (!active(f)) { send(f,'cancel').catch(()=>{}); if (flow === f) end(7); return; }
        if (!/^[a-f0-9]{64}$/.test(f.id) || f.link !== 'https://sunland.dev/client-login#'+f.id ||
            !f.image?.startsWith('data:image/gif;base64,')) return end(11);
        show(f,data);
        // Try once per explicit login action. Never relaunch on watch or resume.
        if (ios && active(f) && !document.hidden && f.known === 'waiting') {
          links.firstElementChild.click();
        }
        watch(f);
      } catch (error) { if (flow === f) end(error.index || 10); }
    }
    window.addEventListener('site-language-change',()=>{
      const next = labels[window.SiteI18n?.getLanguage()] || labels.zh;
      for (const node of [providers.firstChild,back,retry,launch,status,...links.children]) {
        const i = t.indexOf(node.textContent);
        if (i >= 0) node.textContent = next[i];
      }
      if (mobile && flow && !flow.id) status.textContent = loadingText();
      t = next;
      labelEntry();
      image.alt = t[1];
    });
    entry.onclick = () => {
      attempt = start();
      if (!attempt) return;
      wasHidden = agreement.hidden;
      panel.insertBefore(agreement,launch);
      box.classList.add('client-active');
      panel.hidden = false;
      agreement.hidden = launch.hidden = false;
      launch.disabled = !agree.checked;
      retry.hidden = true;
      status.textContent = '';
      clear();
      if (!mobile || agree.checked) begin();
    };
    agree.addEventListener('change',()=>{
      launch.disabled = !agree.checked;
      if (agree.checked && flow?.known === 'approved') watch(flow);
    });
    launch.onclick = begin;
    retry.onclick = () => {
      if (flow && flow.known !== 'waiting') return;
      stop();
      begin();
    };
    back.onclick = () => {
      stop();
      invalidate();
      anchor.after(agreement);
      agreement.hidden = wasHidden;
      panel.hidden = true;
      box.classList.remove('client-active');
      entry.focus();
    };
    document.addEventListener('visibilitychange',()=>{
      if (!flow?.id || flow.claiming) return;
      if (document.hidden) {
        // A suspended WebKit fetch may complete after the tab becomes visible.
        // Drop that result and read authoritative state on return.
        flow.watchEpoch++;
        flow.running = false;
        flow.controller?.abort();
      } else watch(flow);
    });
    window.addEventListener('storage',()=>{
      if (flow && !active(flow)) end(7);
    });
    window.addEventListener('pagehide',()=>{ if (!panel.hidden) { invalidate(); end(7); } });
    return () => stop();
  };
})();
