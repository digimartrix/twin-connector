-- ============================================================
-- Twin Connect — Clear All Demo Users & Seed Accounts Migration 004
-- Execute in Supabase SQL Editor to wipe old seed users
-- ============================================================

TRUNCATE TABLE public.submissions CASCADE;
TRUNCATE TABLE public.applications CASCADE;
TRUNCATE TABLE public.mentor_goals CASCADE;
TRUNCATE TABLE public.mentorships CASCADE;
TRUNCATE TABLE public.student_profiles CASCADE;
TRUNCATE TABLE public.mentor_profiles CASCADE;
TRUNCATE TABLE public.business_profiles CASCADE;
TRUNCATE TABLE public.users CASCADE;

