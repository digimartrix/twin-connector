-- Test setup: stub Supabase auth schema (auth.uid/auth.role read test GUCs),
-- then the caller applies 001, 002, 008 and this seed.
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create or replace function auth.role() returns text language sql stable as
$$ select nullif(current_setting('test.role', true), '') $$;

-- Fixed test identities
insert into auth.users(id) values
  ('11111111-1111-1111-1111-111111111111'), -- admin
  ('22222222-2222-2222-2222-222222222222'), -- student S1
  ('33333333-3333-3333-3333-333333333333'), -- student S2 (stranger)
  ('44444444-4444-4444-4444-444444444444'), -- mentor M1 (active for S1)
  ('55555555-5555-5555-5555-555555555555'), -- mentor M2 (stranger)
  ('66666666-6666-6666-6666-666666666666'), -- business B1 (owns P1)
  ('77777777-7777-7777-7777-777777777777'), -- fresh user U9 (insert tests)
  ('88888888-8888-8888-8888-888888888888'); -- fresh user U8 (insert tests)
