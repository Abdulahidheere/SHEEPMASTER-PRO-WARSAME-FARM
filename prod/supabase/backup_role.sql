-- Run once in Supabase > SQL Editor (after schema.sql).
-- Adds a "backup" role that can read everything and change nothing.
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('admin','worker','vet','finance','backup'));

create or replace function public.can_read(c text) returns boolean
language sql stable set search_path = '' as
$$ select public.can_write(c) or coalesce(public.my_role() is not null and c = 'settings', false)
     or coalesce(public.my_role() = 'backup', false)
     or coalesce(public.my_role() = 'finance' and c in ('animals','weights','photos'), false) $$;

-- First create the user backup@... in Authentication > Users, then put its email here:
insert into public.profiles (user_id, full_name, role)
select id, 'Backup', 'backup' from auth.users where email = 'backup@example.com';
