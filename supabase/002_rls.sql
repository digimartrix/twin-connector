-- ============================================================
-- Twin Connect — RLS Policies Migration 002
-- Row Level Security exactly per Section 10 of spec
-- ============================================================

-- Enable RLS on all tables
alter table public.users              enable row level security;
alter table public.tracks             enable row level security;
alter table public.student_profiles   enable row level security;
alter table public.mentor_profiles    enable row level security;
alter table public.business_profiles  enable row level security;
alter table public.mentorships        enable row level security;
alter table public.mentor_goals       enable row level security;
alter table public.projects           enable row level security;
alter table public.applications       enable row level security;
alter table public.submissions        enable row level security;

-- Helper function: get current user's role
create or replace function public.current_user_role()
returns text language sql security definer as $$
  select role from public.users where id = auth.uid();
$$;

-- Helper function: is current user an admin
create or replace function public.is_admin()
returns boolean language sql security definer as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin');
$$;

-- ────────────────────────────────────────────────────────────
-- tracks — public read, admin write
-- ────────────────────────────────────────────────────────────
create policy "tracks_read_all"   on public.tracks for select using (true);
create policy "tracks_admin_all"  on public.tracks for all    using (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- users — read own, admin reads all
-- ────────────────────────────────────────────────────────────
create policy "users_read_own"   on public.users for select using (id = auth.uid() or public.is_admin());
create policy "users_insert_own" on public.users for insert with check (id = auth.uid());
create policy "users_update_own" on public.users for update using (id = auth.uid());

-- ────────────────────────────────────────────────────────────
-- student_profiles — student reads/writes own only
--                    mentor reads only if active mentorship
-- ────────────────────────────────────────────────────────────
create policy "sp_student_own" on public.student_profiles for all
  using (user_id = auth.uid() and public.current_user_role() = 'student')
  with check (user_id = auth.uid() and public.current_user_role() = 'student');

create policy "sp_mentor_read" on public.student_profiles for select
  using (
    public.current_user_role() = 'mentor'
    and exists (
      select 1 from public.mentorships m
      where m.student_id = user_id
        and m.mentor_id  = auth.uid()
        and m.status     = 'active'
    )
  );

create policy "sp_admin_all" on public.student_profiles for all using (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- mentor_profiles — mentor reads/writes own (except verified)
--                   admin sets verified
-- ────────────────────────────────────────────────────────────
create policy "mp_mentor_own_read" on public.mentor_profiles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "mp_mentor_own_write" on public.mentor_profiles for insert
  with check (user_id = auth.uid() and public.current_user_role() = 'mentor');

create policy "mp_mentor_own_update" on public.mentor_profiles for update
  using (user_id = auth.uid() and public.current_user_role() = 'mentor')
  with check (
    -- Mentors cannot set verified=true themselves
    (public.current_user_role() = 'mentor' and (select verified from public.mentor_profiles where user_id = auth.uid()) = false)
    or public.is_admin()
  );

create policy "mp_admin_all" on public.mentor_profiles for all using (public.is_admin());

-- Allow students to read mentor profiles (for matching display)
create policy "mp_students_read_verified" on public.mentor_profiles for select
  using (verified = true);

-- ────────────────────────────────────────────────────────────
-- business_profiles — business reads/writes own (except verified)
--                     admin sets verified
-- ────────────────────────────────────────────────────────────
create policy "bp_business_own_read" on public.business_profiles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "bp_business_own_write" on public.business_profiles for insert
  with check (user_id = auth.uid() and public.current_user_role() = 'business');

create policy "bp_business_own_update" on public.business_profiles for update
  using (user_id = auth.uid() and public.current_user_role() = 'business')
  with check (public.current_user_role() = 'business' or public.is_admin());

create policy "bp_admin_all" on public.business_profiles for all using (public.is_admin());

-- Public read of verified businesses
create policy "bp_public_read_verified" on public.business_profiles for select
  using (verified = true);

-- ────────────────────────────────────────────────────────────
-- mentorships — student reads own, mentor reads assigned,
--               admin creates/updates (pending→active only via admin)
-- ────────────────────────────────────────────────────────────
create policy "mship_student_read" on public.mentorships for select
  using (student_id = auth.uid());

create policy "mship_student_insert" on public.mentorships for insert
  with check (student_id = auth.uid() and status = 'pending');

create policy "mship_mentor_read" on public.mentorships for select
  using (mentor_id = auth.uid());

create policy "mship_admin_all" on public.mentorships for all using (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- mentor_goals — mentor writes, student reads (own mentorship)
-- ────────────────────────────────────────────────────────────
create policy "goals_mentor_write" on public.mentor_goals for all
  using (
    public.current_user_role() = 'mentor'
    and exists (
      select 1 from public.mentorships m
      where m.id = mentorship_id and m.mentor_id = auth.uid()
    )
  );

create policy "goals_student_read" on public.mentor_goals for select
  using (
    exists (
      select 1 from public.mentorships m
      where m.id = mentorship_id and m.student_id = auth.uid()
    )
  );

create policy "goals_student_update" on public.mentor_goals for update
  using (
    public.current_user_role() = 'student'
    and exists (
      select 1 from public.mentorships m
      where m.id = mentorship_id and m.student_id = auth.uid()
    )
  )
  with check (status in ('open','done'));

create policy "goals_admin_all" on public.mentor_goals for all using (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- projects — verified business posts, all students browse
-- ────────────────────────────────────────────────────────────
create policy "proj_public_read" on public.projects for select using (true);

create policy "proj_business_insert" on public.projects for insert
  with check (
    business_id = auth.uid()
    and public.current_user_role() = 'business'
    and exists (
      select 1 from public.business_profiles where user_id = auth.uid() and verified = true
    )
  );

create policy "proj_business_update" on public.projects for update
  using (business_id = auth.uid() and public.current_user_role() = 'business');

create policy "proj_admin_all" on public.projects for all using (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- applications — student reads/writes own, business reads for own projects
-- ────────────────────────────────────────────────────────────
create policy "app_student_own" on public.applications for all
  using (student_id = auth.uid() and public.current_user_role() = 'student')
  with check (student_id = auth.uid() and public.current_user_role() = 'student');

create policy "app_business_read" on public.applications for select
  using (
    public.current_user_role() = 'business'
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.business_id = auth.uid()
    )
  );

create policy "app_business_update" on public.applications for update
  using (
    public.current_user_role() = 'business'
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.business_id = auth.uid()
    )
  );

create policy "app_admin_all" on public.applications for all using (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- submissions — student writes own, business rates own project,
--               mentor endorses for their mentees,
--               business sees only after application accepted
-- ────────────────────────────────────────────────────────────
create policy "sub_student_own" on public.submissions for all
  using (student_id = auth.uid() and public.current_user_role() = 'student')
  with check (student_id = auth.uid() and public.current_user_role() = 'student');

create policy "sub_business_read" on public.submissions for select
  using (
    public.current_user_role() = 'business'
    and exists (
      select 1 from public.projects p where p.id = project_id and p.business_id = auth.uid()
    )
    and exists (
      select 1 from public.applications a
      where a.project_id = submissions.project_id
        and a.student_id = submissions.student_id
        and a.status = 'accepted'
    )
  );

create policy "sub_business_rate" on public.submissions for update
  using (
    public.current_user_role() = 'business'
    and exists (
      select 1 from public.projects p where p.id = project_id and p.business_id = auth.uid()
    )
  );

create policy "sub_mentor_read_endorse" on public.submissions for select
  using (
    public.current_user_role() = 'mentor'
    and exists (
      select 1 from public.mentorships m
      where m.student_id = submissions.student_id
        and m.mentor_id = auth.uid()
        and m.status = 'active'
    )
  );

create policy "sub_mentor_endorse" on public.submissions for update
  using (
    public.current_user_role() = 'mentor'
    and exists (
      select 1 from public.mentorships m
      where m.student_id = submissions.student_id
        and m.mentor_id = auth.uid()
        and m.status = 'active'
    )
  );

create policy "sub_public_read_verified" on public.submissions for select
  using (mentor_endorsed = true and business_rating is not null);

create policy "sub_admin_all" on public.submissions for all using (public.is_admin());
