-- DEMO-2 step 1: every demo account is read-only in every app.
-- Run by hand in the Supabase SQL editor. Safe to re-run.
-- Re-run it after adding a new user table to any app, then run check.sql.
begin;
set local lock_timeout = '5s';

create schema if not exists demo_guard;
revoke all on schema demo_guard from public;

-- The one list of demo accounts.
create or replace function demo_guard.is_demo(uid uuid)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(uid in (
    'c079f26a-b70b-4eb7-a04a-e0c17769facc',  -- BatchFlow
    '47c88099-a0b4-424e-a056-1ac108cefb48',  -- BatchFolio
    '09fba5c4-c678-4b81-87a5-31b3cd2686fc',  -- BatchBurn
    '64de1bd5-bba6-4963-a798-fe06315739da',  -- BatchFlix
    '703fbe07-db8a-41bd-bdee-928c2fa88107'   -- BatchPort
  ), false)
$$;

-- auth.uid() is null for the service role and pg_cron, so resets still work.
create or replace function demo_guard.block_writes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if demo_guard.is_demo(auth.uid()) then
    raise exception 'The % demo account is read-only.', tg_argv[0]
      using errcode = '42501';
  end if;
  return null;
end
$$;

-- One statement-level trigger on every table signed-in users can write to.
do $$
declare
  t record;
begin
  for t in
    select n.nspname as s, c.relname as r,
      case n.nspname
        when 'public' then 'BatchFlow'
        when 'batchfolio' then 'BatchFolio'
        when 'batchburn' then 'BatchBurn'
        when 'batchflix' then 'BatchFlix'
        when 'batchport' then 'BatchPort'
      end as app
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r', 'p')
      and n.nspname in ('public', 'batchfolio', 'batchburn', 'batchflix', 'batchport')
      and exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polcmd <> 'r')
  loop
    execute format('drop trigger if exists demo_read_only_all_apps on %I.%I', t.s, t.r);
    execute format(
      'create trigger demo_read_only_all_apps
         before insert or update or delete on %I.%I
         for each statement execute function demo_guard.block_writes(%L)', t.s, t.r, t.app);
  end loop;
end
$$;

-- No demo account may upload, replace or delete files.
drop policy if exists demo_no_upload on storage.objects;
drop policy if exists demo_no_replace on storage.objects;
drop policy if exists demo_no_delete on storage.objects;
create policy demo_no_upload on storage.objects as restrictive
  for insert to authenticated with check (not demo_guard.is_demo((select auth.uid())));
create policy demo_no_replace on storage.objects as restrictive
  for update to authenticated using (not demo_guard.is_demo((select auth.uid())));
create policy demo_no_delete on storage.objects as restrictive
  for delete to authenticated using (not demo_guard.is_demo((select auth.uid())));

commit;
