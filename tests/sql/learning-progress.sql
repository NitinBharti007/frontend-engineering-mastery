-- Run against a disposable Supabase-compatible PostgreSQL instance only.
begin;
insert into auth.users(id) values ('11111111-1111-4111-8111-111111111111'), ('22222222-2222-4222-8222-222222222222');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$
declare result jsonb;
begin
  result := public.fem_apply_learning_patch('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',array['m:1'],'{}',null,false,null,'quiz.01.01.internet',true);
  if result->'snapshot'->>'attempt_count' <> '1' then raise exception 'attempt failed'; end if;
  result := public.fem_apply_learning_patch('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',array['m:1'],'{}',null,false,null,'quiz.01.01.internet',true);
  if result->'snapshot'->>'revision' <> '1' then raise exception 'retry duplicated'; end if;
  result := public.fem_apply_learning_patch('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',array['m:2'],'{}','standard',false,null,null,null);
  if not (result->'snapshot'->'completed_items' @> '["m:1","m:2"]'::jsonb) then raise exception 'merge failed'; end if;
  result := public.fem_apply_learning_patch('cccccccc-cccc-4ccc-8ccc-cccccccccccc','{}','{}',null,true,1,null,null);
  if result->>'status' <> 'conflict' then raise exception 'stale reset accepted'; end if;
  result := public.fem_apply_learning_patch('dddddddd-dddd-4ddd-8ddd-dddddddddddd','{}','{}',null,true,2,null,null);
  if result->'snapshot'->'completed_items' <> '[]'::jsonb or result->'snapshot'->>'study_track' <> 'standard' or result->'snapshot'->>'attempt_count' <> '1' then raise exception 'reset failed'; end if;
end $$;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$
begin
  if exists(select 1 from public.learning_profiles) or exists(select 1 from public.learning_events) then raise exception 'cross-account read'; end if;
  begin
    insert into public.learning_profiles(user_id) values ('11111111-1111-4111-8111-111111111111');
    raise exception 'cross-account insert accepted';
  exception when insufficient_privilege then null; end;
  update public.learning_profiles set study_track='intensive' where user_id='11111111-1111-4111-8111-111111111111';
  if found then raise exception 'cross-account update'; end if;
end $$;
reset role;
set local role anon;
do $$
begin
  begin
    perform public.fem_apply_learning_patch('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','{}','{}',null,false,null,null,null);
    raise exception 'anonymous RPC accepted';
  exception when insufficient_privilege then null; end;
end $$;
rollback;
