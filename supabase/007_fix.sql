-- ────────────────────────────────────────────────────────────
-- 007_fix.sql — Phase 0 hotfix: unique (project_id, student_id) on submissions
-- ────────────────────────────────────────────────────────────
-- Required by POST /projects/:id/submit, which upserts with
--   onConflict: 'project_id,student_id'
-- Without this constraint the upsert fails at runtime.
--
-- Run in the Supabase SQL Editor AFTER 001_schema.sql
-- (and after your chosen RLS file). Safe to re-run.
-- ────────────────────────────────────────────────────────────

-- Remove accidental duplicates first (keep the earliest row per pair).
delete from public.submissions a using public.submissions b
where a.id > b.id
  and a.project_id = b.project_id
  and a.student_id = b.student_id;

-- Idempotent constraint add (a UNIQUE constraint creates an implicit index,
-- so re-runs raise duplicate_table, not duplicate_object — check first).
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'submissions_project_student_unique'
  ) then
    alter table public.submissions
      add constraint submissions_project_student_unique unique (project_id, student_id);
  end if;
end $$;
