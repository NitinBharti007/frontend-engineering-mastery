-- Account-owned progress, preferences and idempotent practice-event receipts.
-- Apply once to the existing Supabase project. No service-role key is used by the app.
begin;

create function public.fem_valid_learning_item(p_item text)
returns boolean
language sql immutable security invoker set search_path = ''
as $$
  select coalesce(
    length(p_item) <= 102 and (
      p_item = 'lesson:closure'
      or p_item ~ '^m:([1-9]|1[0-9]|20)$'
      or p_item ~ '^c:(0[1-9]|1[0-9]|20)[.](0[1-9]|[1-9][0-9])$'
      or p_item ~ '^i:[1-6]$'
      or p_item ~ '^a:(quiz|prediction|challenge)[.][a-z0-9]+([.-][a-z0-9]+)*$'
      or p_item ~ '^d:[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01]):[0-5]$'
    ), false
  );
$$;

create function public.fem_valid_learning_items(p_items text[])
returns boolean
language sql immutable security invoker set search_path = ''
as $$
  select coalesce(
    cardinality(p_items) <= 20000
    and coalesce(array_ndims(p_items), 1) = 1
    and not exists (
      select 1 from unnest(p_items) as item(value)
      where not public.fem_valid_learning_item(item.value)
    )
    and cardinality(p_items) = (
      select count(distinct item.value) from unnest(p_items) as item(value)
    ), false
  );
$$;

create table public.learning_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  study_track text not null default 'intensive'
    check (study_track in ('intensive', 'standard')),
  completed_items text[] not null default '{}'::text[]
    check (public.fem_valid_learning_items(completed_items)),
  revision integer not null default 0 check (revision >= 0),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  updated_at timestamptz not null default now()
);

-- One receipt per accepted operation. Only practice submissions include an outcome.
-- No raw answers, learner source code, passwords, email addresses or auth tokens.
create table public.learning_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  activity_id text,
  passed boolean,
  created_at timestamptz not null default now(),
  primary key (user_id, operation_id),
  check (
    (activity_id is null and passed is null)
    or (
      activity_id is not null and passed is not null
      and public.fem_valid_learning_item('a:' || activity_id)
    )
  )
);

alter table public.learning_profiles enable row level security;
alter table public.learning_events enable row level security;

revoke all on public.learning_profiles, public.learning_events from public, anon, authenticated;
grant select, insert, update on public.learning_profiles to authenticated;
grant select, insert on public.learning_events to authenticated;

create policy learning_profiles_select_own on public.learning_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy learning_profiles_insert_own on public.learning_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy learning_profiles_update_own on public.learning_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy learning_events_select_own on public.learning_events
  for select to authenticated using ((select auth.uid()) = user_id);
create policy learning_events_insert_own on public.learning_events
  for insert to authenticated with check ((select auth.uid()) = user_id);

revoke execute on function public.fem_valid_learning_item(text) from public, anon, authenticated;
revoke execute on function public.fem_valid_learning_items(text[]) from public, anon, authenticated;
grant execute on function public.fem_valid_learning_item(text) to authenticated, service_role;
grant execute on function public.fem_valid_learning_items(text[]) to authenticated, service_role;

-- Lock only this user's row. Independent item updates merge; conflicting writes to
-- the same item or preference follow commit order. Reset requires the exact revision.
-- The receipt and state change commit together, so retrying an operation is harmless.
create function public.fem_apply_learning_patch(
  p_operation_id uuid,
  p_add text[],
  p_remove text[],
  p_track text,
  p_reset boolean,
  p_expected_revision integer,
  p_activity_id text,
  p_passed boolean
)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_profile public.learning_profiles%rowtype;
  v_items text[];
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_operation_id is null or p_reset is null
    or not public.fem_valid_learning_items(p_add)
    or not public.fem_valid_learning_items(p_remove)
    or p_add && p_remove
    or (p_track is not null and p_track not in ('intensive', 'standard'))
    or ((p_activity_id is null) <> (p_passed is null))
    or (p_activity_id is not null and not public.fem_valid_learning_item('a:' || p_activity_id))
    or (p_reset and (
      p_expected_revision is null or p_expected_revision < 0
      or cardinality(p_add) <> 0 or cardinality(p_remove) <> 0
      or p_track is not null or p_activity_id is not null
    ))
    or (not p_reset and p_expected_revision is not null)
  then
    raise exception 'Invalid learning patch' using errcode = '22023';
  end if;

  insert into public.learning_profiles (user_id) values (v_user)
    on conflict (user_id) do nothing;
  select * into strict v_profile from public.learning_profiles
    where user_id = v_user for update;

  if exists (
    select 1 from public.learning_events
      where user_id = v_user and operation_id = p_operation_id
  ) then
    return jsonb_build_object('status', 'applied', 'snapshot', to_jsonb(v_profile));
  end if;

  if p_reset and v_profile.revision <> p_expected_revision then
    return jsonb_build_object('status', 'conflict', 'snapshot', to_jsonb(v_profile));
  end if;

  if p_reset then
    v_items := '{}'::text[];
  else
    select coalesce(array_agg(distinct item.value order by item.value), '{}'::text[])
      into v_items
      from unnest(v_profile.completed_items || p_add ||
        case when p_passed is true then array['a:' || p_activity_id] else '{}'::text[] end
      ) as item(value)
      where not (item.value = any(p_remove));
  end if;

  update public.learning_profiles
    set completed_items = v_items,
        study_track = coalesce(p_track, study_track),
        revision = revision + 1,
        attempt_count = attempt_count + case when p_activity_id is not null then 1 else 0 end,
        updated_at = now()
    where user_id = v_user
    returning * into v_profile;

  insert into public.learning_events (user_id, operation_id, activity_id, passed)
    values (v_user, p_operation_id, p_activity_id, p_passed);

  return jsonb_build_object('status', 'applied', 'snapshot', to_jsonb(v_profile));
end;
$$;

revoke execute on function public.fem_apply_learning_patch(uuid, text[], text[], text, boolean, integer, text, boolean)
  from public, anon, authenticated;
grant execute on function public.fem_apply_learning_patch(uuid, text[], text[], text, boolean, integer, text, boolean)
  to authenticated;

commit;
