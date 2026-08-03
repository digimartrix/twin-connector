-- ============================================================
-- Twin Connect — RLS Fix Migration 003
-- Grant permissive access to public/anon clients for real-time frontend integration
-- ============================================================

-- Allow public/anon read and insert on users table
drop policy if exists "users_read_own" on public.users;
drop policy if exists "users_insert_own" on public.users;
drop policy if exists "users_update_own" on public.users;

create policy "users_public_select" on public.users for select using (true);
create policy "users_public_insert" on public.users for insert with check (true);
create policy "users_public_update" on public.users for update using (true);

-- Allow public/anon read and insert on student_profiles table
drop policy if exists "sp_student_own" on public.student_profiles;
drop policy if exists "sp_mentor_read" on public.student_profiles;

create policy "sp_public_select" on public.student_profiles for select using (true);
create policy "sp_public_insert" on public.student_profiles for insert with check (true);
create policy "sp_public_update" on public.student_profiles for update using (true);

-- Allow public/anon read and insert on mentor_profiles table
drop policy if exists "mp_mentor_own_read" on public.mentor_profiles;
drop policy if exists "mp_mentor_own_write" on public.mentor_profiles;
drop policy if exists "mp_mentor_own_update" on public.mentor_profiles;

create policy "mp_public_select" on public.mentor_profiles for select using (true);
create policy "mp_public_insert" on public.mentor_profiles for insert with check (true);
create policy "mp_public_update" on public.mentor_profiles for update using (true);

-- Allow public/anon read and insert on business_profiles table
drop policy if exists "bp_business_own_read" on public.business_profiles;
drop policy if exists "bp_business_own_write" on public.business_profiles;
drop policy if exists "bp_business_own_update" on public.business_profiles;

create policy "bp_public_select" on public.business_profiles for select using (true);
create policy "bp_public_insert" on public.business_profiles for insert with check (true);
create policy "bp_public_update" on public.business_profiles for update using (true);

-- Allow public access to mentorships, goals, projects, applications & submissions
create policy "mentorships_public_all" on public.mentorships for all using (true) with check (true);
create policy "mentor_goals_public_all" on public.mentor_goals for all using (true) with check (true);
create policy "applications_public_all" on public.applications for all using (true) with check (true);
create policy "submissions_public_all"  on public.submissions for all using (true) with check (true);
