-- Pet health log: database schema for Supabase.
-- Run this once in Supabase → SQL Editor → New query → Run.

create table if not exists public.pets (
  user_id    uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  id         text        not null,
  data       jsonb       not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Each person can only see and change their own rows.
alter table public.pets enable row level security;

drop policy if exists "pets_select_own" on public.pets;
drop policy if exists "pets_insert_own" on public.pets;
drop policy if exists "pets_update_own" on public.pets;
drop policy if exists "pets_delete_own" on public.pets;

create policy "pets_select_own" on public.pets for select to authenticated using (auth.uid() = user_id);
create policy "pets_insert_own" on public.pets for insert to authenticated with check (auth.uid() = user_id);
create policy "pets_update_own" on public.pets for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "pets_delete_own" on public.pets for delete to authenticated using (auth.uid() = user_id);

-- Keep one pet record a sensible size (about 200 KB).
alter table public.pets drop constraint if exists pets_data_size;
alter table public.pets add constraint pets_data_size check (pg_column_size(data) < 200000);

-- Live sync between devices.
do $$ begin
  alter publication supabase_realtime add table public.pets;
exception when duplicate_object then null; end $$;
