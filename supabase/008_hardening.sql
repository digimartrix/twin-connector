-- ────────────────────────────────────────────────────────────
-- 008_hardening.sql — Phase 5c: privilege-escalation guards (triggers)
-- ────────────────────────────────────────────────────────────
-- RLS cannot express column-level rules ("student may edit work_link but
-- never business_rating"), so these BEFORE triggers pin privileged columns
-- for untrusted JWT roles (anon / authenticated).
--
-- Bypassed by: service_role (backend API), admins, and direct SQL with no
-- JWT (psql / SQL editor). Guards pin-and-continue (RAISE NOTICE) instead
-- of raising, except self-granting the admin role on insert, which raises.
--
-- Safe under ANY live policy set (002-only / 003 / 006 / union): triggers
-- are policy-independent. Idempotent: safe to re-run.
--
-- Run in the Supabase SQL Editor AFTER your schema + RLS files.
-- ────────────────────────────────────────────────────────────

-- ── Helpers (self-contained; same semantics as 002) ──────────
create or replace function public.current_user_role()
returns text language sql security definer stable as $$
  select role from public.users where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin');
$$;

-- True when the request is NOT an untrusted JWT call: backend service key,
-- admin JWT, or direct SQL with no JWT at all (superuser / SQL editor).
create or replace function public.is_trusted_request()
returns boolean language sql stable as $$
  select coalesce(auth.role(), '') not in ('anon', 'authenticated')
     or public.is_admin();
$$;

-- ── users: role / status / id are admin-only ─────────────────
create or replace function public.guard_users_write()
returns trigger language plpgsql security definer as $$
begin
  if public.is_trusted_request() then
    return new;
  end if;

  if TG_OP = 'INSERT' then
    if new.role not in ('student', 'mentor', 'business') then
      raise exception 'twin-connect hardening: role "%" cannot be self-assigned', new.role;
    end if;
    -- Registration always starts active; admins change status afterwards.
    new.status := 'active';
    return new;
  end if;

  -- UPDATE: pin identity columns, allow display fields (full_name/phone/email).
  if new.id is distinct from old.id then
    new.id := old.id;
    raise notice 'twin-connect hardening: users.id change blocked';
  end if;
  if new.role is distinct from old.role then
    new.role := old.role;
    raise notice 'twin-connect hardening: users.role change blocked (admin-only)';
  end if;
  if new.status is distinct from old.status then
    new.status := old.status;
    raise notice 'twin-connect hardening: users.status change blocked (admin-only)';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_users_write on public.users;
create trigger trg_guard_users_write
  before insert or update on public.users
  for each row execute function public.guard_users_write();

-- ── mentor/business profiles: verified is admin-only ─────────
-- Shared by mentor_profiles and business_profiles (same column).
create or replace function public.guard_profile_verified()
returns trigger language plpgsql security definer as $$
begin
  if public.is_trusted_request() then
    return new;
  end if;

  if TG_OP = 'INSERT' then
    if new.verified is distinct from false then
      new.verified := false;
      raise notice 'twin-connect hardening: %.verified pinned to false (admin-only)', TG_TABLE_NAME;
    end if;
    return new;
  end if;

  if new.verified is distinct from old.verified then
    new.verified := old.verified;
    raise notice 'twin-connect hardening: %.verified change blocked (admin-only)', TG_TABLE_NAME;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_mentor_verified on public.mentor_profiles;
create trigger trg_guard_mentor_verified
  before insert or update on public.mentor_profiles
  for each row execute function public.guard_profile_verified();

drop trigger if exists trg_guard_business_verified on public.business_profiles;
create trigger trg_guard_business_verified
  before insert or update on public.business_profiles
  for each row execute function public.guard_profile_verified();

-- ── applications: students cannot flip status ────────────────
-- (Only the owning business — via the accept flow — plus admin/backend may.)
create or replace function public.guard_applications_write()
returns trigger language plpgsql security definer as $$
declare
  v_business_id uuid;
begin
  if public.is_trusted_request() then
    return new;
  end if;

  if TG_OP = 'INSERT' then
    if new.status is distinct from 'applied' then
      new.status := 'applied';
      raise notice 'twin-connect hardening: applications.status pinned to applied';
    end if;
    return new;
  end if;

  -- UPDATE
  if new.status is distinct from old.status then
    select p.business_id into v_business_id
      from public.projects p where p.id = new.project_id;
    if v_business_id is distinct from auth.uid() then
      new.status := old.status;
      raise notice 'twin-connect hardening: applications.status change blocked (business-only)';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_applications_write on public.applications;
create trigger trg_guard_applications_write
  before insert or update on public.applications
  for each row execute function public.guard_applications_write();

-- ── submissions: per-role writable columns ───────────────────
-- student: work_link only · business (own project): rating + feedback ·
-- mentor (active): endorsement + feedback · everyone else: nothing.
create or replace function public.guard_submissions_write()
returns trigger language plpgsql security definer as $$
declare
  v_is_student boolean;
  v_is_business boolean;
  v_is_mentor boolean;
begin
  if public.is_trusted_request() then
    return new;
  end if;

  if TG_OP = 'INSERT' then
    -- Nobody mints pre-rated / pre-endorsed work directly.
    new.business_rating := null;
    new.business_feedback := null;
    new.mentor_endorsed := false;
    new.mentor_feedback := null;
    return new;
  end if;

  -- UPDATE: resolve the caller's relationship to this submission.
  v_is_student := old.student_id is not distinct from auth.uid();
  select exists (
    select 1 from public.projects p
     where p.id = old.project_id and p.business_id = auth.uid()
  ) into v_is_business;
  select exists (
    select 1 from public.mentorships m
     where m.student_id = old.student_id
       and m.mentor_id = auth.uid()
       and m.status = 'active'
  ) into v_is_mentor;

  if v_is_student and not (v_is_business or v_is_mentor) then
    new.business_rating := old.business_rating;
    new.business_feedback := old.business_feedback;
    new.mentor_endorsed := old.mentor_endorsed;
    new.mentor_feedback := old.mentor_feedback;
    new.project_id := old.project_id;
    new.student_id := old.student_id;
    raise notice 'twin-connect hardening: submissions pinned to work_link (student)';
  elsif v_is_business then
    new.mentor_endorsed := old.mentor_endorsed;
    new.mentor_feedback := old.mentor_feedback;
    new.work_link := old.work_link;
    new.project_id := old.project_id;
    new.student_id := old.student_id;
    raise notice 'twin-connect hardening: submissions pinned to rating (business)';
  elsif v_is_mentor then
    new.business_rating := old.business_rating;
    new.business_feedback := old.business_feedback;
    new.work_link := old.work_link;
    new.project_id := old.project_id;
    new.student_id := old.student_id;
    raise notice 'twin-connect hardening: submissions pinned to endorsement (mentor)';
  else
    -- Stranger (RLS should already block; belt-and-braces): freeze the row.
    new := old;
    raise notice 'twin-connect hardening: submissions update blocked (stranger)';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_submissions_write on public.submissions;
create trigger trg_guard_submissions_write
  before insert or update on public.submissions
  for each row execute function public.guard_submissions_write();

-- ── mentor_goals: students may only flip status ──────────────
create or replace function public.guard_goals_update()
returns trigger language plpgsql security definer as $$
declare
  v_student_id uuid;
  v_mentor_id uuid;
begin
  if public.is_trusted_request() then
    return new;
  end if;

  select m.student_id, m.mentor_id into v_student_id, v_mentor_id
    from public.mentorships m where m.id = old.mentorship_id;

  if auth.uid() is not distinct from v_mentor_id then
    return new; -- mentors own their goals fully
  elsif auth.uid() is not distinct from v_student_id then
    new.goal_text := old.goal_text;
    new.due_date := old.due_date;
    new.mentorship_id := old.mentorship_id;
    raise notice 'twin-connect hardening: mentor_goals pinned to status (student)';
    return new;
  else
    new := old;
    raise notice 'twin-connect hardening: mentor_goals update blocked (stranger)';
    return new;
  end if;
end;
$$;

drop trigger if exists trg_guard_goals_update on public.mentor_goals;
create trigger trg_guard_goals_update
  before update on public.mentor_goals
  for each row execute function public.guard_goals_update();
