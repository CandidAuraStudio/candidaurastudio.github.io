create table if not exists public.hc_family_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  state_key text not null check (char_length(state_key) between 1 and 150),
  value text,
  updated_at timestamptz not null default now(),
  primary key (user_id, state_key),
  constraint hc_family_state_value_size check (value is null or octet_length(value) <= 65536)
);

alter table public.hc_family_state enable row level security;

revoke all on table public.hc_family_state from anon, public;
grant select, insert, update, delete on table public.hc_family_state to authenticated;

drop policy if exists "Members read only their own HeartClear state" on public.hc_family_state;
create policy "Members read only their own HeartClear state"
  on public.hc_family_state for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Members insert only their own HeartClear state" on public.hc_family_state;
create policy "Members insert only their own HeartClear state"
  on public.hc_family_state for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Members update only their own HeartClear state" on public.hc_family_state;
create policy "Members update only their own HeartClear state"
  on public.hc_family_state for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Members delete only their own HeartClear state" on public.hc_family_state;
create policy "Members delete only their own HeartClear state"
  on public.hc_family_state for delete to authenticated
  using ((select auth.uid()) = user_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.hc_family_state_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function private.hc_family_state_touch_updated_at() from public, anon, authenticated;

drop trigger if exists hc_family_state_touch_updated_at on public.hc_family_state;
create trigger hc_family_state_touch_updated_at
before update on public.hc_family_state
for each row execute function private.hc_family_state_touch_updated_at();
