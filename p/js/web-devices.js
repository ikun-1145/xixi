(function (global) {
  'use strict';
  const copy = {
    title: ['登录设备', '登入裝置', 'Signed-in devices', 'ログイン中の端末', '로그인한 기기', 'Dispositivos conectados'],
    full: ['设备已满，请移除一台设备后继续登录。', '裝置已滿，請移除一部裝置後繼續登入。', 'Device limit reached. Remove a device to continue signing in.', '端末の上限に達しました。端末を削除してログインを続けてください。', '기기 한도에 도달했습니다. 기기를 제거한 후 로그인을 계속하세요.', 'Has alcanzado el límite de dispositivos. Elimina uno para seguir iniciando sesión.'],
    fullAgain: ['登录设备名额再次用满，请等待名额空出后重试。', '登入裝置名額再次用滿，請等待名額空出後重試。', 'All device slots are taken again. Try again when a slot opens.', '端末の上限に再び達しました。空きが出てからお試しください。', '기기 한도에 다시 도달했습니다. 자리가 생기면 다시 시도하세요.', 'Todas las plazas de dispositivos se han ocupado de nuevo. Reinténtalo cuando se libere una.'],
    frequency: ['添加设备过于频繁，请稍后再试。', '新增裝置過於頻繁，請稍後再試。', 'Devices were added too frequently. Try again later.', '端末の追加が多すぎます。しばらくしてからお試しください。', '기기를 너무 자주 추가했습니다. 잠시 후 다시 시도하세요.', 'Has añadido dispositivos con demasiada frecuencia. Inténtalo más tarde.'],
    empty: ['没有其他登录设备。', '沒有其他登入裝置。', 'No other signed-in devices.', 'ほかにログイン中の端末はありません。', '다른 로그인 기기가 없습니다.', 'No hay otros dispositivos conectados.'],
    error: ['暂时无法管理设备，请稍后重试。', '暫時無法管理裝置，請稍後再試。', 'Unable to manage devices. Try again later.', '端末を管理できません。しばらくしてからお試しください。', '기기를 관리할 수 없습니다. 잠시 후 다시 시도하세요.', 'No se pueden gestionar los dispositivos. Inténtalo más tarde.'],
    expired: ['设备验证已失效，请重新登录。', '裝置驗證已失效，請重新登入。', 'Device verification expired. Sign in again.', '端末の確認期限が切れました。再度ログインしてください。', '기기 확인이 만료되었습니다. 다시 로그인하세요.', 'La verificación del dispositivo ha caducado. Vuelve a iniciar sesión.'],
    current: ['当前设备', '目前裝置', 'This device', 'この端末', '현재 기기', 'Este dispositivo'],
    browser: ['网页浏览器', '網頁瀏覽器', 'Web browser', 'ウェブブラウザ', '웹 브라우저', 'Navegador web'],
    mobile: ['移动客户端', '行動版應用程式', 'Mobile app', 'モバイルアプリ', '모바일 앱', 'Aplicación móvil'],
    remove: ['移除', '移除', 'Remove', '削除', '제거', 'Eliminar'],
    confirm: ['确定移除此设备并撤销它的登录？', '確定移除此裝置並撤銷其登入？', 'Remove this device and revoke its sign-in?', 'この端末を削除してログインを取り消しますか？', '이 기기를 제거하고 로그인을 취소할까요?', '¿Eliminar este dispositivo y revocar su sesión?'],
    proceed: ['继续登录', '繼續登入', 'Continue signing in', 'ログインを続ける', '로그인 계속', 'Continuar'],
    close: ['关闭', '關閉', 'Close', '閉じる', '닫기', 'Cerrar'],
    reload: ['刷新', '重新整理', 'Refresh', '更新', '새로 고침', 'Actualizar'],
    loading: ['正在加载…', '載入中…', 'Loading…', '読み込み中…', '불러오는 중…', 'Cargando…'],
    logoutError: ['已退出此网页，但暂时无法确认服务器会话已撤销。', '已登出此網頁，但暫時無法確認伺服器工作階段已撤銷。', 'Signed out here, but server session revocation could not be confirmed.', 'このページからはログアウトしましたが、サーバーのセッション失効を確認できませんでした。', '이 웹페이지에서 로그아웃했지만 서버 세션 취소를 확인할 수 없습니다.', 'Has cerrado sesión aquí, pero no se pudo confirmar la revocación en el servidor.'],
  };
  const language = () => global.SiteI18n?.getLanguage?.() || 'zh';
  const text = key => copy[key][['zh', 'zh-Hant', 'en', 'ja', 'ko', 'es'].indexOf(language())] || copy[key][0];

  function open({ value, conflict, isCurrent, onComplete, onCurrentRemoved }) {
    const session = global.SunlandWebSession;
    const doc = global.document;
    const dialog = doc.createElement('dialog');
    dialog.className = 'web-devices-dialog';
    dialog.setAttribute('data-site-i18n-ignore', '');
    const title = doc.createElement('h2');
    title.id = 'web-devices-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const list = doc.createElement('ul');
    const footer = doc.createElement('div');
    dialog.append(title, status, list, footer);
    let rows = conflict?.devices || [], gone = false, busy = false, canProceed = false;
    let message = conflict ? 'full' : 'loading';
    const current = () => !gone && isCurrent();

    function button(label, action, disabled = false) {
      const item = doc.createElement('button');
      item.type = 'button';
      item.textContent = text(label);
      item.disabled = disabled;
      item.onclick = action;
      return item;
    }

    function render() {
      title.textContent = text('title');
      status.textContent = message ? text(message) : '';
      list.replaceChildren();
      for (const device of rows) {
        if (!device || typeof device.id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(device.id)) continue;
        const label = doc.createElement('span');
        const registered = new Date(device.registered_at);
        const time = Number.isNaN(registered.valueOf()) ? '' : registered.toLocaleString(language());
        label.textContent = [text(device.platform === 'web-v1' ? 'browser' : 'mobile'),
          device.current === true ? text('current') : '', time].filter(Boolean).join(' · ');
        const row = doc.createElement('li');
        row.append(label);
        if (!conflict || !canProceed) {
          row.append(button('remove', () => {
            if (global.confirm(text('confirm'))) void send('remove', device);
          }, busy));
        }
        list.append(row);
      }
      footer.replaceChildren(button('close', () => dialog.close(), busy));
      if (!conflict) footer.prepend(button('reload', () => void send('list'), busy));
      if (conflict && canProceed) footer.prepend(button('proceed', () => void send('complete'), busy));
    }

    async function send(action, device) {
      if (!current() || busy) return;
      busy = true;
      message = 'loading';
      render();
      try {
        const result = await session.devices(action, { value, grant: conflict?.grant, id: device?.id, isCurrent: current, onComplete });
        if (action === 'complete' && result === true) { dialog.close(); return; }
        if (!current()) { dialog.close(); return; }
        if (action === 'complete') { message = 'error'; return; }
        if (action === 'remove' && device.current === true && onCurrentRemoved) {
          await onCurrentRemoved();
          dialog.close();
          return;
        }
        rows = result;
        if (conflict && action === 'remove') canProceed = true;
        message = rows.length ? null : 'empty';
      } catch (error) {
        if (!current()) { dialog.close(); return; }
        if (error.payload) {
          rows = error.payload.devices;
          message = canProceed ? 'fullAgain' : 'full';
        } else if (error.status === 401 || error.status === 403) {
          rows = [];
          canProceed = false;
          message = 'expired';
        } else {
          message = error.status === 429 ? 'frequency' : 'error';
        }
      } finally { busy = false; if (!gone) render(); }
    }

    function onStorage(event) {
      if ((event.key === 'token' || event.key === null) && !current()) dialog.close();
    }
    dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
    dialog.addEventListener('close', () => {
      gone = true;
      dialog.remove();
      global.removeEventListener('site-language-change', render);
      global.removeEventListener('storage', onStorage);
    }, { once: true });
    global.addEventListener('site-language-change', render);
    global.addEventListener('storage', onStorage);
    doc.body.append(dialog);
    render();
    dialog.showModal();
    if (!conflict) void send('list');
  }

  global.SunlandWebDevices = Object.freeze({ open, text });
})(globalThis);
