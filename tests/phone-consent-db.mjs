// node tests/phone-consent-db.mjs /path/to/sunland_ai_app
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const app = process.argv[2];
if (!app) throw Error('Specify the matching gateway checkout');
const db = new PGlite();
const execFile = async file => db.exec(await readFile(file,'utf8'));
try {
  await execFile(resolve(app,'worker/test/postgres/consent-fixture.sql'));
  await execFile(resolve(app,'supabase/migrations/20261220063351_consent_ledger.sql'));
  // Stand in for the existing identity operation, testing the new transaction boundary.
  await db.exec(`
    create table public.sunland_phone_identities(user_id text,phone_hash text unique);
    grant select on public.sunland_phone_identities to service_role;
    create function public.sunland_phone_register_phone_only(data jsonb) returns jsonb
      language plpgsql security definer as $$
      begin
        insert into public.user_profiles(user_id) values (data->>'candidate_id') on conflict do nothing;
        insert into public.sunland_phone_identities values (data->>'candidate_id',data->>'phone_hash') on conflict do nothing;
        return jsonb_build_object('code','OK','user_id',data->>'candidate_id');
      end $$;`);
  await execFile('supabase/migrations/20261220235959_phone_consent.sql');
  const proof = 'phone:'+crypto.randomUUID();
  const register = (id,version='1')=>db.query(`select sunland_register_with_consent(
    'sunland_phone_register_phone_only',$1,'flutter','1',$2,$3) as r`,
    [JSON.stringify({p_data:{candidate_id:id,phone_hash:'hash-'+id}}),version,proof]);
  const status = async ()=> (await db.query("select sunland_phone_has_consent('hash-first') as active")).rows[0].active;
  await db.exec('set role authenticated');
  await assert.rejects(register('first'),/permission denied/);
  await db.exec('reset role;set role service_role');
  assert.equal(await status(),false);
  assert.equal((await register('first','2')).rows[0].r.code,'INVALID_REQUEST');
  assert.equal((await register('first')).rows[0].r.code,'OK');
  assert.equal(await status(),true);
  await register('first');
  await assert.rejects(register('second'),/CONSENT_REQUIRED/);
  await db.exec("select sunland_consent('first','withdraw','web')");
  assert.equal(await status(),false);
  await assert.rejects(register('first'),/CONSENT_REQUIRED/);
  await db.exec('reset role');
  assert.deepEqual((await db.query('select user_id from user_profiles')).rows,[{user_id:'first'}]);
  assert.equal((await db.query('select count(*)::int as n from sunland_consent_events')).rows[0].n,3);
  console.log('Paired migrations passed: phone registration, privileges, replay rollback, withdrawal');
} finally { await db.close(); }
