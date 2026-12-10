# Twin Connect

**Career credentialing platform for Indian college students.**  
Mentor → Real Project → Dual-Verified Portfolio.

> *"Prove what you can actually do."*

Built by DigiMartrix · Krishnagiri, Tamil Nadu.

---

## Architecture

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Deployed to Vercel |
| Backend | Node.js + Express (modular monolith) | Deployed to Koyeb |
| Database + Auth | Supabase (PostgreSQL + Auth + RLS) | Free tier |
| File storage | Supabase Storage | Resumes, work files |
| Notifications | WhatsApp deeplink (wa.me) | No paid SMS |
| Keep-alive | GitHub Actions (every 5 days) | Prevents Supabase pause |
| PWA | vite-plugin-pwa | Home screen installable |

---

## Quick Start (Local)

### Prerequisites
- Node.js 20+
- A Supabase project ([supabase.com](https://supabase.com) → New project → free tier)

### 1. Clone & install

```bash
git clone <your-repo>
cd twin-connect

# Frontend
cd frontend && npm install

# Backend
cd ../backend && npm install
```

### 2. Supabase setup

1. Go to your Supabase project → **SQL Editor**
2. Run `supabase/001_schema.sql` — creates all 10 tables
3. Run `supabase/002_rls.sql` — applies Row Level Security
4. Run `supabase/seed.sql` — adds demo data (tracks, mentors, businesses, students)

> **Note on seed.sql**: The demo data uses fixed UUIDs. In production, these users must be created via Supabase Auth first, then the seed script inserts their public profiles. See the seed file comments for details.

5. From your Supabase project settings, copy:
   - **Project URL** (e.g. `https://abc123.supabase.co`)
   - **anon/public key**
   - **service_role key** (backend only — never expose to frontend)

### 3. Environment variables

**Frontend** (`frontend/.env`):
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:3001
```

**Backend** (`backend/.env`):
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
FRONTEND_URL=http://localhost:5173
PORT=3001
```

### 4. Run locally

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open `http://localhost:5173`.

---

## Testing

| Suite | Command | What it covers |
|---|---|---|
| Backend | `cd backend && npm test` | API gates vs a stubbed Supabase (auth, apply chain, goals, rate/endorse, mentorships, hardening, notifications, messaging, real-server wiring) |
| Frontend | `cd frontend && npm test` | Matching-engine units + component tests (vitest + jsdom) |
| Database | `./supabase/tests/run.sh` | Full migration chain + idempotency + privilege-trigger tamper matrix on ephemeral Postgres (needs local `initdb`/`psql`) |
| Everything | `./scripts/verify-all.sh` | All suites above plus the production build |

---

## Production Deploy

### Frontend → Vercel

1. Push `frontend/` to GitHub
2. Import in [Vercel](https://vercel.com) → New Project → select the `frontend` folder as root
3. Set environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` (your Koyeb backend URL)
4. Deploy — Vercel auto-detects Vite

### Backend → Koyeb

1. Push `backend/` to GitHub
2. Go to [koyeb.com](https://koyeb.com) → New Service → GitHub
3. Select `backend/` folder, set:
   - Build command: `npm install`
   - Run command: `npm start`
4. Add environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `FRONTEND_URL` (your Vercel URL)
5. Deploy — free tier gives 1 shared instance

### Keep-alive setup

In your GitHub repo → **Settings → Secrets → Actions**, add:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `BACKEND_URL` (your Koyeb URL)

The `.github/workflows/keepalive.yml` will then ping Supabase every 5 days automatically.

### UptimeRobot

1. Create a free account at [uptimerobot.com](https://uptimerobot.com)
2. Add HTTP monitor → URL: `https://your-koyeb-url.koyeb.app/health`
3. Interval: 5 minutes
4. This keeps the Koyeb instance from sleeping

---

## Database Schema

10 tables with UUID primary keys and Row Level Security on every table:

| Table | Purpose |
|---|---|
| `users` | All roles; mirrors auth.users |
| `tracks` | 4 career tracks |
| `student_profiles` | Student details + track |
| `mentor_profiles` | Mentor details, verified flag |
| `business_profiles` | Business details, verified flag |
| `mentorships` | Student ↔ Mentor linkage (pending → active via admin only) |
| `mentor_goals` | Goals set by mentor for a student |
| `projects` | Work posted by verified businesses |
| `applications` | Student applications (unique per student+project) |
| `submissions` | Delivered work + business rating + mentor endorsement |

---

## API Endpoints

| Method | Path | Role |
|---|---|---|
| POST | `/auth/signup` | All |
| POST | `/auth/login` | All |
| GET | `/auth/profile/me` | Auth |
| PUT | `/auth/profile/me` | Auth |
| GET | `/auth/tracks` | Public |
| POST | `/mentorships/request` | Student |
| GET | `/mentorships` | Student, Mentor, Admin (own scope) |
| GET | `/mentorships/pending` | Admin |
| POST | `/mentorships/:id/assign` | Admin |
| POST | `/mentorships/:id/goals` | Mentor |
| GET | `/mentorships/:id/messages` | Participant, Admin |
| POST | `/mentorships/:id/messages` | Participant |
| PUT | `/mentorships/:id/messages/read` | Participant, Admin |
| GET | `/goals?mentorship_id=` | Member, Admin |
| PUT | `/goals/:id/complete` | Student, Mentor |
| POST | `/projects` | Business (verified) |
| GET | `/projects` | Public |
| GET | `/projects/:id` | Public |
| GET | `/projects/mine` | Business |
| PUT | `/projects/:id` | Business (own; content + open↔closed) |
| DELETE | `/projects/:id` | Business (own; only if untouched) |
| POST | `/projects/:id/apply` | Student |
| POST | `/projects/:id/submit` | Student (accepted) |
| GET | `/applications?project_id=` | Business, Mentor, Admin (own scope) |
| POST | `/applications/:id/accept` | Business |
| GET | `/submissions` | Auth (own scope) |
| GET | `/submissions/needs-review` | Business, Mentor |
| GET | `/submissions/:id` | Participant, Admin |
| POST | `/submissions/:id/rate` | Business |
| POST | `/submissions/:id/endorse` | Mentor |
| GET | `/students/:id/portfolio` | Public |
| GET | `/notifications` | Auth (own) |
| PUT | `/notifications/:id/read` | Auth (own) |
| PUT | `/notifications/read-all` | Auth (own) |
| GET | `/admin/stats` | Admin |
| DELETE | `/applications/:id` | Student (own pending) |

---

## Roles & Access

| Role | Key restriction |
|---|---|
| Student | Only reads/writes own data |
| Mentor | Reads student data only within active mentorship |
| Business | Sees submissions only after accepting application |
| Admin | Only role that can set `verified=true`; only role that activates mentorships |

---

## PWA

The app is installable as a PWA:
- Theme: Ink Navy (`#16233F`)
- Background: Canvas Grey (`#F5F6F8`)
- Display: `standalone`
- Offline: App shell cached; banner shown when offline

---

## Demo Credentials (after seed.sql)

| Role | Email | Notes |
|---|---|---|
| Admin | admin@twinconnect.in | Full admin access |
| Mentor | priya@mentor.in | Tech track, verified |
| Mentor | arjun@mentor.in | Design track, verified |
| Business | ravi@novalabs.in | Nova Labs, verified |
| Business | meena@localshop.in | Meena Home Decor, verified |
| Student | vikram@college.in | Tech track, has verified portfolio entry |
| Student | divya@college.in | Design track, active mentorship |
| Student | karthik@college.in | Marketing track, pending mentorship |

> **Important**: These are public.users entries only. You'll need to create matching auth.users via Supabase Auth signup for each email, then the seed data will link correctly.

---

## Tech Notes

- **No microservices**: Single Express service with 4 internal modules (auth, mentorship, projects, submissions). Keeps deployment and debugging simple at MVP scale.
- **No stored passwords**: Supabase Auth handles all auth. Backend validates JWTs using `supabase.auth.getUser()`.
- **RLS as last line of defense**: Even if a backend bug exists, Postgres RLS blocks cross-role data access.
- **Rate limiting**: 20 applications/day per student to prevent spam.

---

## License

Built for DigiMartrix · © 2026. All rights reserved.
