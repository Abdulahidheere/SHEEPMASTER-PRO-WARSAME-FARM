-- SheepMaster Pro: everything in one file. Safe to run again.
-- BEFORE running: create the two users in Authentication > Users,
-- then change ONLY the emails (2 or 3) at the very bottom of this file.
begin;
-- SheepMaster Pro: run once in Supabase > SQL Editor
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null check (role in ('admin','worker','vet','finance'))
);

create table if not exists public.records (
  collection text not null check (collection in
    ('animals','breeding','health','feeding','finance','inventory','employees','weights','photos','settings','debts')),
  id text not null,
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (collection, id)
);

alter table public.records drop constraint if exists records_collection_check;
alter table public.records add constraint records_collection_check check (collection in
    ('animals','breeding','health','feeding','finance','inventory','employees','weights','photos','settings','debts'));

create or replace function public.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where user_id = auth.uid() $$;

create or replace function public.can_write(c text) returns boolean
language sql stable set search_path = '' as
$$ select coalesce(case public.my_role()
     when 'admin'   then true
     when 'worker'  then c in ('animals','breeding','health','feeding','inventory','weights','photos')
     when 'vet'     then c in ('animals','breeding','health','weights','photos')
     when 'finance' then c in ('finance','feeding','inventory','debts')
   end, false) $$;

create or replace function public.can_read(c text) returns boolean
language sql stable set search_path = '' as
$$ select public.can_write(c) or coalesce(public.my_role() is not null and c = 'settings', false) or coalesce(public.my_role() = 'finance' and c in ('animals','weights','photos'), false) $$;

create or replace function public.stamp() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create or replace trigger stamp before insert or update on public.records
  for each row execute function public.stamp();

alter table public.profiles enable row level security;
alter table public.records  enable row level security;

-- Each user can only see their own role. Roles are changed in the dashboard.
drop policy if exists own_profile on public.profiles;
create policy own_profile on public.profiles for select to authenticated
  using (user_id = auth.uid());

drop policy if exists read_records on public.records;
create policy read_records on public.records for select to authenticated
  using (public.can_read(collection));
drop policy if exists add_records on public.records;
create policy add_records on public.records for insert to authenticated
  with check (public.can_write(collection));
drop policy if exists edit_records on public.records;
create policy edit_records on public.records for update to authenticated
  using (public.can_write(collection)) with check (public.can_write(collection));
-- No delete policy: the app marks records as deleted so other devices learn about it.

revoke all on public.profiles, public.records from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.records to authenticated;

-- Run once in Supabase > SQL Editor (after schema.sql).
-- Adds a "backup" role that can read everything and change nothing.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('admin','worker','vet','finance','backup'));

create or replace function public.can_read(c text) returns boolean
language sql stable set search_path = '' as
$$ select public.can_write(c) or coalesce(public.my_role() is not null and c = 'settings', false)
     or coalesce(public.my_role() = 'backup', false)
     or coalesce(public.my_role() = 'finance' and c in ('animals','weights','photos'), false) $$;


-- change history (tamper-proof: users cannot write or edit it)
create table if not exists public.audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who text, action text, collection text, record_id text, old jsonb, new jsonb
);
create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.data = new.data and old.deleted = new.deleted then return new; end if;
  if new.collection = 'photos' then return new; end if;
  insert into public.audit (who, action, collection, record_id, old, new)
  values (
    (select full_name from public.profiles where user_id = auth.uid()),
    case when new.deleted then 'delete' when tg_op = 'INSERT' then 'add' else 'edit' end,
    new.collection, new.id,
    case when tg_op = 'UPDATE' then old.data end,
    case when not new.deleted then new.data end);
  return new;
end $$;
-- AFTER trigger: an upsert that becomes an update is logged once
create or replace trigger log_change after insert or update on public.records
  for each row execute function public.log_change();
alter table public.audit enable row level security;
drop policy if exists admin_reads_audit on public.audit;
create policy admin_reads_audit on public.audit for select to authenticated
  using (public.my_role() = 'admin');
revoke all on public.audit from anon, authenticated;
grant select on public.audit to authenticated;

