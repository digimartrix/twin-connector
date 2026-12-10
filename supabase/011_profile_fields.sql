-- ────────────────────────────────────────────────────────────
-- 011_profile_fields.sql — columns the Profile page edits
-- ────────────────────────────────────────────────────────────
-- The Profile UI edits these fields but the columns never existed, so
-- every edit was silently dropped on refresh. All nullable: existing
-- rows are unaffected.
--
-- Run in the Supabase SQL Editor AFTER 001. Safe to re-run.
-- ────────────────────────────────────────────────────────────

-- Common display fields, per role-profile (profile state is per-role)
alter table public.student_profiles add column if not exists avatar_url   text;
alter table public.student_profiles add column if not exists location     text;
alter table public.student_profiles add column if not exists github_url   text;
alter table public.student_profiles add column if not exists portfolio_url text;

alter table public.mentor_profiles   add column if not exists avatar_url         text;
alter table public.mentor_profiles   add column if not exists location           text;
alter table public.mentor_profiles   add column if not exists linkedin_url       text;
alter table public.mentor_profiles   add column if not exists availability_hours text;

alter table public.business_profiles add column if not exists avatar_url   text;
alter table public.business_profiles add column if not exists location     text;
alter table public.business_profiles add column if not exists company_size text;
alter table public.business_profiles add column if not exists gstin        text;
