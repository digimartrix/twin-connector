-- ============================================================
-- Twin Connect — Seed Data
-- 4 tracks, 2 mentors, 2 businesses, 3 students, 2 verified projects
-- ============================================================

-- NOTE: Run this AFTER 001_schema.sql and 002_rls.sql
-- These use fixed UUIDs for stable demo QA

-- ────────────────────────────────────────────────────────────
-- Tracks
-- ────────────────────────────────────────────────────────────
insert into public.tracks (id, name, description, accent_hex) values
  ('11111111-0000-0000-0000-000000000001', 'Tech / Web Development',
   'Build real products: websites, apps, APIs, and tools.',
   '#2F6FED'),
  ('11111111-0000-0000-0000-000000000002', 'Design / UI-UX',
   'Design digital experiences people love to use.',
   '#7C5CFC'),
  ('11111111-0000-0000-0000-000000000003', 'Marketing / Business',
   'Grow businesses through strategy, content, and campaigns.',
   '#F2A93B'),
  ('11111111-0000-0000-0000-000000000004', 'Data / Analytics',
   'Turn raw numbers into decisions that matter.',
   '#E85D8A')
on conflict (id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Demo users — auth.users rows are created via Supabase Auth signup
-- The seed inserts into public.users with matching IDs.
-- In production replace these UUIDs with the ones Auth generates.
-- ────────────────────────────────────────────────────────────

-- Admin
insert into public.users (id, role, full_name, email, phone, status) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin',    'Admin DigiMartrix',     'admin@twinconnect.in',    '+911234567890', 'active')
on conflict (id) do nothing;

-- Mentors
insert into public.users (id, role, full_name, email, phone, status) values
  ('bbbbbbbb-0000-0000-0000-000000000001', 'mentor',   'Priya Krishnan',        'priya@mentor.in',         '+919876543210', 'active'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'mentor',   'Arjun Mehta',           'arjun@mentor.in',         '+919876543211', 'active')
on conflict (id) do nothing;

-- Businesses
insert into public.users (id, role, full_name, email, phone, status) values
  ('cccccccc-0000-0000-0000-000000000001', 'business', 'Ravi Startup',          'ravi@novalabs.in',        '+919876543220', 'active'),
  ('cccccccc-0000-0000-0000-000000000002', 'business', 'Meena Retail',          'meena@localshop.in',      '+919876543221', 'active')
on conflict (id) do nothing;

-- Students
insert into public.users (id, role, full_name, email, phone, status) values
  ('dddddddd-0000-0000-0000-000000000001', 'student',  'Vikram Selvan',         'vikram@college.in',       '+919876543230', 'active'),
  ('dddddddd-0000-0000-0000-000000000002', 'student',  'Divya Anand',           'divya@college.in',        '+919876543231', 'active'),
  ('dddddddd-0000-0000-0000-000000000003', 'student',  'Karthik Raj',           'karthik@college.in',      '+919876543232', 'active')
on conflict (id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Mentor profiles (verified)
-- ────────────────────────────────────────────────────────────
insert into public.mentor_profiles (user_id, company, designation, track_id, years_experience, max_students, verified) values
  ('bbbbbbbb-0000-0000-0000-000000000001',
   'Infosys BPM', 'Senior Frontend Engineer',
   '11111111-0000-0000-0000-000000000001', 7, 5, true),
  ('bbbbbbbb-0000-0000-0000-000000000002',
   'Zoho Corporation', 'Lead UX Designer',
   '11111111-0000-0000-0000-000000000002', 5, 5, true)
on conflict (user_id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Business profiles (verified)
-- ────────────────────────────────────────────────────────────
insert into public.business_profiles (user_id, company_name, industry, website, verified) values
  ('cccccccc-0000-0000-0000-000000000001',
   'Nova Labs', 'SaaS / Technology', 'https://novalabs.in', true),
  ('cccccccc-0000-0000-0000-000000000002',
   'Meena Home Decor', 'Retail / E-commerce', 'https://meenadecor.in', true)
on conflict (user_id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Student profiles
-- ────────────────────────────────────────────────────────────
insert into public.student_profiles (user_id, college_name, year_of_study, track_id, skills, bio) values
  ('dddddddd-0000-0000-0000-000000000001',
   'PSG College of Technology', 3,
   '11111111-0000-0000-0000-000000000001',
   array['React','JavaScript','CSS','Node.js'],
   'Final year CS student passionate about building products that solve real problems.'),
  ('dddddddd-0000-0000-0000-000000000002',
   'SASTRA University', 2,
   '11111111-0000-0000-0000-000000000002',
   array['Figma','UI Design','User Research','Prototyping'],
   'Design student focused on accessible, human-centred digital experiences.'),
  ('dddddddd-0000-0000-0000-000000000003',
   'Bharathidasan University', 3,
   '11111111-0000-0000-0000-000000000003',
   array['Digital Marketing','SEO','Content Strategy','Analytics'],
   'Marketing enthusiast who has run two college fests and loves data-driven campaigns.')
on conflict (user_id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Active mentorships (already assigned by admin)
-- ────────────────────────────────────────────────────────────
insert into public.mentorships (id, student_id, mentor_id, track_id, status, started_at) values
  ('eeeeeeee-0000-0000-0000-000000000001',
   'dddddddd-0000-0000-0000-000000000001',
   'bbbbbbbb-0000-0000-0000-000000000001',
   '11111111-0000-0000-0000-000000000001',
   'active', now() - interval '14 days'),
  ('eeeeeeee-0000-0000-0000-000000000002',
   'dddddddd-0000-0000-0000-000000000002',
   'bbbbbbbb-0000-0000-0000-000000000002',
   '11111111-0000-0000-0000-000000000002',
   'active', now() - interval '7 days'),
  ('eeeeeeee-0000-0000-0000-000000000003',
   'dddddddd-0000-0000-0000-000000000003',
   null, -- pending — no mentor assigned yet
   '11111111-0000-0000-0000-000000000003',
   'pending', null)
on conflict (id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Goals for active mentorships
-- ────────────────────────────────────────────────────────────
insert into public.mentor_goals (id, mentorship_id, goal_text, status, due_date) values
  ('ffffffff-0000-0000-0000-000000000001',
   'eeeeeeee-0000-0000-0000-000000000001',
   'Build and deploy a personal portfolio site using React',
   'done', current_date - interval '3 days'),
  ('ffffffff-0000-0000-0000-000000000002',
   'eeeeeeee-0000-0000-0000-000000000001',
   'Complete a REST API project with authentication',
   'open', current_date + interval '14 days'),
  ('ffffffff-0000-0000-0000-000000000003',
   'eeeeeeee-0000-0000-0000-000000000001',
   'Contribute to one open-source GitHub repository',
   'open', current_date + interval '30 days'),
  ('ffffffff-0000-0000-0000-000000000004',
   'eeeeeeee-0000-0000-0000-000000000002',
   'Redesign the homepage of a local business using Figma',
   'done', current_date - interval '5 days'),
  ('ffffffff-0000-0000-0000-000000000005',
   'eeeeeeee-0000-0000-0000-000000000002',
   'Conduct a usability test with at least 5 participants',
   'open', current_date + interval '10 days')
on conflict (id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Projects (2 open, 1 completed)
-- ────────────────────────────────────────────────────────────
insert into public.projects (id, business_id, track_id, title, description, skills_required, deadline, status) values
  ('12121212-0000-0000-0000-000000000001',
   'cccccccc-0000-0000-0000-000000000001',
   '11111111-0000-0000-0000-000000000001',
   'Build a Customer Dashboard for Nova Labs SaaS',
   'We need a React-based dashboard showing real-time customer usage metrics. You will work with our existing REST API (documented) and build the frontend. This is a real feature going into our product — we expect clean code and a PR review process.',
   array['React','JavaScript','REST API','CSS'],
   current_date + interval '21 days',
   'open'),
  ('12121212-0000-0000-0000-000000000002',
   'cccccccc-0000-0000-0000-000000000002',
   '11111111-0000-0000-0000-000000000003',
   'Run a 4-Week Instagram Campaign for Meena Home Decor',
   'Plan and execute a social media campaign across Instagram and WhatsApp for our festive season sale. Deliverables include a content calendar, 20 posts, and a brief performance report at the end.',
   array['Instagram Marketing','Content Strategy','Analytics','Canva'],
   current_date + interval '28 days',
   'open'),
  ('12121212-0000-0000-0000-000000000003',
   'cccccccc-0000-0000-0000-000000000001',
   '11111111-0000-0000-0000-000000000001',
   'Landing Page Redesign for Nova Labs',
   'Redesign and implement a new marketing landing page for Nova Labs. Project is now complete.',
   array['React','Figma','CSS','Copywriting'],
   current_date - interval '10 days',
   'completed')
on conflict (id) do nothing;

-- ────────────────────────────────────────────────────────────
-- Application + Submission (dual-verified, for portfolio demo)
-- ────────────────────────────────────────────────────────────
insert into public.applications (id, project_id, student_id, cover_note, status) values
  ('13131313-0000-0000-0000-000000000001',
   '12121212-0000-0000-0000-000000000003',
   'dddddddd-0000-0000-0000-000000000001',
   'I am a third-year CS student with React experience. I have built two production sites and would love to contribute to Nova Labs.',
   'accepted')
on conflict (id) do nothing;

insert into public.submissions (id, project_id, student_id, work_link,
  business_rating, business_feedback, mentor_endorsed, mentor_feedback) values
  ('14141414-0000-0000-0000-000000000001',
   '12121212-0000-0000-0000-000000000003',
   'dddddddd-0000-0000-0000-000000000001',
   'https://github.com/vikramselvan/novalabs-landing',
   5,
   'Vikram delivered ahead of deadline. Clean code, great attention to the brief, and proactive communication throughout.',
   true,
   'Vikram took full ownership of this project — from scoping to delivery. A standout example of initiative from a student who is clearly building career-ready skills.')
on conflict (id) do nothing;
