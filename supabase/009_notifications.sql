-- ────────────────────────────────────────────────────────────
-- 009_notifications.sql — user notification center
-- ────────────────────────────────────────────────────────────
-- Rows are written by the backend API (service_role) when platform events
-- happen: mentorship requested/assigned, application received/accepted,
-- submission received/rated, goals assigned/completed, endorsements.
-- Recipients read + mark their own rows; nobody else can.
--
-- Run in the Supabase SQL Editor AFTER 001. Safe to re-run.
-- ────────────────────────────────────────────────────────────

create table if not exists public.notifications (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.users(id) on delete cascade,
  type        text not null,
  title       text not null,
  message     text,
  link        text,
  read        boolean default false,
  created_at  timestamptz default now()
);

create index if not exists notifications_user_id_created_idx
  on public.notifications(user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notif_recipient_read" on public.notifications;
create policy "notif_recipient_read" on public.notifications for select
  using (user_id = auth.uid());

drop policy if exists "notif_recipient_update" on public.notifications;
create policy "notif_recipient_update" on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "notif_admin_all" on public.notifications;
create policy "notif_admin_all" on public.notifications for all
  using (public.is_admin());

-- NOTE: no INSERT policy on purpose — only the backend (service_role,
-- which bypasses RLS) creates notifications, so users can never forge
-- alerts to other users. Marking read works: recipient UPDATE own rows.
