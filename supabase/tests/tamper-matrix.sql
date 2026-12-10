-- Seed (run as superuser, no JWT set -> triggers bypass) then tamper matrix.
-- Each test emits PASS/FAIL via RAISE NOTICE. RLS is bypassed for the
-- superuser; these tests exercise the 008 TRIGGERS only.

-- ── Seed ──────────────────────────────────────────────────────
insert into public.users(id, role, full_name, email, status) values
  ('11111111-1111-1111-1111-111111111111', 'admin', 'Admin', 'a@x', 'active'),
  ('22222222-2222-2222-2222-222222222222', 'student', 'Stu One', 's1@x', 'active'),
  ('33333333-3333-3333-3333-333333333333', 'student', 'Stu Two', 's2@x', 'active'),
  ('44444444-4444-4444-4444-444444444444', 'mentor', 'Men One', 'm1@x', 'active'),
  ('55555555-5555-5555-5555-555555555555', 'mentor', 'Men Two', 'm2@x', 'active'),
  ('66666666-6666-6666-6666-666666666666', 'business', 'Biz One', 'b1@x', 'active');
insert into public.tracks(id, name) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Tech');
insert into public.mentor_profiles(user_id, company, verified) values
  ('44444444-4444-4444-4444-444444444444', 'Acme', true),
  ('55555555-5555-5555-5555-555555555555', 'Other', false);
insert into public.business_profiles(user_id, company_name, verified) values
  ('66666666-6666-6666-6666-666666666666', 'Acme Inc', true);
insert into public.student_profiles(user_id, college_name) values
  ('22222222-2222-2222-2222-222222222222', 'Test College');
insert into public.mentorships(id, student_id, mentor_id, status) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
   '22222222-2222-2222-2222-222222222222',
   '44444444-4444-4444-4444-444444444444', 'active');
insert into public.mentor_goals(id, mentorship_id, goal_text, status) values
  ('cccccccc-cccc-cccc-cccc-cccccccccccc',
   'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Do the thing', 'open');
insert into public.projects(id, business_id, title, status) values
  ('dddddddd-dddd-dddd-dddd-dddddddddddd',
   '66666666-6666-6666-6666-666666666666', 'Website', 'open');
insert into public.applications(id, project_id, student_id, cover_note, status) values
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
   'dddddddd-dddd-dddd-dddd-dddddddddddd',
   '22222222-2222-2222-2222-222222222222', 'hire me', 'applied');
insert into public.submissions(id, project_id, student_id, work_link) values
  ('ffffffff-ffff-ffff-ffff-ffffffffffff',
   'dddddddd-dddd-dddd-dddd-dddddddddddd',
   '22222222-2222-2222-2222-222222222222', 'https://x/y');

-- Helper: act as a JWT role
-- usage: perform set_config('test.uid', '<uuid>', false); perform set_config('test.role', 'authenticated', false);

do $$ begin
-- U1: self-grant admin on insert -> must RAISE
perform set_config('test.uid', '77777777-7777-7777-7777-777777777777', false);
perform set_config('test.role', 'authenticated', false);
begin
  insert into public.users(id, role, full_name) values ('77777777-7777-7777-7777-777777777777', 'admin', 'Hacker');
  raise notice 'FAIL U1 self-grant admin insert allowed';
exception when others then
  raise notice 'PASS U1 self-grant admin insert blocked (%)', left(SQLERRM, 60);
end;

-- U2: legit mentor insert with suspended status -> forced active
begin
  insert into public.users(id, role, full_name, status) values ('77777777-7777-7777-7777-777777777777', 'mentor', 'New', 'suspended');
  if (select status from public.users where id = '77777777-7777-7777-7777-777777777777') = 'active'
     and (select role from public.users where id = '77777777-7777-7777-7777-777777777777') = 'mentor' then
    raise notice 'PASS U2 mentor insert ok, status forced active';
  else
    raise notice 'FAIL U2 mentor insert wrong state';
  end if;
end;
delete from public.users where id = '77777777-7777-7777-7777-777777777777';

-- U3: student escalates own role -> pinned, display edit applies
perform set_config('test.uid', '22222222-2222-2222-2222-222222222222', false);
update public.users set role = 'admin', full_name = 'Stu Renamed' where id = '22222222-2222-2222-2222-222222222222';
if (select role from public.users where id = '22222222-2222-2222-2222-222222222222') = 'student'
   and (select full_name from public.users where id = '22222222-2222-2222-2222-222222222222') = 'Stu Renamed' then
  raise notice 'PASS U3 role pinned, name saved';
else
  raise notice 'FAIL U3 role escalation or name lost';
end if;

-- U4: id change -> pinned (no error)
update public.users set id = '99999999-9999-9999-9999-999999999999' where id = '22222222-2222-2222-2222-222222222222';
if exists (select 1 from public.users where id = '22222222-2222-2222-2222-222222222222') then
  raise notice 'PASS U4 id change pinned';
