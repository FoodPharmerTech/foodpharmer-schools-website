-- Who may use each table at all. This project doesn't grant table access
-- automatically, so it is spelled out here. Row Level Security (0001) then
-- limits which rows each one sees.

-- Server code (secret key): everything.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;

-- The public key: only the keep-alive row (no personal data).
grant select on public.keep_alive to anon, authenticated;

-- A signed-in person: their own profile and school (RLS policies in 0001).
grant select on public.profiles, public.schools to authenticated;
