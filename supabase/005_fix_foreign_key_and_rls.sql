-- ============================================================
-- Twin Connect — Fix Foreign Key & Permissive RLS Migration 005
-- Safe idempotent execution with DROP POLICY IF EXISTS
-- ============================================================

-- 1. Drop foreign key constraint barrier if present
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;
ALTER TABLE public.student_profiles DROP CONSTRAINT IF EXISTS student_profiles_user_id_fkey;
ALTER TABLE public.mentor_profiles DROP CONSTRAINT IF EXISTS mentor_profiles_user_id_fkey;
ALTER TABLE public.business_profiles DROP CONSTRAINT IF EXISTS business_profiles_user_id_fkey;

-- 2. Drop existing policies on users table to avoid 42710 error
DROP POLICY IF EXISTS "users_public_insert" ON public.users;
DROP POLICY IF EXISTS "users_public_select" ON public.users;
DROP POLICY IF EXISTS "users_public_update" ON public.users;

-- Re-create permissive policies on users table
CREATE POLICY "users_public_insert" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "users_public_select" ON public.users FOR SELECT USING (true);
CREATE POLICY "users_public_update" ON public.users FOR UPDATE USING (true);

-- 3. Drop existing policies on student_profiles table
DROP POLICY IF EXISTS "sp_public_insert" ON public.student_profiles;
DROP POLICY IF EXISTS "sp_public_select" ON public.student_profiles;
DROP POLICY IF EXISTS "sp_public_update" ON public.student_profiles;

-- Re-create permissive policies on student_profiles table
CREATE POLICY "sp_public_insert" ON public.student_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "sp_public_select" ON public.student_profiles FOR SELECT USING (true);
CREATE POLICY "sp_public_update" ON public.student_profiles FOR UPDATE USING (true);