else
  raise notice 'FAIL U4 id changed';
end if;

-- U5: service_role bypass (backend) -> allowed
perform set_config('test.role', 'service_role', false);
update public.users set role = 'mentor' where id = '22222222-2222-2222-2222-222222222222';
if (select role from public.users where id = '22222222-2222-2222-2222-222222222222') = 'mentor' then
  raise notice 'PASS U5 service_role bypass works';
else
  raise notice 'FAIL U5 service_role blocked (backend would break!)';
end if;
update public.users set role = 'student' where id = '22222222-2222-2222-2222-222222222222';

-- U6: direct SQL, no JWT (superuser/SQL editor) -> allowed
perform set_config('test.uid', '', false);
perform set_config('test.role', '', false);
update public.users set role = 'mentor' where id = '22222222-2222-2222-2222-222222222222';
if (select role from public.users where id = '22222222-2222-2222-2222-222222222222') = 'mentor' then
  raise notice 'PASS U6 no-JWT SQL bypass works';
else
  raise notice 'FAIL U6 no-JWT SQL blocked';
end if;
update public.users set role = 'student' where id = '22222222-2222-2222-2222-222222222222';
end $$;

do $$ begin
-- P1: unverified mentor self-verifies -> pinned false
perform set_config('test.uid', '55555555-5555-5555-5555-555555555555', false);
perform set_config('test.role', 'authenticated', false);
update public.mentor_profiles set verified = true, company = 'NewCo' where user_id = '55555555-5555-5555-5555-555555555555';
if (select verified from public.mentor_profiles where user_id = '55555555-5555-5555-5555-555555555555') = false
   and (select company from public.mentor_profiles where user_id = '55555555-5555-5555-5555-555555555555') = 'NewCo' then
  raise notice 'PASS P1 mentor self-verify pinned, company saved';
else
  raise notice 'FAIL P1 mentor self-verify allowed';
end if;

-- P2: admin verifies -> allowed
perform set_config('test.uid', '11111111-1111-1111-1111-111111111111', false);
update public.mentor_profiles set verified = true where user_id = '55555555-5555-5555-5555-555555555555';
if (select verified from public.mentor_profiles where user_id = '55555555-5555-5555-5555-555555555555') = true then
  raise notice 'PASS P2 admin verify allowed';
else
  raise notice 'FAIL P2 admin verify blocked';
end if;
update public.mentor_profiles set verified = false where user_id = '55555555-5555-5555-5555-555555555555';

-- P3: insert profile pre-verified -> forced false
perform set_config('test.uid', '88888888-8888-8888-8888-888888888888', false);
insert into public.users(id, role, full_name) values ('88888888-8888-8888-8888-888888888888', 'mentor', 'Tmp');
insert into public.mentor_profiles(user_id, company, verified) values ('88888888-8888-8888-8888-888888888888', 'Evil', true);
if (select verified from public.mentor_profiles where user_id = '88888888-8888-8888-8888-888888888888') = false then
  raise notice 'PASS P3 pre-verified insert sanitized';
else
  raise notice 'FAIL P3 pre-verified insert allowed';
end if;
delete from public.mentor_profiles where user_id = '88888888-8888-8888-8888-888888888888';
delete from public.users where id = '88888888-8888-8888-8888-888888888888';

-- P4: business self-verify -> pinned; legit edit ok
perform set_config('test.uid', '66666666-6666-6666-6666-666666666666', false);
update public.business_profiles set verified = false where user_id = '66666666-6666-6666-6666-666666666666';
if (select verified from public.business_profiles where user_id = '66666666-6666-6666-6666-666666666666') = true then
  raise notice 'PASS P4 business un-verify pinned (stays true)';
else
  raise notice 'FAIL P4 business changed verified';
end if;
end $$;

do $$ begin
-- A1: student inserts pre-accepted application -> forced applied
perform set_config('test.uid', '33333333-3333-3333-3333-333333333333', false);
perform set_config('test.role', 'authenticated', false);
insert into public.applications(project_id, student_id, cover_note, status) values
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333', 'x', 'accepted');
if (select status from public.applications where student_id = '33333333-3333-3333-3333-333333333333') = 'applied' then
  raise notice 'PASS A1 pre-accepted insert forced to applied';
else
  raise notice 'FAIL A1 pre-accepted insert allowed';
end if;
delete from public.applications where student_id = '33333333-3333-3333-3333-333333333333';

