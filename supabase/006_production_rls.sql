-- ============================================================
-- Twin Connect — Production RLS Hardening Migration 006
-- Idempotent: drops any existing permissive or duplicate policies
-- and enforces strict auth.uid()-scoped Row Level Security.
-- ============================================================

-- 1. Drop permissive public policies from 003_permissive_rls.sql
drop policy if exists "users_public_select" on public.users;
drop policy if exists "users_public_insert" on public.users;
drop policy if exists "users_public_update" on public.users;

drop policy if exists "sp_public_select" on public.student_profiles;
drop policy if exists "sp_public_insert" on public.student_profiles;
drop policy if exists "sp_public_update" on public.student_profiles;

drop policy if exists "mp_public_select" on public.mentor_profiles;
drop policy if exists "mp_public_insert" on public.mentor_profiles;
drop policy if exists "mp_public_update" on public.mentor_profiles;

drop policy if exists "bp_public_select" on public.business_profiles;
drop policy if exists "bp_public_insert" on public.business_profiles;
drop policy if exists "bp_public_update" on public.business_profiles;

drop policy if exists "mentorships_public_all" on public.mentorships;
drop policy if exists "mentor_goals_public_all" on public.mentor_goals;
drop policy if exists "applications_public_all" on public.applications;
drop policy if exists "submissions_public_all" on public.submissions;

-- 2. Drop target policies if they already exist (idempotent re-run)
drop policy if exists "users_read_own" on public.users;
drop policy if exists "users_insert_own" on public.users;
drop policy if exists "users_update_own" on public.users;

drop policy if exists "sp_student_own" on public.student_profiles;
drop policy if exists "mp_mentor_own" on public.mentor_profiles;
drop policy if exists "bp_business_own" on public.business_profiles;

drop policy if exists "mentorships_participant_read" on public.mentorships;
drop policy if exists "mentorships_student_request" on public.mentorships;

drop policy if exists "applications_participant_read" on public.applications;
drop policy if exists "applications_student_insert" on public.applications;

drop policy if exists "submissions_participant_read" on public.submissions;
drop policy if exists "submissions_student_insert" on public.submissions;

-- 3. Restore strict authenticated policies
create policy "users_read_own" on public.users
  for select using (auth.uid() = id);
create policy "users_insert_own" on public.users
  for insert with check (auth.uid() = id);
create policy "users_update_own" on public.users
  for update using (auth.uid() = id);

create policy "sp_student_own" on public.student_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "mp_mentor_own" on public.mentor_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "bp_business_own" on public.business_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "mentorships_participant_read" on public.mentorships
  for select using (auth.uid() = student_id or auth.uid() = mentor_id);
create policy "mentorships_student_request" on public.mentorships
  for insert with check (auth.uid() = student_id);

create policy "applications_participant_read" on public.applications
  for select using (
    auth.uid() = student_id
    or exists (select 1 from public.projects p where p.id = project_id and p.business_id = auth.uid())
  );
create policy "applications_student_insert" on public.applications
  for insert with check (auth.uid() = student_id);

create policy "submissions_participant_read" on public.submissions
  for select using (
    auth.uid() = student_id
    or exists (select 1 from public.projects p where p.id = project_id and p.business_id = auth.uid())
    or exists (select 1 from public.mentorships m where m.student_id = submissions.student_id and m.mentor_id = auth.uid() and m.status = 'active')
  );
create policy "submissions_student_insert" on public.submissions
  for insert with check (auth.uid() = student_id);
