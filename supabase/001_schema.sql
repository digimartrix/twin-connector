-- ============================================================
-- Twin Connect — Schema Migration 001
-- 10 tables, UUID primary keys, created_at/updated_at on all
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- 1. tracks
-- ────────────────────────────────────────────────────────────
create table if not exists public.tracks (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  accent_hex  text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 2. users  (mirrors auth.users, holds role + meta)
-- ────────────────────────────────────────────────────────────
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null check (role in ('student','mentor','business','admin')),
  full_name   text,
  email       text,
  phone       text,
  status      text default 'active' check (status in ('active','suspended','pending')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 3. student_profiles
-- ────────────────────────────────────────────────────────────
create table if not exists public.student_profiles (
  user_id       uuid primary key references public.users(id) on delete cascade,
  college_name  text,
  year_of_study int check (year_of_study between 1 and 6),
  track_id      uuid references public.tracks(id),
  skills        text[] default '{}',
  bio           text,
  resume_url    text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 4. mentor_profiles
-- ────────────────────────────────────────────────────────────
create table if not exists public.mentor_profiles (
  user_id          uuid primary key references public.users(id) on delete cascade,
  company          text,
  designation      text,
  track_id         uuid references public.tracks(id),
  years_experience int default 0,
  max_students     int default 5,
  verified         boolean default false,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 5. business_profiles
-- ────────────────────────────────────────────────────────────
create table if not exists public.business_profiles (
  user_id      uuid primary key references public.users(id) on delete cascade,
  company_name text not null,
  industry     text,
  website      text,
  verified     boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 6. mentorships
-- ────────────────────────────────────────────────────────────
create table if not exists public.mentorships (
  id         uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.users(id),
  mentor_id  uuid references public.users(id),
  track_id   uuid references public.tracks(id),
  status     text default 'pending' check (status in ('pending','active','completed','ended')),
  started_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 7. mentor_goals
-- ────────────────────────────────────────────────────────────
create table if not exists public.mentor_goals (
  id             uuid primary key default uuid_generate_v4(),
  mentorship_id  uuid not null references public.mentorships(id) on delete cascade,
  goal_text      text not null,
  status         text default 'open' check (status in ('open','done')),
  due_date       date,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 8. projects
-- ────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id               uuid primary key default uuid_generate_v4(),
  business_id      uuid not null references public.users(id),
  track_id         uuid references public.tracks(id),
  title            text not null,
  description      text,
  skills_required  text[] default '{}',
  deadline         date,
  status           text default 'open' check (status in ('open','in_progress','completed','closed')),
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 9. applications
-- ────────────────────────────────────────────────────────────
create table if not exists public.applications (
  id          uuid primary key default uuid_generate_v4(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  student_id  uuid not null references public.users(id),
  cover_note  text,
  status      text default 'applied' check (status in ('applied','accepted','rejected')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now(),
  unique(project_id, student_id)   -- prevents duplicate applications
);

-- ────────────────────────────────────────────────────────────
-- 10. submissions
-- ────────────────────────────────────────────────────────────
create table if not exists public.submissions (
  id                 uuid primary key default uuid_generate_v4(),
  project_id         uuid not null references public.projects(id),
  student_id         uuid not null references public.users(id),
  work_link          text,
  business_rating    int check (business_rating between 1 and 5),
  business_feedback  text,
  mentor_endorsed    boolean default false,
  mentor_feedback    text,
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- Auto-update updated_at trigger
-- ────────────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$ declare
  t text;
begin
  foreach t in array array[
    'tracks','users','student_profiles','mentor_profiles',
    'business_profiles','mentorships','mentor_goals',
    'projects','applications','submissions'
  ] loop
    execute format(
      'drop trigger if exists trg_updated_%I on public.%I;
       create trigger trg_updated_%I before update on public.%I
       for each row execute function update_updated_at();',
      t, t, t, t
    );
  end loop;
end $$;