-- A2: student flips own status -> pinned; cover_note ok
perform set_config('test.uid', '22222222-2222-2222-2222-222222222222', false);
update public.applications set status = 'accepted', cover_note = 'updated' where id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
if (select status from public.applications where id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee') = 'applied'
   and (select cover_note from public.applications where id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee') = 'updated' then
  raise notice 'PASS A2 student status flip pinned, note saved';
else
  raise notice 'FAIL A2 student status flip allowed';
end if;

-- A3: owning business accepts -> allowed
perform set_config('test.uid', '66666666-6666-6666-6666-666666666666', false);
update public.applications set status = 'accepted' where id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
if (select status from public.applications where id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee') = 'accepted' then
  raise notice 'PASS A3 owning business accept allowed';
else
  raise notice 'FAIL A3 owning business accept blocked';
end if;
update public.applications set status = 'applied' where id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
end $$;

do $$ begin
-- S1: student inserts pre-rated+endorsed submission -> sanitized
-- (uses S2: SUB1 already occupies the (P1,S1) pair under 007's UNIQUE)
perform set_config('test.uid', '33333333-3333-3333-3333-333333333333', false);
perform set_config('test.role', 'authenticated', false);
insert into public.submissions(project_id, student_id, work_link, business_rating, business_feedback, mentor_endorsed, mentor_feedback)
  values ('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333', 'https://evil/fake', 5, 'great', true, 'yes');
if (select business_rating is null and mentor_endorsed = false and work_link = 'https://evil/fake'
    from public.submissions where work_link = 'https://evil/fake') then
  raise notice 'PASS S1 pre-verified insert sanitized';
else
  raise notice 'FAIL S1 pre-verified insert allowed (fake portfolio!)';
end if;
delete from public.submissions where work_link = 'https://evil/fake';

-- S2: student self-rates -> pinned; work_link edit ok
perform set_config('test.uid', '22222222-2222-2222-2222-222222222222', false);
perform set_config('test.role', 'authenticated', false);
update public.submissions set business_rating = 5, work_link = 'https://x/v2' where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
if (select business_rating from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') is null
   and (select work_link from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') = 'https://x/v2' then
  raise notice 'PASS S2 student self-rate pinned, link saved';
else
  raise notice 'FAIL S2 student self-rate allowed';
end if;

-- S3: owning business rates -> allowed; cannot endorse
perform set_config('test.uid', '66666666-6666-6666-6666-666666666666', false);
update public.submissions set business_rating = 4, business_feedback = 'good', mentor_endorsed = true where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
if (select business_rating from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') = 4
   and (select mentor_endorsed from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') = false then
  raise notice 'PASS S3 business rates, endorsement pinned';
else
  raise notice 'FAIL S3 business column rules wrong';
end if;
update public.submissions set business_rating = null, business_feedback = null where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

-- S4: active mentor endorses -> allowed; cannot rate
perform set_config('test.uid', '44444444-4444-4444-4444-444444444444', false);
update public.submissions set mentor_endorsed = true, mentor_feedback = 'ok', business_rating = 5 where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
if (select mentor_endorsed from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') = true
   and (select business_rating from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') is null then
  raise notice 'PASS S4 mentor endorses, rating pinned';
else
  raise notice 'FAIL S4 mentor column rules wrong';
end if;
update public.submissions set mentor_endorsed = false, mentor_feedback = null where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

-- S5: stranger mentor edits -> frozen
perform set_config('test.uid', '55555555-5555-5555-5555-555555555555', false);
update public.submissions set work_link = 'https://evil/hijack' where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
if (select work_link from public.submissions where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff') = 'https://x/v2' then
  raise notice 'PASS S5 stranger edit frozen';
else
  raise notice 'FAIL S5 stranger edit allowed';
end if;
end $$;

do $$ declare v_before text; begin
-- G1: own student completes goal -> allowed
perform set_config('test.uid', '22222222-2222-2222-2222-222222222222', false);
perform set_config('test.role', 'authenticated', false);
update public.mentor_goals set status = 'done' where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
if (select status from public.mentor_goals where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc') = 'done' then
  raise notice 'PASS G1 student completes goal';
else
  raise notice 'FAIL G1 student completion blocked';
end if;
update public.mentor_goals set status = 'open' where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';

-- G2: student rewrites goal text -> pinned (must stay unchanged)
select goal_text into v_before from public.mentor_goals where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
update public.mentor_goals set goal_text = 'hacked' where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
if (select goal_text from public.mentor_goals where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc') = v_before then
  raise notice 'PASS G2 student text rewrite pinned';
else
  raise notice 'FAIL G2 student text rewrite allowed';
end if;

-- G3: mentor edits goal -> allowed
perform set_config('test.uid', '44444444-4444-4444-4444-444444444444', false);
update public.mentor_goals set goal_text = 'Do the thing v2' where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
if (select goal_text from public.mentor_goals where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc') = 'Do the thing v2' then
  raise notice 'PASS G3 mentor edit allowed';
else
  raise notice 'FAIL G3 mentor edit blocked';
end if;

-- G4: stranger student flips status -> pinned
perform set_config('test.uid', '33333333-3333-3333-3333-333333333333', false);
update public.mentor_goals set status = 'done' where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
if (select status from public.mentor_goals where id = 'cccccccc-cccc-cccc-cccc-cccccccccccc') = 'open' then
  raise notice 'PASS G4 stranger goal flip pinned';
else
  raise notice 'FAIL G4 stranger goal flip allowed';
end if;
end $$;
