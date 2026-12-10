-- ────────────────────────────────────────────────────────────
-- 010_messages.sql — mentorship-scoped messaging
-- ────────────────────────────────────────────────────────────
-- One conversation per mentorship (student + mentor). Only the two
-- participants (plus admin) can read; only participants can send, and
-- only as themselves. Unread tracking via the read flag.
--
-- Run in the Supabase SQL Editor AFTER 001. Safe to re-run.
-- ────────────────────────────────────────────────────────────

create table if not exists public.messages (
  id            uuid primary key default uuid_generate_v4(),
  mentorship_id uuid not null references public.mentorships(id) on delete cascade,
  sender_id     uuid not null references public.users(id),
  body          text not null check (char_length(body) between 1 and 2000),
  read          boolean default false,
  created_at    timestamptz default now()
);

create index if not exists messages_mentorship_created_idx
  on public.messages(mentorship_id, created_at);

alter table public.messages enable row level security;

drop policy if exists "msg_participant_read" on public.messages;
create policy "msg_participant_read" on public.messages for select
  using (
    exists (
      select 1 from public.mentorships m
       where m.id = mentorship_id
         and (m.student_id = auth.uid() or m.mentor_id = auth.uid())
    )
  );

drop policy if exists "msg_participant_insert" on public.messages;
create policy "msg_participant_insert" on public.messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.mentorships m
       where m.id = mentorship_id
         and (m.student_id = auth.uid() or m.mentor_id = auth.uid())
    )
  );

drop policy if exists "msg_participant_update" on public.messages;
create policy "msg_participant_update" on public.messages for update
  using (
    exists (
      select 1 from public.mentorships m
       where m.id = mentorship_id
         and (m.student_id = auth.uid() or m.mentor_id = auth.uid())
    )
  );

drop policy if exists "msg_admin_all" on public.messages;
create policy "msg_admin_all" on public.messages for all
  using (public.is_admin());