insert into public.profiles (user_id, full_name, role)
select u.id, v.name, v.role
from (values
  ('ADIGA@example.com',  'Maamule', 'admin'),    -- <-- email-kaaga
  ('BACKUP@example.com', 'Backup',  'backup'),   -- <-- email-ka backup
  ('SADDEX@example.com', 'Qofka 3aad', 'worker') -- <-- ikhtiyaari: admin, worker, vet, finance
) as v(email, name, role)
join auth.users u on lower(u.email) = lower(v.email)
on conflict (user_id) do update set role = excluded.role, full_name = excluded.full_name;
commit;

-- Waa inaad aragtaa 2 ama 3 saf (hal saf email kasta)
select u.email, p.role from public.profiles p join auth.users u on u.id = p.user_id;

-- ===== New-account approval (access requests) =====
create table if not exists public.access_requests(
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text, created_at timestamptz default now(),
  status text not null default 'pending' check (status in ('pending','approved','denied')));
alter table public.access_requests enable row level security;
drop policy if exists req_admin_select on public.access_requests;
create policy req_admin_select on public.access_requests for select to authenticated using (public.my_role()='admin');
create or replace function public.on_user_created() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.access_requests(user_id,email) values(new.id,new.email) on conflict do nothing; return new; end $$;
revoke execute on function public.on_user_created() from public, anon, authenticated;
drop trigger if exists on_user_created on auth.users;
create trigger on_user_created after insert on auth.users for each row execute function public.on_user_created();
insert into public.access_requests(user_id,email,status)
 select u.id,u.email,case when exists(select 1 from public.profiles p where p.user_id=u.id) then 'approved' else 'pending' end
 from auth.users u on conflict do nothing;
create or replace function public.review_request(uid uuid,new_role text) returns void language plpgsql security definer set search_path=public as $$
declare e text;
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if new_role is null then
  if uid=auth.uid() then raise exception 'cannot deny yourself'; end if;
  delete from public.profiles where user_id=uid;
  update public.access_requests set status='denied' where user_id=uid;
 else
  if new_role not in ('admin','worker','vet','finance','backup') then raise exception 'bad role'; end if;
  select email into e from public.access_requests where user_id=uid;
  insert into public.profiles(user_id,full_name,role) values(uid,split_part(coalesce(e,''),'@',1),new_role)
   on conflict(user_id) do update set role=excluded.role;
  update public.access_requests set status='approved' where user_id=uid;
 end if;
end $$;
revoke execute on function public.review_request(uuid,text) from public, anon;
grant execute on function public.review_request(uuid,text) to authenticated;

-- A person can read only the status of their own access request
create or replace function public.my_request_status() returns text language sql security definer set search_path=public stable as $$
 select status from public.access_requests where user_id=auth.uid() $$;
revoke execute on function public.my_request_status() from public, anon;
grant execute on function public.my_request_status() to authenticated;
-- Per-person extra sections, last-seen, and admin user management
alter table public.profiles add column if not exists extra text[] not null default '{}';
alter table public.profiles add column if not exists last_seen timestamptz;

create or replace function public.my_extra() returns text[] language sql stable security definer set search_path='' as $$
 select coalesce((select extra from public.profiles where user_id=auth.uid()),'{}') $$;
revoke execute on function public.my_extra() from public, anon;
grant execute on function public.my_extra() to authenticated;

create or replace function public.can_write(c text) returns boolean language sql stable set search_path='' as $$
 select coalesce(case public.my_role()
     when 'admin'   then true
     when 'worker'  then c in ('animals','breeding','health','feeding','inventory','weights','photos')
     when 'vet'     then c in ('animals','breeding','health','weights','photos')
     when 'finance' then c in ('finance','feeding','inventory','debts')
   end, false)
   or coalesce(public.my_role() in ('worker','vet','finance') and c = any(public.my_extra()), false) $$;

create or replace function public.touch_seen() returns void language sql security definer set search_path='' as $$
 update public.profiles set last_seen=now() where user_id=auth.uid() and (last_seen is null or last_seen < now()-interval '1 minute') $$;
revoke execute on function public.touch_seen() from public, anon;
grant execute on function public.touch_seen() to authenticated;

