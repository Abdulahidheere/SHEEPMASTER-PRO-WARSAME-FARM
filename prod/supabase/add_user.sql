-- 1) Create the user in Supabase > Authentication > Users > Add user
-- 2) Change the email, name and role below, then run. Roles: admin, worker, vet, finance
insert into public.profiles (user_id, full_name, role)
select id, 'Magaca Qofka', 'admin' from auth.users where email = 'email@example.com'
on conflict (user_id) do update set role = excluded.role, full_name = excluded.full_name;

-- To remove someone's access:
-- delete from public.profiles where user_id = (select id from auth.users where email = 'email@example.com');
