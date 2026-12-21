-- Apply after the gateway consent ledger, before changing phone-auth traffic.
begin;
create function public.sunland_phone_has_consent(p_phone_hash text)
returns boolean language sql security invoker set search_path=pg_catalog as $$
  select exists(select 1 from public.sunland_phone_identities i
    where i.phone_hash=p_phone_hash and public.sunland_consent(p_user_id=>i.user_id,p_action=>'status')
      @> '{"privacy":true,"transfer":true}'::jsonb)
$$;
create function public.sunland_register_with_consent(p_method text,p_args jsonb,p_platform text,p_privacy text,p_transfer text,p_proof text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare result jsonb; receipt jsonb;
begin
  if (p_privacy='1' and p_transfer='1' and p_platform in ('web','flutter')
      and p_proof ~ '^phone:[0-9a-f-]{36}$') is not true then
    return jsonb_build_object('code','INVALID_REQUEST');
  end if;
  case p_method
    when 'sunland_phone_register_phone_only' then result:=public.sunland_phone_register_phone_only(p_args->'p_data');
    when 'sunland_phone_register' then result:=public.sunland_phone_register(p_args->'p_data');
    when 'sunland_phone_register_unified' then result:=public.sunland_phone_register_unified(
      p_args->'p_data',p_args->>'p_subject',p_args->>'p_ip',(p_args->>'p_request_id')::uuid,p_args->>'p_code_hash');
    else return jsonb_build_object('code','INVALID_REQUEST');
  end case;
  if result->>'code'='OK' then
    receipt:=public.sunland_consent(p_user_id=>result->>'user_id',p_action=>'grant',
      p_platform=>p_platform,p_privacy=>p_privacy,p_transfer=>p_transfer,p_proof=>p_proof);
    if (receipt @> '{"privacy":true,"transfer":true}'::jsonb) is not true then
      raise exception 'CONSENT_REQUIRED';
    end if;
  end if;
  return result;
end $$;
revoke all on function public.sunland_phone_has_consent(text),public.sunland_register_with_consent(text,jsonb,text,text,text,text) from public,anon,authenticated;
grant execute on function public.sunland_phone_has_consent(text),public.sunland_register_with_consent(text,jsonb,text,text,text,text) to service_role;
notify pgrst,'reload schema';
commit;
