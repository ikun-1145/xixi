begin;
set local lock_timeout = '5s';

alter table public.sunland_phone_auth_grants
  drop constraint sunland_phone_auth_grants_purpose_check,
  add constraint sunland_phone_auth_grants_purpose_check
    check (purpose in ('bind','change','unbind','delete','bind-email'));

alter table public.sunland_phone_auth_operations
  drop constraint sunland_phone_auth_operations_action_check,
  add constraint sunland_phone_auth_operations_action_check
    check (action in ('login','bind','change','unbind','delete_authorize','release','bind-email'));

create function public.sunland_phone_bind_verified_email(
  p_action text, p_data jsonb, p_subject text default null, p_ip text default null,
  p_request_id uuid default null, p_code_hash text default null
) returns jsonb language plpgsql security invoker set search_path = pg_catalog, public as $$
declare
  v_status jsonb;
  v_cached public.sunland_phone_auth_operations%rowtype;
  v_user text := p_data->>'user_id';
  v_email text := p_data->>'email';
  v_phone_hash text;
  v_version bigint;
  v_now timestamptz;
  v_operation uuid;
  v_constraint text;
  v_result jsonb;
begin
  if p_action is null or p_action not in ('grant','bind') or p_data is null or jsonb_typeof(p_data) <> 'object'
    or coalesce(p_data->>'session_hash','') !~ '^[0-9a-f]{64}$'
    or coalesce(p_data->>'proof_hash','') !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('code','INVALID_REQUEST');
  end if;

  -- Reuse the identity lock, lookup key check, and profile/mapping row locks.
  v_status := public.sunland_phone_identity('status',p_data);
  if v_status->>'code' is distinct from 'OK' then return v_status; end if;
  if exists (select 1 from public.user_profiles where user_id=v_user and is_banned) then
    return jsonb_build_object('code','ACCOUNT_BANNED');
  end if;
  v_phone_hash := v_status#>>'{phone,phone_hash}';
  v_version := (v_status->>'version')::bigint;

  if p_action='grant' then
    if v_status->>'email' is not null then return jsonb_build_object('code','EMAIL_ALREADY_BOUND'); end if;
    if v_phone_hash is null or (p_data->>'subject') is distinct from v_phone_hash then
      return jsonb_build_object('code','REAUTH_INVALID');
    end if;
    v_now := clock_timestamp();
    insert into public.sunland_phone_auth_grants(proof_hash,user_id,session_hash,version,purpose,method,
      subject_fingerprint,issued_at,expires_at)
    values(p_data->>'proof_hash',v_user,p_data->>'session_hash',v_version,'bind-email','phone',
      encode(sha256(convert_to(v_phone_hash,'UTF8')),'hex'),v_now,v_now+interval '5 minutes');
    return jsonb_build_object('code','OK','issued_at',floor(extract(epoch from v_now)*1000)::bigint,
      'expires_in',300,'version',v_version);
  end if;

  if coalesce(p_data->>'operation_id','') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or coalesce(p_data->>'request_hash','') !~ '^[0-9a-f]{64}$'
    or v_email is null or length(v_email)>254 or v_email<>lower(btrim(v_email))
    or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or coalesce(p_subject,'') !~ '^[0-9a-f]{64}$' or coalesce(p_ip,'') !~ '^[0-9a-f]{64}$'
    or p_request_id is null or coalesce(p_code_hash,'') !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('code','INVALID_REQUEST');
  end if;
  v_operation := (p_data->>'operation_id')::uuid;
  select * into v_cached from public.sunland_phone_auth_operations where operation_id=v_operation;
  if found then
    if v_cached.action<>'bind-email' or v_cached.user_id<>v_user
      or v_cached.request_hash is distinct from p_data->>'request_hash' then
      return jsonb_build_object('code','OPERATION_CONFLICT');
    end if;
    return v_cached.result;
  end if;
  if v_status->>'email' is not null then return jsonb_build_object('code','EMAIL_ALREADY_BOUND'); end if;
  v_result := public.sunland_phone_identity('proof',p_data||jsonb_build_object('purpose','bind-email'));
  if v_result->>'code' is distinct from 'OK' then return v_result; end if;
  if v_result->>'method' is distinct from 'phone' then return jsonb_build_object('code','REAUTH_INVALID'); end if;

  v_result := public.sunland_otp('consume',p_subject,p_ip,p_request_id,p_code_hash,null);
  if v_result->>'code' is distinct from 'OK' then return v_result; end if;
  begin
    update public.user_profiles set email=v_email where user_id=v_user;
  exception when unique_violation then
    get stacked diagnostics v_constraint = CONSTRAINT_NAME;
    if v_constraint is distinct from 'user_profiles_email_unique_idx' then raise; end if;
    return jsonb_build_object('code','EMAIL_CONFLICT');
  end;
  update public.sunland_phone_auth_state set version=version+1 where user_id=v_user returning version into v_version;
  update public.sunland_phone_auth_grants set consumed_by=v_operation where proof_hash=p_data->>'proof_hash';
  v_result := jsonb_build_object('code','OK','user_id',v_user,'version',v_version);
  insert into public.sunland_phone_auth_operations(operation_id,request_hash,user_id,action,result)
    values(v_operation,p_data->>'request_hash',v_user,'bind-email',v_result);
  return v_result;
end;
$$;
revoke all on function public.sunland_phone_bind_verified_email(text,jsonb,text,text,uuid,text) from public, anon, authenticated;
grant execute on function public.sunland_phone_bind_verified_email(text,jsonb,text,text,uuid,text) to service_role;
notify pgrst, 'reload schema';
commit;
