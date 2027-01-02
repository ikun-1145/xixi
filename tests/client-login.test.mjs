import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const flush = () => new Promise(resolve=>setTimeout(resolve,5));
async function fixture(t, {mobile=false,lang='zh',enabled=true}={}) {
  const dom = new JSDOM(read('login.html'),{url:'https://sunland.dev/login.html?return=https://invalid.test',runScripts:'outside-only',pretendToBeVisual:true});
  const w = dom.window, d=w.document;
  t.after(()=>w.close());
  if (mobile) Object.defineProperty(w.navigator,'userAgent',{value:'iPhone'});
  if (!enabled) d.querySelector('[data-enabled]').dataset.enabled = 'false';
  w.SiteI18n={getLanguage:()=>lang};
  w.initGeetest4=()=>{};
  w.SunlandWebSession={loginOptions:async()=>({headers:{'X-Sunland-Device':'fixture'}}),serialize:fn=>fn(),issued:()=>true};
  w.SunlandLoginBanStatus={check:async()=>({isBanned:false})};
  const calls=[], launches=[];
  d.addEventListener('click',event=>{
    if (event.target.protocol === 'sunland:') {
      event.preventDefault();
      launches.push(event.target.href);
    }
  });
  let next;
  const id='b'.repeat(64);
  w.fetch=async (_,init)=>{
    const body=JSON.parse(init.body);
    calls.push(body);
    if(body.action==='watch') return new Promise(resolve=>{next=state=>resolve(Response.json({state,remaining:300000}));});
    if(body.action==='claim') return Response.json({token:'fixture',user:{id:'fixture'},session_id:'fixture'});
    return Response.json({state:'waiting',id,remaining:120000,image:'data:image/gif;base64,R0lG',link:'https://sunland.dev/client-login#'+id});
  };
  w.eval(read('p/js/client-login.js'));
  w.eval(read('p/js/phone-auth.js'));
  for (const node of d.querySelectorAll('script:not([src])')) w.eval(node.textContent);
  await flush();
  const entry=d.querySelector('.client-providers button');
  if (!enabled) {assert.equal(entry,null);return;}
  entry.click();
  assert.equal(calls.length,0);
  d.querySelector('#agreeCheck').click();
  d.querySelector('.client-panel button').click();
  if (mobile && lang==='zh') assert.equal(d.querySelector('.client-panel p').textContent,'正在加载…');
  await flush();
  assert.equal(calls[0].action,'create');
  assert.equal(calls[0].proof.length,64);
  return {w,d,calls,launches,update:async state=>{next(state);await flush();}};
}

test('closed rollout does not show provider',t=>fixture(t,{enabled:false}));
test('consent, scan, single claim, existing storage and safe return',async t=>{
  const {w,d,calls,update}=await fixture(t);
  const qr=d.querySelector('.client-panel img');
  assert.equal(qr.hidden,false);
  await update('scanned');
  assert.equal(qr.hidden,true);
  assert.match(d.querySelector('.client-panel p').textContent,/已扫码/);
  await update('approved');
  assert.equal(calls.filter(x=>x.action==='claim').length,1);
  assert.equal(w.localStorage.getItem('token'),'fixture');
  assert.equal(w.getPostLoginTarget(),'ai.html');
  assert.ok(!JSON.stringify({...w.localStorage}).includes(calls[0].proof));
});
for (const state of ['expired','timeout','cancelled']) test('manual restart after '+state,async t=>{
  const {d,calls,update}=await fixture(t);
  await update(state);
  assert.equal(d.querySelector('.client-panel img').hasAttribute('src'),false);
  assert.equal(calls.filter(c=>c.action==='create').length,1);
  d.querySelectorAll('.client-panel button')[1].click();
  await flush();
  assert.equal(calls.filter(c=>c.action==='create').length,2);
  assert.notEqual(calls[0].proof,calls.at(-1).proof);
});
test('mobile links, explicit download, back cancels and restores email form',async t=>{
  const {w,d,calls}=await fixture(t,{mobile:true,lang:'ja'});
  const links=d.querySelectorAll('.client-panel div a');
  assert.equal(links.length,3);
  assert.ok(links[0].textContent.includes('開く'));
  assert.equal(links[2].href,'https://sunland.dev/download.html');
  assert.equal(w.location.pathname,'/login.html');
  d.querySelector('.client-panel button:last-child').click();
  assert.equal(calls.at(-1).action,'cancel');
  assert.equal(d.querySelector('.client-panel').hidden,true);
  assert.ok(d.querySelector('.modal-content > .agree'));
});

test('iOS opens once, then resumes approval even when the suspended watch never settles',async t=>{
  const {w,d,calls,launches,update}=await fixture(t,{mobile:true});
  const primary=d.querySelector('.client-panel div a');
  assert.equal(primary.protocol,'sunland:');
  assert.deepEqual(launches,[primary.href]);
  let hidden=true;
  Object.defineProperty(d,'hidden',{get:()=>hidden});
  d.dispatchEvent(new w.Event('visibilitychange'));
  hidden=false;
  d.dispatchEvent(new w.Event('visibilitychange'));
  assert.equal(calls.filter(c=>c.action==='watch').length,2);
  await update('approved');
  assert.equal(calls.filter(c=>c.action==='claim').length,1);
  assert.equal(w.localStorage.getItem('token'),'fixture');
  assert.equal(launches.length,1);
});
