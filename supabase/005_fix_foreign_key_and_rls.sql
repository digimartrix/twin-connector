-- ============================================================
-- Twin Connect — Fix Foreign Key Constraint Migration 005
-- Drop auth.users foreign key constraint on public.users to allow direct real-time inserts
-- ============================================================

-- Drop restrictive foreign key constraint if present
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;
ALTER TABLE public.student_profiles DROP CONSTRAINT IF EXISTS student_profiles_user_id_fkey;
ALTER TABLE public.mentor_profiles DROP CONSTRAINT IF EXISTS mentor_profiles_user_id_fkey;
ALTER TABLE public.business_profiles DROP CONSTRAINT IF EXISTS business_profiles_user_id_fkey;

-- Permissive policies
DROP POLICY IF EXISTS "users_public_insert" ON public.users;
DROP POLICY IF EXISTS "users_public_select" ON public.users;
DROP POLICY IF EXISTS "users_public_update" ON public.users;

CREATE POLICY "users_public_insert" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "users_public_select" ON public.users FOR SELECT USING (true);
CREATE POLICY "users_public_update" ON public.users FOR UPDATE USING (true);

DROP POLICY IF EXISTS "sp_public_insert" ON public.student_profiles;
DROP POLICY IF EXISTS "sp_public_select" ON public.student_profiles;
DROP POLICY IF EXISTS "sp_public_update" ON public.student_profiles;

CREATE POLICY "sp_public_insert" ON public.student_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "sp_public_select" ON public.student_profiles FOR SELECT USING (true);
CREATE POLICY "sp_public_update" ON public.student_profiles FOR UPDATE USING (true);
