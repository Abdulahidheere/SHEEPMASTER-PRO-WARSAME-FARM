-- SheepMaster Pro: run once in Supabase > SQL Editor
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null check (role in ('admin','worker','vet','finance'))
);

create table public.records (
  collection text not null check (collection in
    ('animals','breeding','health','feeding','finance','inventory','employees','weights','photos','settings','debts')),
  id text not null,
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (collection, id)
);

create function public.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from public.profiles where user_id = auth.uid() $$;

create function public.can_write(c text) returns boolean
language sql stable set search_path = '' as
$$ select coalesce(case public.my_role()
     when 'admin'   then true
     when 'worker'  then c in ('animals','breeding','health','feeding','inventory','weights','photos')
     when 'vet'     then c in ('animals','breeding','health','weights','photos')
     when 'finance' then c in ('finance','feeding','inventory','debts')
   end, false) $$;

create function public.can_read(c text) returns boolean
language sql stable set search_path = '' as
$$ select public.can_write(c) or coalesce(public.my_role() is not null and c = 'settings', false) or coalesce(public.my_role() = 'finance' and c in ('animals','weights','photos'), false) $$;

create function public.stamp() returns trigger language plpgsql set search_path = '' as
$$ begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create trigger stamp before insert or update on public.records
  for each row execute function public.stamp();

alter table public.profiles enable row level security;
alter table public.records  enable row level security;

-- Each user can only see their own role. Roles are changed in the dashboard.
create policy own_profile on public.profiles for select to authenticated
  using (user_id = auth.uid());

create policy read_records on public.records for select to authenticated
  using (public.can_read(collection));
create policy add_records on public.records for insert to authenticated
  with check (public.can_write(collection));
create policy edit_records on public.records for update to authenticated
  using (public.can_write(collection)) with check (public.can_write(collection));
-- No delete policy: the app marks records as deleted so other devices learn about it.

revoke all on public.profiles, public.records from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.records to authenticated;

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
