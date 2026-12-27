// Run with Playwright installed locally. All requests are fulfilled in-process.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
try {
  for (const [lang, dark, phone] of [['zh',false,false],['en',true,true],['ja',false,false]]) {
    const p = await browser.newPage({ viewport: phone ? {width:1024,height:768} : {width:390,height:844} });
    p.setDefaultTimeout(4500);
    const calls = [], errors = [];
    p.on('pageerror', error => errors.push(error.message));
    await p.addInitScript(([lang,dark]) => {
      localStorage.lang = lang;
      localStorage.theme = dark ? 'dark' : 'light';
      window.initGeetest4 = (_,cb) => {
        let success;
        cb({ onReady: fn=>fn(), onError(){}, onSuccess(fn){success=fn;}, showCaptcha(){success();}, getValidate:()=>({mock:true}) });
      };
    }, [lang, dark]);
    let active = true;
    await p.route('**/*', async route => {
      const req = route.request(), u = new URL(req.url());
      if (u.origin === 'https://local.test') {
        const file = path.resolve('.'+u.pathname);
        if (file.startsWith(process.cwd()+'/')) {
          try { return await route.fulfill({path:file}); } catch {}
        }
        return route.abort();
      }
      calls.push([u.pathname,req.headers()['x-sunland-consent']]);
      const payload = req.postDataJSON?.bind(req);
      if (u.pathname === '/v1/consent') {
        if (req.method() === 'POST') active = payload().action === 'grant';
        return route.fulfill({json:{privacy:true,transfer:active,privacyVersion:'1',transferVersion:'1'}});
      }
      if (u.pathname.endsWith('/send-code')) return route.fulfill({json:{success:true,challenge_id:payload().challenge_id,expires_in:300,retry_after:60}});
      if (u.pathname.endsWith('/unified/verify')) return route.fulfill({json:{status:'registration_required',expires_in:300,phone_only:true}});
      if (u.pathname.endsWith('verify-code') || u.pathname.endsWith('/register-phone')) return route.fulfill({json:{error:'Mock stop'},status:400});
      return route.fulfill({json:{}});
    });
    const shot = async name => {
      if(process.env.CONSENT_SHOTS) await p.screenshot({path:path.join(process.env.CONSENT_SHOTS,lang+'-'+name+'.png')});
    };
    const click = id => p.locator('#'+id).click();
    await p.goto('https://local.test/login.html');
    await p.evaluate(dark=>document.body.classList.toggle('night',dark),dark);
    await p.waitForTimeout(300);
    await shot('login');
    await click('registrationIntent');
    await shot('prompt');
    await p.locator('dialog button[value=no]').click();
    assert.equal(calls.length,0);
    await click('registrationIntent');
    await p.locator('dialog button[value=yes]').click();
    await p.fill('#unifiedIdentity',phone?'13800000000':'example@example.test');
    await click('loginBtn');
    await shot('registration');
    const send = phone?'sendPhoneCodeBtn':'sendCodeBtn';
    for (const id of ['agreeCheck','transferCheck']) {
      assert.equal(await p.isChecked('#'+id),false);
      await click(id); await click(send); await click(id);
      assert.deepEqual(calls,[]);
    }
    await click('agreeCheck'); await click('transferCheck');
    await click(send);
    await p.waitForTimeout(400);
    assert.ok(calls.some(([path,h])=>path.endsWith('send-code') && h==='web:1:1:register'),JSON.stringify(calls)+errors);
    await p.fill(phone?'#phoneCodeInput':'#codeInput','123456');
    await click('loginBtn');
    if (phone) { await p.waitForSelector('#phoneRegisterEmail'); await click('loginBtn'); }
    await p.waitForTimeout(300);
    assert.ok(calls.some(([path,h])=>path.endsWith(phone?'register-phone':'verify-code') && h==='web:1:1:register'),JSON.stringify(calls)+errors);
    await p.evaluate(()=>{localStorage.token='synthetic';window.TransferConsent.remember(true)});
    await p.goto('https://local.test/ai_settings.html').catch(()=>{});
    await p.waitForSelector('#changeTransfer:enabled');
    p.on('dialog', d=>d.accept());
    await click('changeTransfer');
    await p.waitForSelector('#checkStatus');
    assert.equal(active,false);
    await click('checkStatus');
    await p.waitForSelector('#privacyGrant[hidden]',{state:'attached'});
    await shot('withdrawn');
    await click('transferGrant');await click('grantConsent');
    await p.waitForSelector('#changeTransfer:enabled');
    assert.ok(active);
    assert.ok(calls.some(([path,h])=>path==='/v1/consent' && h==='web:0:1:login'));
    console.log(lang,phone?'phone':'email','passed',errors);
    await p.close();
  }
} finally { await browser.close(); }
