(function (global) {
  'use strict';
  const API = 'https://api.sunland.dev';
  const cool = new Map();
  const sendPurposes = ['login','bind','change','reauth','delete-reauth'];
  const messages = {
    CONSENT_REQUIRED:'请分别确认两项授权后再继续', REGISTRATION_REQUIRED:'请先选择注册新账号',
    REGISTRATION_DISABLED:'暂未开放手机号新用户注册', CANARY_LIMITED:'本次短信验收额度已用完', CANARY_DENIED:'当前号码不在短信验收范围', RELEASE_CONFIG:'手机号发布配置暂不可用',
    INVALID_REQUEST:'请检查手机号和6位验证码', BUSY:'正在处理…', SESSION_CHANGED:'登录状态已变化，请重新进行安全验证',
    UNAUTHORIZED:'登录已失效，请重新登录', ACCOUNT_NOT_ACTIVE:'账号正在注销或已注销，无法登录', ACCOUNT_BANNED:'当前账号无法登录',
    SMS_DISABLED:'手机号认证暂未启用', IDENTITY_DISABLED:'手机号认证暂未启用', CAPTCHA_FAILED:'人机验证未完成，请重试',
    REAUTH_INVALID:'安全验证已失效，请重新验证', REAUTH_REQUIRED:'请先完成安全验证', PHONE_CONFLICT:'该手机号已绑定其他账号，请使用其他号码',
    EMAIL_CONFLICT:'该邮箱已注册，请使用其他邮箱', EMAIL_ALREADY_BOUND:'账号已绑定邮箱，请刷新绑定状态', PHONE_ALREADY_BOUND:'请刷新手机号状态后重试', PHONE_NOT_BOUND:'请刷新手机号状态后重试',
    ALTERNATIVE_LOGIN_REQUIRED:'请先验证其他可用登录方式', OPERATION_CONFLICT:'操作状态已变化，请刷新后重新验证',
    CHALLENGE_INVALID:'验证码错误或已过期，请重新获取', CHALLENGE_EXPIRED:'验证码已过期，请重新获取',
    CHALLENGE_USED:'验证码已使用，请重新获取', CHALLENGE_PENDING:'发送仍在处理中，请稍后再验证', CODE_INVALID:'验证码错误或已过期，请重新获取',
    RATE_LIMITED:'请求过于频繁，请稍后再试', PROVIDER_RATE_LIMITED:'请求过于频繁，请稍后再试',
    BUDGET_EXCEEDED:'短信服务已达费用上限，请稍后再试', TIMEOUT:'请求超时，请重新获取验证码或刷新状态',
    PROVIDER_AUTH:'认证服务暂时不可用，请稍后再试', PROVIDER_CONFIG:'认证服务暂时不可用，请稍后再试',
    NETWORK:'网络连接失败，请检查网络后重试', SERVICE_UNAVAILABLE:'认证服务暂时不可用，请稍后再试',
    SEND_UNCERTAIN:'发送状态未知，请勿重复发送；收到验证码后可尝试验证，未必能通过',
    VERIFY_UNCERTAIN:'验证结果未知，请先检查登录状态，勿重复发送短信',
  };
  const text = source => global.SiteI18n?.translate?.(source) || source;
  const recoveryMessages = {
    SEND_UNCERTAIN:{'zh-Hant':'傳送狀態未知，請勿重複傳送；收到驗證碼後可嘗試驗證，但不一定通過',en:'Send status is unknown. Do not resend. If a code arrives, you may try it, but it may not be accepted.',ja:'送信状況は不明です。再送しないでください。コードが届いた場合は試せますが、認証できない場合があります。',ko:'전송 상태를 알 수 없습니다. 다시 보내지 마세요. 코드가 도착하면 시도할 수 있지만 인증되지 않을 수 있습니다.',es:'El estado del envío es desconocido. No lo repitas. Puedes probar el código si llega, pero podría no aceptarse.'},
    VERIFY_UNCERTAIN:{'zh-Hant':'驗證結果未知，請先檢查登入狀態，勿重複傳送簡訊',en:'Verification status is unknown. Check your login status and do not resend.',ja:'認証結果を確認できません。ログイン状態を確認し、再送しないでください。',ko:'인증 결과를 알 수 없습니다. 로그인 상태를 확인하고 다시 보내지 마세요.',es:'El resultado de verificación es desconocido. Comprueba tu sesión y no vuelvas a enviar el mensaje.'},
    CHALLENGE_PENDING:{'zh-Hant':'傳送仍在處理中，請稍後再驗證',en:'The request is still processing. Try verification again later.',ja:'送信処理中です。しばらくしてから認証してください。',ko:'전송을 처리 중입니다. 잠시 후 다시 인증하세요.',es:'El envío sigue procesándose. Intenta verificarlo más tarde.'},
  };
  const errorText = error => recoveryMessages[error?.code]?.[global.SiteI18n?.getLanguage?.()] || text(messages[error?.code] || messages.SERVICE_UNAVAILABLE);
  function failure(code) { const error = new Error(messages[code] || messages.SERVICE_UNAVAILABLE); error.code = code; return error; }
  function normalizePhone(value) {
    const local = typeof value === 'string' ? value.trim().replace(/^\+86/, '') : '';
    if (!/^1[3-9]\d{9}$/.test(local)) throw failure('INVALID_REQUEST');
    return local;
  }
  function rememberCooldown(phone, seconds) {
    const key=normalizePhone(phone);
    if (Number.isInteger(seconds) && seconds>=0 && seconds<=600) cool.set(key, Math.max(cool.get(key)||0,Date.now()+seconds*1000));
  }
  function cooldown(phone) { try { return Math.max(0,Math.ceil(((cool.get(normalizePhone(phone))||0)-Date.now())/1000)); } catch { return 0; } }
  let turnstileLoading, geetestLoading;
  function loadScript(src, ready, kind) {
    if (ready()) return Promise.resolve();
    if (kind === 'turnstile' && turnstileLoading) return turnstileLoading;
    if (kind === 'geetest' && geetestLoading) return geetestLoading;
    const promise=new Promise((resolve,reject)=>{
      const script=global.document.createElement('script'); const timer=global.setTimeout(()=>done(false),12000);
      function done(ok) {global.clearTimeout(timer);script.onload=script.onerror=null;if(ok && ready())resolve();else{script.remove();reject(failure('CAPTCHA_FAILED'));}}
      script.src=src;script.async=true;script.onload=()=>done(true);script.onerror=()=>done(false);global.document.head.appendChild(script);
    });
    if(kind==='turnstile')turnstileLoading=promise;else geetestLoading=promise;
    promise.catch(()=>{if(kind==='turnstile')turnstileLoading=null;else geetestLoading=null;});
    return promise;
  }
  async function runTurnstile(action,{signal}={}) {
    const sitekey=global.document.querySelector('meta[name="sunland-turnstile-sitekey"]')?.content?.trim();
    if (!sitekey) throw failure('SMS_DISABLED');
    await loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',()=>typeof global.turnstile?.render==='function','turnstile');
    if(signal?.aborted)throw failure('SESSION_CHANGED');
    const host=global.document.createElement('div');host.className='phone-captcha';host.setAttribute('role','dialog');host.setAttribute('aria-label',text('安全验证'));host.setAttribute('aria-modal','true');
    const target=global.document.createElement('div'),close=global.document.createElement('button');close.type='button';close.textContent=text('取消');host.append(target,close);(global.document.querySelector('dialog[open]') || global.document.body).appendChild(host);
    const focus=global.document.activeElement;let widget;
    try{return await new Promise((resolve,reject)=>{
      const timer=global.setTimeout(()=>finish('CAPTCHA_FAILED'),120000);
      function abort(){finish('SESSION_CHANGED');}
      function finish(code,token){global.clearTimeout(timer);signal?.removeEventListener('abort',abort);if(code)reject(failure(code));else resolve(token);}
      signal?.addEventListener('abort',abort,{once:true});close.onclick=()=>finish('CAPTCHA_FAILED');close.focus();
      try{widget=global.turnstile.render(target,{sitekey,action,theme:'auto',size:'flexible','response-field':false,
        callback:token=>typeof token==='string'&&token.length>0&&token.length<=2048?finish(null,token):finish('CAPTCHA_FAILED'),
        'error-callback':()=>finish('CAPTCHA_FAILED'),'expired-callback':()=>finish('CAPTCHA_FAILED'),'timeout-callback':()=>finish('CAPTCHA_FAILED')});}
      catch{finish('CAPTCHA_FAILED');}
    });}finally{try{if(widget!==undefined)global.turnstile.remove(widget);}catch{}host.remove();focus?.focus?.();}
  }
  async function runEmailCaptcha({signal}={}) {
    await loadScript('https://static.geetest.com/v4/gt4.js',()=>typeof global.initGeetest4==='function','geetest');
    if(signal?.aborted)throw failure('SESSION_CHANGED');
    let widget, settled=false;
    try{return await new Promise((resolve,reject)=>{
      const timer=global.setTimeout(()=>finish('CAPTCHA_FAILED'),120000);
      function abort(){finish('SESSION_CHANGED');}
      function finish(code,value){if(settled)return;settled=true;global.clearTimeout(timer);signal?.removeEventListener('abort',abort);code?reject(failure(code)):resolve(value);}
      signal?.addEventListener('abort',abort,{once:true});
      try{global.initGeetest4({captchaId:'ad3a8126afe716ccd4541f35d428071e',product:'bind'},obj=>{
        if(settled||signal?.aborted){obj.destroy?.();return;}
        widget=obj;obj.onSuccess(()=>finish(null,JSON.stringify(obj.getValidate())));obj.onError(()=>finish('CAPTCHA_FAILED'));obj.onClose?.(()=>finish('CAPTCHA_FAILED'));obj.onReady(()=>{if(!settled&&!signal?.aborted)obj.showCaptcha();});
      });}catch{finish('CAPTCHA_FAILED');}
    });}finally{widget?.destroy?.();}
  }
  function decode(token) {try {let p=String(token).split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(global.atob(p.padEnd(Math.ceil(p.length/4)*4,'=')));}catch{return null;}}
  function createClient({getToken=()=>global.localStorage.getItem('token'),fetchImpl=(...args)=>global.fetch(...args),timeoutMs=12000,sendTimeoutMs=20000,captcha=(_action, options)=>runEmailCaptcha(options),emailCaptcha=runEmailCaptcha}={}) {
    let epoch=0, sending=false;const controllers=new Set();
    const pendingKey='sunland.phone.pending.v1';
    // The handle is deliberately independent of phone, OTP, tokens and CAPTCHA.
    // It is retained across reload/cancel, and an uncertain send never retries.
    function pending() {
      let value;
      try { value=global.sessionStorage.getItem(pendingKey); } catch { throw failure('SERVICE_UNAVAILABLE'); }
      if(value===null)return null;
      try {
        const p=JSON.parse(value);
        if(!p||p.version!==1||typeof p.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p.id)||
          !sendPurposes.includes(p.purpose)||!Number.isSafeInteger(p.expiresAt)||p.expiresAt<0||
          (p.action!==undefined && !(p.purpose==='reauth' && p.action==='bind-email'))||
          (p.operationId!==undefined && (p.purpose!=='login'||typeof p.operationId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p.operationId)))||
          (p.verificationStarted!==undefined && (p.verificationStarted!==true || !p.operationId)))throw Error();
        return p;
      } catch { throw failure('SERVICE_UNAVAILABLE'); }
    }
    function rememberPending(id,purpose,operationId,action) {
      // Multiple clients in the same tab can finish CAPTCHA concurrently.
      if(pending())throw failure('SEND_UNCERTAIN');
      const value=JSON.stringify({version:1,id,purpose,expiresAt:Date.now()+300000,...(operationId?{operationId}: {}),...(action?{action}:{})});
      try {global.sessionStorage.setItem(pendingKey,value);if(global.sessionStorage.getItem(pendingKey)!==value)throw Error();}
      catch {throw failure('SERVICE_UNAVAILABLE');}
    }
    function clearPending(id) {
      try {if(pending()?.id===id)global.sessionStorage.removeItem(pendingKey);} catch { /* fail closed on future sends */ }
    }
    function recovery(purpose, action) {
      const p=pending();
      if(!p||p.purpose!==purpose||p.action!==action)return null;
      return {challenge_id:p.id,expires_in:Math.max(0,Math.floor((p.expiresAt-Date.now())/1000)),
        expired:p.expiresAt<=Date.now(),review_after:p.expiresAt+300000,operation_id:p.operationId||null,verification_started:p.verificationStarted===true};
    }
    function pendingRecovery() {
      const p=pending();
      return p ? { purpose:p.purpose, ...recovery(p.purpose,p.action) } : null;
    }
    function acknowledgeReviewed(purpose,reviewed) {
      const p=pending();
      // Explicit human review is required; the server lock/quarantine remains authoritative.
      if(!p||p.purpose!==purpose||reviewed!==true||Date.now()<p.expiresAt+300000)throw failure('INVALID_REQUEST');
      try {global.sessionStorage.removeItem(pendingKey);}catch{throw failure('SERVICE_UNAVAILABLE');}
    }
    const capture=()=>({token:getToken(),epoch});
    const current=s=>s.epoch===epoch&&s.token===getToken();
    const assert=s=>{if(!current(s))throw failure('SESSION_CHANGED');};
    function cancel(){epoch++;for(const controller of controllers)controller.abort();controllers.clear();}
    async function request(path,input,{auth=true,snapshot=capture(),deadlineMs=timeoutMs,issueSession=false}={}) {
      assert(snapshot);if(auth&&!snapshot.token)throw failure('UNAUTHORIZED');
      const controller=new global.AbortController();controllers.add(controller);let timer;
      try {
        const result=await Promise.race([(async()=>{
          const options = issueSession ? await global.SunlandWebSession?.loginOptions(fetchImpl) : null;
          assert(snapshot);
          const res=await fetchImpl(API+path,{method:'POST',credentials:options?.credentials ?? 'omit',redirect:'error',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+snapshot.token}:global.loginConsentHeaders?.()),...options?.headers},body:JSON.stringify(input),signal:controller.signal});
          const data=await res.json();
          if (issueSession && !current(snapshot)) await global.SunlandWebSession?.revokeIssued(data);
          assert(snapshot);
          if (issueSession && res.status === 409 && global.SunlandWebSession?.conflict(data)) return data;
          if (issueSession && res.status === 429 && data?.error === 'DEVICE_FREQUENCY') throw Object.assign(failure('RATE_LIMITED'), { deviceFrequency: true });
          if(!res.ok){const code=Object.hasOwn(messages,data?.code)?data.code:res.status===401?'UNAUTHORIZED':'SERVICE_UNAVAILABLE';throw Object.assign(failure(code),{status:res.status, rejected:data?.success===false});}
          if(!data||typeof data!=='object'||Array.isArray(data))throw failure('SERVICE_UNAVAILABLE');
          return data;
        })(),new Promise((_,reject)=>{timer=global.setTimeout(()=>{controller.abort();reject(failure('TIMEOUT'));},deadlineMs);})]);
        assert(snapshot);return result;
      }catch(error){assert(snapshot);if(error?.code&&Object.hasOwn(messages,error.code))throw error;throw failure('NETWORK');}
      finally{global.clearTimeout(timer);controllers.delete(controller);}
    }
    async function send(phone,purpose,reauth_token,registration,action) {
      phone=normalizePhone(phone);
      if(!sendPurposes.includes(purpose)||(action!==undefined && !(purpose==='reauth' && action==='bind-email')))throw failure('INVALID_REQUEST');
      if(registration && (purpose!=='login'||typeof registration.email!=='string'||!/^\S+@\S+\.\S+$/.test(registration.email)||registration.email.length>254||typeof registration.operation_id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(registration.operation_id)))throw failure('INVALID_REQUEST');
      if(sending)throw failure('BUSY');if(pending())throw failure('SEND_UNCERTAIN');if(cooldown(phone)>0)throw failure('RATE_LIMITED');sending=true;
      const snapshot=capture(),controller=new global.AbortController();controllers.add(controller);
      try{
        const geetest_token=await captcha('phone_'+purpose,{signal:controller.signal});assert(snapshot);
        if(typeof geetest_token!=='string'||!geetest_token.length||geetest_token.length>4096)throw failure('CAPTCHA_FAILED');
        if(purpose!=='login'&&!snapshot.token)throw failure('UNAUTHORIZED');
        const challenge_id=global.crypto.randomUUID();
        rememberPending(challenge_id,purpose,registration?.operation_id,action);
        let r;
        try {
          r=await request('/v1/phone/send-code',{phone,purpose,geetest_token,challenge_id,...(action?{action}:{}),...(reauth_token?{reauth_token}:{}),...(registration?{email:registration.email,operation_id:registration.operation_id}:{})},{auth:purpose!=='login',snapshot,deadlineMs:sendTimeoutMs});
          if(r.success!==true||r.challenge_id!==challenge_id||!Number.isInteger(r.retry_after)||r.retry_after<0||r.retry_after>600||!Number.isInteger(r.expires_in)||r.expires_in<0||r.expires_in>300)throw failure('SERVICE_UNAVAILABLE');
        } catch(error) {
          if(error?.code==='SESSION_CHANGED')throw error;
          if(!registration && error?.status===429 && ['RATE_LIMITED','BUDGET_EXCEEDED','CANARY_LIMITED'].includes(error.code)) {
            clearPending(challenge_id);rememberCooldown(phone,60);throw failure('RATE_LIMITED');
          }
          // Legacy registration can have a pending operation even on a throttle.
          // An unexpected HTTP status or incomplete provider denial is ambiguous.
          if (['RATE_LIMITED','BUDGET_EXCEEDED','CANARY_LIMITED'].includes(error?.code) ||
              (error?.code==='PROVIDER_RATE_LIMITED' && (!error.rejected || error.status!==429))) {
            throw failure('SEND_UNCERTAIN');
          }
          // These ingress/admission failures are established before any paid reservation.
          if(['CONSENT_REQUIRED','REGISTRATION_REQUIRED','IDENTITY_DISABLED','CAPTCHA_FAILED','CANARY_DENIED','RELEASE_CONFIG',
              'REAUTH_REQUIRED','REAUTH_INVALID'].includes(error?.code)) {
            clearPending(challenge_id);throw error;
          }
          if (['PROVIDER_AUTH','PROVIDER_CONFIG','PROVIDER_RATE_LIMITED'].includes(error?.code)) {
            clearPending(challenge_id);rememberCooldown(phone,600);throw error;
          }
          throw failure('SEND_UNCERTAIN');
        }
        rememberCooldown(phone,r.retry_after);return r;
      }finally{sending=false;controllers.delete(controller);}
    }
    return {capture,current,cancel,send,recovery,pendingRecovery,acknowledgeReviewed,
      sendBindEmailReauth:phone=>send(phone,'reauth',undefined,undefined,'bind-email'),
      async status(){const r=await request('/v1/phone/status',{});
        if(typeof r.bound!=='boolean'||typeof r.has_email!=='boolean'||
          (r.bound ? typeof r.phone!=='string'||!/^\+86 \*{7}\d{4}$/.test(r.phone) : r.phone!==null)||
          (Object.hasOwn(r,'email') && (r.has_email ? typeof r.email!=='string'||!/^\S+@\S+\.\S+$/.test(r.email)||r.email.length>254 : r.email!==null)))throw failure('SERVICE_UNAVAILABLE');
        return r;},
      async refreshSession(){const snapshot=capture();const before=decode(snapshot.token);
        const sessions = global.SunlandWebSession;
        const r = sessions?.sessionId(snapshot.token)
          ? (await sessions.renew(snapshot.token, { isCurrent: () => current(snapshot), fetchImpl })).data
          : await request('/refresh',{}, {snapshot});
        assert(snapshot);
        if(!r?.user?.id||r.user.id!==(before?.id||before?.sub)||decode(r.token)?.id!==r.user.id)throw failure('UNAUTHORIZED');
        global.localStorage.setItem('token',r.token);
        let old={};try{old=JSON.parse(global.localStorage.getItem('user')||'{}');}catch{}
        global.localStorage.setItem('user',JSON.stringify({...((old?.id===r.user.id)?old:{}),...r.user}));
        cancel();global.SunlandDatabaseToken?.clear?.();global.dispatchEvent(new global.CustomEvent('phone-auth-session-refresh'));return r.user;},
      async deletionIdentity(){const r=await request('/v1/account-delete/identity',{});
        const userId=decode(getToken())?.id || decode(getToken())?.sub;
        if(typeof r.user_id!=='string'||r.user_id!==userId||r.identity_status!=='active'||typeof r.is_banned!=='boolean'||
          !(r.email===null||r.email===undefined||typeof r.email==='string'))throw failure('UNAUTHORIZED');
        return r;},
      async authorizeDelete(reauth_token, operation_id=global.crypto.randomUUID()){if(typeof reauth_token!=='string'||!/^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/.test(reauth_token))throw failure('INVALID_REQUEST');const r=await request('/v1/phone/delete-authorize',{reauth_token,operation_id});
        if(r.ok!==true||typeof r.deletion_job_id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(r.deletion_job_id)||
          typeof r.deletion_token!=='string'||!/^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/.test(r.deletion_token)||r.expires_in!==600)throw failure('SERVICE_UNAVAILABLE');
        return r;},
      async login(phone,challenge_id,code){try{return await request('/v1/phone/verify-code',{phone:normalizePhone(phone),challenge_id,code,operation_id:global.crypto.randomUUID()},{auth:false,issueSession:true});}catch(error){if(['NETWORK','TIMEOUT','SERVICE_UNAVAILABLE'].includes(error.code))throw failure('VERIFY_UNCERTAIN');throw error;}},
      async unifiedVerify(phone,challenge_id,code,operation_id,proof){
        try{return await request('/v1/phone/unified/verify',{phone:'+86'+normalizePhone(phone),challenge_id,code,operation_id,proof},{auth:false,issueSession:true});}
        catch(error){if(['NETWORK','TIMEOUT','SERVICE_UNAVAILABLE'].includes(error.code))throw failure('VERIFY_UNCERTAIN');throw error;}
      },
      async unifiedEmailSend(phone,challenge_id,operation_id,proof,email){
        return request('/v1/phone/unified/email/send',{phone:'+86'+normalizePhone(phone),challenge_id,operation_id,proof,email},{auth:false});
      },
      async unifiedRegister(phone,challenge_id,operation_id,proof,email,email_code){
        try{return await request('/v1/phone/unified/register',{phone:'+86'+normalizePhone(phone),challenge_id,operation_id,proof,email,email_code},{auth:false,issueSession:true});}
        catch(error){if(['NETWORK','TIMEOUT','SERVICE_UNAVAILABLE'].includes(error.code))throw failure('VERIFY_UNCERTAIN');throw error;}
      },
      async unifiedRegisterPhone(phone,challenge_id,operation_id,proof){
        try{return await request('/v1/phone/unified/register-phone',{phone:'+86'+normalizePhone(phone),challenge_id,operation_id,proof},{auth:false,issueSession:true});}
        catch(error){if(['NETWORK','TIMEOUT','SERVICE_UNAVAILABLE'].includes(error.code))throw failure('VERIFY_UNCERTAIN');throw error;}
      },
      async register(phone,challenge_id,code,email,email_code,operation_id){
        const p=pending();
        if(!p||p.id!==challenge_id||p.operationId!==operation_id||p.verificationStarted)throw failure('VERIFY_UNCERTAIN');
        try {const value=JSON.stringify({...p,verificationStarted:true});global.sessionStorage.setItem(pendingKey,value);if(global.sessionStorage.getItem(pendingKey)!==value)throw Error();} catch {throw failure('SERVICE_UNAVAILABLE');}
        try{return await request('/v1/phone/verify-code',{phone:normalizePhone(phone),challenge_id,code,email,email_code,operation_id},{auth:false,issueSession:true});}
        catch(error){if(['NETWORK','TIMEOUT','SERVICE_UNAVAILABLE'].includes(error.code))throw failure('VERIFY_UNCERTAIN');throw error;}
      },
      acknowledgeLoginSaved(challenge_id){clearPending(challenge_id);},
      async emailSend(email){if(typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email))throw failure('INVALID_REQUEST');
        const snapshot=capture(),controller=new global.AbortController();controllers.add(controller);
        try{const token=await emailCaptcha({signal:controller.signal});assert(snapshot);return await request('/send-code',{email,token},{auth:false,snapshot});}finally{controllers.delete(controller);}},
      emailReauthSend:action=>request('/v1/phone/reauth/email/send',{action}),
      emailProof:(code,action)=>request('/v1/phone/reauth/email',{code,action}),
      bindEmailSend:(email,reauth_token)=>request('/v1/phone/bind-email/send',{email,reauth_token}),
      bindEmail:(email,code,reauth_token,operation_id)=>request('/v1/phone/bind-email',{email,code,reauth_token,operation_id}),
      async phoneProof(phone,challenge_id,code,action){const r=await request('/v1/phone/reauth/phone',{phone:normalizePhone(phone),challenge_id,code,action});if(typeof r.reauth_token==='string'&&r.reauth_token)clearPending(challenge_id);return r;},
      async mutate(action,data){if(!['bind','change','unbind'].includes(action))throw failure('INVALID_REQUEST');const r=await request('/v1/phone/'+action,{...data,...(data.phone?{phone:normalizePhone(data.phone)}:{}),operation_id:global.crypto.randomUUID()});if(r.ok===true&&data.challenge_id)clearPending(data.challenge_id);return r;},
    };
  }
  global.SunlandPhoneAuth=Object.freeze({createClient,normalizePhone,text,errorText,cooldown,rememberCooldown,runTurnstile,runEmailCaptcha});
})(window);