drop function if exists public.admin_users();
create or replace function public.admin_users() returns table(user_id uuid,email text,role text,extra text[],last_seen timestamptz,last_sign_in_at timestamptz,created_at timestamptz,status text)
language plpgsql stable security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 return query select u.id,u.email::text,p.role,coalesce(p.extra,'{}'),p.last_seen,u.last_sign_in_at,u.created_at,r.status
  from auth.users u left join public.profiles p on p.user_id=u.id left join public.access_requests r on r.user_id=u.id
  order by greatest(p.last_seen,u.last_sign_in_at) desc nulls last, u.created_at desc;
end $$;
revoke execute on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated;

create or replace function public.set_user_access(uid uuid,new_role text,new_extra text[]) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if new_role not in ('admin','worker','vet','finance','backup') then raise exception 'bad role'; end if;
 if uid=auth.uid() and new_role<>'admin' then raise exception 'cannot demote yourself'; end if;
 if exists(select 1 from unnest(coalesce(new_extra,'{}')) x where x not in ('animals','breeding','health','feeding','inventory','weights','photos','finance','debts')) then raise exception 'bad section'; end if;
 update public.profiles set role=new_role, extra=coalesce(new_extra,'{}') where user_id=uid;
end $$;
revoke execute on function public.set_user_access(uuid,text,text[]) from public, anon;
grant execute on function public.set_user_access(uuid,text,text[]) to authenticated;

-- ===== Tasks the admin assigns to people =====
create table if not exists public.tasks(
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 200),
  notes text check (notes is null or length(notes)<=1000),
  due date,
  assigned_to uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open','done')),
  done_at timestamptz);
