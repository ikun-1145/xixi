// Historical integration tests must use the reviewed Worker, not a developer's
// checkout of a newer gateway. The production build still checks every hash.
import {execFileSync} from 'node:child_process';
import {realpath, mkdir, mkdtemp, readFile, rm, symlink, writeFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {after} from 'node:test';
export const sourceRoot=resolve(process.env.SUNLAND_AUTH_WORKER_ROOT || resolve(import.meta.dirname,'../../../sunland_ai_app/worker'));
export const migration=name=>readFile(resolve(sourceRoot,'../supabase/migrations',name),'utf8');
export async function reviewedWorker() {
  const pin=JSON.parse(await readFile(new URL('../workers/phone-auth/source-provenance.json',import.meta.url),'utf8'));
  if (!/^[a-f0-9]{40}$/.test(pin.sourceCommit)) throw Error('Invalid revision');
  const root=await mkdtemp(join(await realpath(tmpdir()),'reviewed-worker-'));
  after(()=>rm(root,{recursive:true,force:true}));
  for(const file of Object.keys(pin.files)) {
    if (!/^(src\/[\w./-]+\.js|package(-lock)?\.json)$/.test(file)||file.includes('..')) throw Error('Unexpected review file');
    const out=join(root,file);
    await mkdir(dirname(out),{recursive:true});
    await writeFile(out,execFileSync('git',['-C',sourceRoot,'show',pin.sourceCommit+':worker/'+file]));
  }
  await symlink(join(sourceRoot,'node_modules'),join(root,'node_modules'),'dir');
  return root;
}
export async function installConsent(db) {
  await db.exec(await migration('20261220063351_consent_ledger.sql'));
  await db.exec(await readFile(new URL('../supabase/migrations/20261220235959_phone_consent.sql',import.meta.url),'utf8'));
}
export async function consentRpc(db,url,b) {
  if (url.pathname.endsWith('/rpc/sunland_consent')) {
    const args=[b.p_user_id,b.p_action,b.p_platform,b.p_privacy,b.p_transfer,b.p_proof];
    return Response.json((await db.query('select sunland_consent($1,$2,$3,$4,$5,$6) v',args)).rows[0].v);
  }
  if (url.pathname.endsWith('/rpc/sunland_register_with_consent')) {
    const args=[b.p_method,JSON.stringify(b.p_args),b.p_platform,b.p_privacy,b.p_transfer,b.p_proof];
    return Response.json((await db.query('select sunland_register_with_consent($1,$2::jsonb,$3,$4,$5,$6) v',args)).rows[0].v);
  }
}
