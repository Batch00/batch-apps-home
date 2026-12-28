-- DEMO-2 step 2: a demo visitor can't change the shared account itself.
-- Run by hand in the Supabase SQL editor. Safe to re-run. Needs step 1 first.
-- A new demo account must be added here and in demo_guard.is_demo().
-- Changes made by Supabase Auth to these fields are quietly undone, never
-- refused, so signing in keeps working. Real accounts never reach the function.
-- Undo (dropping the trigger can need ownership of auth.users, this doesn't):
--   create or replace function demo_guard.keep_identity() returns trigger
--   language plpgsql security definer set search_path = '' as 'begin return new; end';
begin;
set local lock_timeout = '5s';

create or replace function demo_guard.keep_identity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The SQL editor connects as postgres, so a manual password change still works.
  if session_user = 'supabase_auth_admin' then
    new.encrypted_password := old.encrypted_password;
    new.raw_user_meta_data := old.raw_user_meta_data;
    new.email := old.email;
    new.email_change := old.email_change;
    new.phone := old.phone;
    new.phone_change := old.phone_change;
  end if;
  return new;
end
$$;

create or replace trigger demo_keep_identity
  before update on auth.users
  for each row
  when (old.id in (
    'c079f26a-b70b-4eb7-a04a-e0c17769facc',
    '47c88099-a0b4-424e-a056-1ac108cefb48',
    '09fba5c4-c678-4b81-87a5-31b3cd2686fc',
    '64de1bd5-bba6-4963-a798-fe06315739da',
    '703fbe07-db8a-41bd-bdee-928c2fa88107'))
  execute function demo_guard.keep_identity();

commit;