alter table public.tasks enable row level security;
drop policy if exists tasks_read on public.tasks;
create policy tasks_read on public.tasks for select to authenticated using ((select public.my_role())='admin' or assigned_to=(select auth.uid()));
create or replace function public.create_task(p_title text,p_notes text,p_due date,p_assignee uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if not exists(select 1 from public.profiles where user_id=p_assignee) then raise exception 'person has no role'; end if;
 insert into public.tasks(title,notes,due,assigned_to) values(trim(p_title),nullif(trim(coalesce(p_notes,'')),''),p_due,p_assignee);
end $$;
create or replace function public.set_task_done(tid uuid,is_done boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.tasks set status=case when is_done then 'done' else 'open' end, done_at=case when is_done then now() end
  where id=tid and (assigned_to=auth.uid() or public.my_role()='admin');
end $$;
create or replace function public.delete_task(tid uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 delete from public.tasks where id=tid;
end $$;
revoke execute on function public.create_task(text,text,date,uuid) from public, anon;
revoke execute on function public.set_task_done(uuid,boolean) from public, anon;
revoke execute on function public.delete_task(uuid) from public, anon;
grant execute on function public.create_task(text,text,date,uuid) to authenticated;
grant execute on function public.set_task_done(uuid,boolean) to authenticated;
grant execute on function public.delete_task(uuid) to authenticated;
revoke all on public.tasks from anon;

-- ===== The owner (first admin) cannot be changed or removed by anyone else =====
alter table public.profiles add column if not exists is_owner boolean not null default false;
update public.profiles set is_owner=true where user_id=(select id from auth.users where email='ADIGA@example.com');
create or replace function public.review_request(uid uuid,new_role text) returns void
language plpgsql security definer set search_path=public as $$
declare e text;
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if exists(select 1 from public.profiles where user_id=uid and is_owner) and uid<>auth.uid() then raise exception 'the owner is protected'; end if;
 if new_role is null then
  if uid=auth.uid() then raise exception 'cannot deny yourself'; end if;
  delete from public.profiles where user_id=uid;
  update public.access_requests set status='denied' where user_id=uid;
 else
  if new_role not in ('admin','worker','vet','finance','backup') then raise exception 'bad role'; end if;
  select email into e from public.access_requests where user_id=uid;
  insert into public.profiles(user_id,full_name,role) values(uid,split_part(coalesce(e,''),'@',1),new_role)
   on conflict(user_id) do update set role=excluded.role;
  update public.access_requests set status='approved' where user_id=uid;
 end if;
end $$;
create or replace function public.set_user_access(uid uuid,new_role text,new_extra text[]) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if exists(select 1 from public.profiles where user_id=uid and is_owner) then raise exception 'the owner is protected'; end if;
 if new_role not in ('admin','worker','vet','finance','backup') then raise exception 'bad role'; end if;
 if uid=auth.uid() and new_role<>'admin' then raise exception 'cannot demote yourself'; end if;
 if exists(select 1 from unnest(coalesce(new_extra,'{}')) x where x not in ('animals','breeding','health','feeding','inventory','weights','photos','finance','debts')) then raise exception 'bad section'; end if;
 update public.profiles set role=new_role, extra=coalesce(new_extra,'{}') where user_id=uid;
end $$;
drop function if exists public.admin_users();
create or replace function public.admin_users() returns table(user_id uuid,email text,role text,extra text[],last_seen timestamptz,last_sign_in_at timestamptz,created_at timestamptz,status text,is_owner boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 return query select u.id,u.email::text,p.role,coalesce(p.extra,'{}'),p.last_seen,u.last_sign_in_at,u.created_at,r.status,coalesce(p.is_owner,false)
  from auth.users u left join public.profiles p on p.user_id=u.id left join public.access_requests r on r.user_id=u.id
  order by greatest(p.last_seen,u.last_sign_in_at) desc nulls last, u.created_at desc;
end $$;
revoke execute on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated;

-- A person whose request was declined can ask again; it goes to the top of the admin's list
create or replace function public.request_again() returns void language sql security definer set search_path='' as $$
 update public.access_requests set status='pending', created_at=now() where user_id=auth.uid() and status='denied' $$;
revoke execute on function public.request_again() from public, anon;
grant execute on function public.request_again() to authenticated;

-- Admin can delete an account (never themselves, never the owner)
create or replace function public.delete_user(uid uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if uid=auth.uid() then raise exception 'cannot delete yourself'; end if;
 if exists(select 1 from public.profiles where user_id=uid and is_owner) then raise exception 'the owner is protected'; end if;
 delete from auth.users where id=uid;
end $$;
revoke execute on function public.delete_user(uuid) from public, anon;
grant execute on function public.delete_user(uuid) to authenticated;

-- ===== Forgot password for people without email: they ask, the admin approves =====
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.reset_requests(
  user_id uuid primary key references auth.users(id) on delete cascade,
  new_hash text,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','approved','denied')));
alter table public.reset_requests enable row level security;
revoke all on public.reset_requests from anon, authenticated;
create or replace function public.request_password_reset(p_login text,p_new text) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid;
begin
 if p_new is null or length(p_new)<8 or length(p_new)>72 then raise exception 'weak password'; end if;
 if (select count(*) from public.reset_requests where created_at>now()-interval '1 hour')>=30 then return; end if;
 select id into u from auth.users where lower(email)=lower(trim(p_login));
 if u is null then return; end if;
 insert into public.reset_requests(user_id,new_hash,created_at,status)
  values(u,extensions.crypt(p_new,extensions.gen_salt('bf',10)),now(),'pending')
  on conflict(user_id) do update set new_hash=excluded.new_hash,created_at=now(),status='pending';
end $$;
revoke execute on function public.request_password_reset(text,text) from public;
grant execute on function public.request_password_reset(text,text) to anon, authenticated;
create or replace function public.admin_reset_requests() returns table(user_id uuid,email text,created_at timestamptz,status text)
language plpgsql stable security definer set search_path='' as $$
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 return query select r.user_id,u.email::text,r.created_at,r.status from public.reset_requests r join auth.users u on u.id=r.user_id order by (r.status='pending') desc,r.created_at desc;
end $$;
revoke execute on function public.admin_reset_requests() from public, anon;
grant execute on function public.admin_reset_requests() to authenticated;
create or replace function public.review_reset(uid uuid,approve boolean) returns void
language plpgsql security definer set search_path='' as $$
declare h text;
begin
 if public.my_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
 if exists(select 1 from public.profiles where user_id=uid and is_owner) and uid<>auth.uid() then raise exception 'the owner is protected'; end if;
 select new_hash into h from public.reset_requests where user_id=uid and status='pending';
 if h is null then return; end if;
 if approve then
  update auth.users set encrypted_password=h, updated_at=now() where id=uid;
  delete from auth.refresh_tokens where user_id=uid::text;
  update public.reset_requests set status='approved',new_hash=null where user_id=uid;
 else
  update public.reset_requests set status='denied',new_hash=null where user_id=uid;
 end if;
end $$;
revoke execute on function public.review_reset(uuid,boolean) from public, anon;
grant execute on function public.review_reset(uuid,boolean) to authenticated;
