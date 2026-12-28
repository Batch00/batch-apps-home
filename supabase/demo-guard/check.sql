-- DEMO-2 check. Tries a delete that matches no rows, as each account, on each table.
drop table if exists pg_temp.demo_check;
create temp table demo_check (account text, tbl text, result text);
do $$
declare
  a record;
  t record;
  r text;
begin
  for a in
    select id, email::text as email, demo_guard.is_demo(id) as is_demo from auth.users
  loop
    for t in
      select format('%I.%I', n.nspname, c.relname) as name
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where c.relkind in ('r', 'p')
        and n.nspname in ('public', 'batchfolio', 'batchburn', 'batchflix', 'batchport')
        and exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polcmd <> 'r')
    loop
      begin
        perform set_config('request.jwt.claims',
          json_build_object('sub', a.id, 'role', 'authenticated')::text, true);
        perform set_config('role', 'authenticated', true);
        execute format('delete from %s where false', t.name);
        r := 'allowed';
      exception when insufficient_privilege then
        r := case when sqlerrm like '%demo account is read-only.' then 'blocked' else 'no permission' end;
      end;
      perform set_config('role', 'none', true);
      perform set_config('request.jwt.claims', '', true);
      insert into demo_check values (case when a.is_demo then a.email else 'real account' end, t.name, r);
    end loop;
  end loop;
end
$$;
select account,
  count(*) filter (where result = 'blocked') as blocked,
  count(*) filter (where result = 'no permission') as no_permission,
  count(*) filter (where result = 'allowed') as allowed,
  case
    when account = 'real account' then case when count(*) filter (where result = 'blocked') = 0 then 'PASS' else 'FAIL' end
    else case when count(*) filter (where result = 'allowed') = 0 then 'PASS' else 'FAIL' end
  end as verdict
from demo_check group by account
union all
select 'storage policies', count(*), null, null, case when count(*) = 3 then 'PASS' else 'FAIL' end
from pg_policies where schemaname = 'storage' and tablename = 'objects'
  and policyname in ('demo_no_upload', 'demo_no_replace', 'demo_no_delete') and permissive = 'RESTRICTIVE'
order by 1;
