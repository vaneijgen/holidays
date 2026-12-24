-- Migration 001: Initial hardened Verlof Kaatje schema
-- Mirrors ../supabase_schema.sql for versioned migration tracking.

create table if not exists public.verlof_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

revoke all on public.verlof_state from anon;
grant select, insert, update, delete on public.verlof_state to authenticated;

alter table public.verlof_state enable row level security;

drop policy if exists "Owner can read own verlof_state" on public.verlof_state;
create policy "Owner can read own verlof_state"
  on public.verlof_state for select using (auth.uid() = user_id);

drop policy if exists "Owner can insert own verlof_state" on public.verlof_state;
create policy "Owner can insert own verlof_state"
  on public.verlof_state for insert with check (auth.uid() = user_id);

drop policy if exists "Owner can update own verlof_state" on public.verlof_state;
create policy "Owner can update own verlof_state"
  on public.verlof_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Owner can delete own verlof_state" on public.verlof_state;
create policy "Owner can delete own verlof_state"
  on public.verlof_state for delete using (auth.uid() = user_id);

create or replace function public.set_verlof_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_verlof_state_updated_at on public.verlof_state;
create trigger trg_verlof_state_updated_at
  before insert or update on public.verlof_state
  for each row
  execute function public.set_verlof_updated_at();
