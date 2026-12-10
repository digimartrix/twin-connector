# Twin Connect — Complete Audit Report

**Date:** 2026-12-10 · **Scope:** all 15 pages, 20+ components, 4 AI/matching libs, backend (20 endpoints), Supabase (001–006 + seed), PWA/config
**Core promise (README):** "Mentor → Real Project → Dual-Verified Portfolio" — *"Prove what you can actually do."*

## 1. Executive verdict: YES, the main dashboard objective is broken

The dual-verified credential chain is broken end-to-end. The frontend bypasses the backend's
apply → accept → submit gate, the goals loop silently fails on wrong column names, mentorships
are auto-inserted client-side with no admin approval, and 3 pages crash on render. The backend
itself is largely correct (all 20 endpoints exist), but the frontend mostly bypasses it with
direct Supabase calls, and two backend routes are unreachable due to route ordering.

| Dashboard / page | Verdict | Root cause (file:line) |
|---|---|---|
| StudentDashboard | Partial — closest to goal | toggleGoal local-only (:218-220), add-goal local-only (:485,496), rating hardcoded 5.0 (:319), weekStreak 1 (:204), unfiltered projects (:85), count overwrite (:115 vs :147-151) |
| MentorDashboard | FAILS review+sign-off | Wrong columns repo_link/client_rating vs work_link/business_rating (:66-67,100,123-124) → workLink/clientRating null; endorse skips business-first gate (:134-141); NaN% (:283,323); Activity empty (:19) |
| BusinessDashboard | PARTIAL FAIL | applicantsCount hardcoded 0 (:56,146), no applicant UI; shared rateVal (:34); dead showRateModal (:33); rating w/o feedback (:157-164); dual-verified duplicates (:430-460) |
| AdminDashboard | FAILS both objectives | batchAutoMatch crash — called :351, never imported (:16-19 import only color/label); mock match inputs (:266-268,291); verify queues empty stubs (:240-241,403-418); track_id null (:376) |
| BrowseProjects | TOTAL FAIL — crashes | useEffect used, only useState imported (:2+20) |
| ProjectDetail | Broken chain | Drops coverNote (:53-57), skips applications table (direct submissions insert), prefilled example URL (:22), no dup guard, unsafe relations (:88,97), guest dead-end (:50) |
| Portfolio | Partial | Dual-filter correct (:39-51) but null-crash (:84), identity mixing (:57-64), no empty-state, logo 404 (:92) |
| Notifications | OBJECTIVE FAIL — stub | useState([]), zero fetch, unreadCount 0 (:16-21) |
| Profile | Data loss + fake action | Fake password change (:194-200); avatar/location/github/ALL mentor+business fields local-only (AuthContext :253-273 drops them) |
| SubmissionReview | Correct reference impl | Correct dual-verification ordering (:237), wires rate+endorse via backend (:63,77) — but dual-write arch means it fails when backend down while dashboards succeed |
| Auth / onboarding | Flow unreachable | Signup → /dashboard skips onboarding (Auth :105-106); TrackSelection step 1→/dashboard skips step 2 (:24-32); StudentProfileSetup calls undefined reload() → TypeError (:12+49) |
| Landing / Legal | OK | Static; track query param dropped (Landing :402 vs Auth :20-21) |

## 2. Routing, nav, PWA shell

- `App.jsx:95-98` /projects/:id is PUBLIC while /projects is student-only — guest submit dead-ends.
- `App.jsx:122-123` /admin/:section param never read (no useParams) — section ignored.
- `App.jsx:104-111` /students and /my-projects render dashboard home with no tab deep-link.
- `main.jsx:6-10` unregisters ALL service workers — kills offline/PWA despite OfflineBanner.
- `Navbar.jsx:75,179` bell/Help use /dashboard?tab=… which only StudentDashboard honors — broken for mentor/business/admin; notificationCount never passed (:23,81); HERO_QUOTES dead (:8-14).
- `SidebarNav.jsx` mentor/business Messages → stub /notifications; admin /admin/matches+/verify ignored.
- `BottomTabBar.jsx` no admin entry (null for admin); student Browse links to crashing /projects.

## 3. Design system — two contradictory themes, v4/v3 mismatch

- Tailwind v4 (`@import "tailwindcss"`, index.css:2) silently ignores v3-style `tailwind.config.js` (no @config): darkMode, fonts, radii, shadows from config are dead.
- `index.css:4-13` CSS vars (--surface-*, --accent-*) never wired into @theme → no utilities exist; components hardcode hex.
- `tailwind.config.js:7` darkMode:'class' but nothing toggles .dark + color-scheme:dark forced → dark: variants never engage.
- `index.css:98-100` defines animate-fade-up but ~40 usages spell animate-fade-in (Modal:30, EmptyState:48, …) → animations silently do nothing.
- Phantom tokens render unstyled: seal-gold/ink-navy/growth-teal/canvas-grey (SubmissionStatusBadge :9-32, GoalChecklistItem :12-52), z-toast/bg-slate (OfflineBanner:25), rounded-pill/card, font-ui/display.
- Light canvas-grey + ink-navy badge theme vs dark #060911 app coexist; light one has zero token definitions.
- Three ambers for same meaning: #F5A623 (StatusChip), #F59E0B (Button), #FF9F1C (VerifiedBadge/ProgressBar/TrackTag).
- Avatar gradient contradicts NO-GRADIENTS rule; .glass-card duplicates Card.jsx hex/border/shadow.

### How design influences AI/data patterns (confirmed pairs)

- `VerificationGraph.jsx:5-66` hardcoded "Sample: SaaS Portal" demo autoplay implies fake liveness the API libs never provide.
- `SubmissionStatusBadge.jsx:36-44` collapses (business_rating, mentor_endorsed) to one label — null vs 0 rating both read "Awaiting business rating"; raw values lost to consumers.
- `StatusChip.jsx:22-24` leaks raw snake_case for unknown states → AI reading chip text must re-normalize.
- `NotificationItem.jsx:13` maps unknown types to generic bell — new server events visually swallowed.
- `EmptyState.jsx:4-35` "matching" preset renders "Mentor Matching in Progress" for ANY empty mentor slot even with no matching job.
- (Gap: these cite design files; the AI-lib consumer side of each pair is asserted but no lib file was cited — see §8.)

### Accessibility / mobile / PWA

- Modal: no focus trap/initial focus/labels (:27-56); Button: no focus-visible ring (:17-21); Card onClick keyboard-inert (:6-17); survey div-radios no roles/keyboard (:114-117); RatingInput no labels (:14-24); ProgressBar announces raw units, wrong scale (:23-27); sub-12px low-contrast text (VerificationGraph, StatusChip, NotificationItem, BottomTabBar, MentorCard); emoji-only state (EmptyState, NotificationItem).
- viewport-fit missing vs fixed BottomTabBar; CookieConsent covers nav (z-50 over z-40); body overflow-x:hidden masks bugs; VerificationGraph absolute overlays drift at narrow widths.
- PWA self-destroyed: vite.config selfDestroying + main.jsx unregister → workbox runtimeCaching never runs, OfflineBanner sync impossible. Manifest icons 404 (only .svg exist, .png referenced), dead precache entries, theme/splash color mismatch (#16233F vs #060911, light #F5F6F8 splash on dark app).

## 4. AI / matching libs — hand-weighted, buggy, partly dead, one crash

- `platformIntelligence.js:22-38` 6 hand-weighted scorers, no ML. Rarity weighting dead (:51 lowercase-vs-mixed-case keys); seniority map dead (:111 `${year}th Year` never matches); cosineSimilarity/sigmoid100 dead (:61-71); mock ids/routes (:280,292); fake timestamps (:418-452); orchestrator (:479-538).
- `mentorMatchingEngine.js:27-33` 5-factor weighted sum (.35/.25/.20/.10/.10). COMPANY_TIER typo 'byju'; redundant TRACK_ALIASES loop (:85-96); neutral mocks 0.5/0.65 (:117,:180); capacity dup (:140/:247); threshold mismatch 80/55 vs 85/70/55/40 (:283-295); scorePair/findBestMentor zero external call sites.
- `realtimeMatcher.js:62` selectedMentor = mentors[0] — NOT matching; studentTrack param unused (:7); upsert uses wrong columns (:36-51 vs seed.sql:60); hardcoded UUIDs/Priya/goals (:33,38-40,72,94-96). Inserts ACTIVE mentorships client-side, bypassing admin/verified/capacity checks (:75-85).
- `autoDataMapper.js:19-204` localStorage-only (tc_*), zero Supabase; sole import StudentDashboard:27, zero call sites — entire module DEAD. Hardcoded phone/mentor/submissions/ids.
- Wiring: StudentDashboard :199-210 correct but trivial pool (≤1 assigned mentor) + hardcoded streak; rankMentorsForStudent reads nonexistent expertise_domains/availability_hours → track overlap always 0 (:202). AdminDashboard batchAutoMatch crash (:16-19 vs :351) + mock inputs (:266-268,291).
- Backend has ZERO /match|/recommend|/ai endpoints (index.js:46-57); assign is manual admin CRUD (:86-130).

## 5. Backend — all 20 endpoints exist, but miswired routes + IDORs

- Coverage OK: auth signup/login/profile/tracks; mentorship request/pending/assign/goals; projects +verified gate; apply/submit +rate-limit; applications accept; submissions rate/endorse with checks; portfolio public dual-filter.
- MISWIRED `projects/routes.js:168` GET /projects/mine defined AFTER /:id (:70) → unreachable, 404.
- MISWIRED `submissions/routes.js:133` GET /submissions/needs-review after /:id (:30) → unreachable; plus :146-155 passes a query-builder into .in() instead of id arrays (invalid postgrest, would throw anyway).
- `projects/routes.js:154-158` submit drops req.body.description, never validates work_link; upsert onConflict (project_id,student_id) but 001_schema has NO such unique constraint (only applications:132) → runtime failure.
- IDOR/unguarded: submissions ALL for business/mentor/admin (:18-19; comment claims RLS but service-role client lib/supabase.js:14 bypasses RLS); GET /:id no ownership check (:30, leaks student email); applications leak emails, project_id ownership never verified (:53-66); business gets ALL mentorships (:43-56); GET /goals no membership check (goal-routes.js:49).
- Auth bugs: PUT /profile/me `...updates` after user_id lets caller overwrite row key (:116-120) + undefined wipes (:104-109); dead `modules/auth.js` allows role=admin + default password TwinConnect2026! + crashes on load (imports {supabase} from ../index.js which exports none); signup email_confirm:true vs "verify your email" response, no validation (:18-22, :42); login ignores suspended + session-null 500 (:49-74).
- Hardening: generalRateLimit exported, never applied (signup/login brute-forceable); optionalAuth unused; CORS `/.vercel.app$/` allows ANY vercel.app subdomain; /health static; jsonwebtoken unused; no helmet (no CSP/HSTS); no tests; goal null-deref 500 (goal-routes.js:29); max_students null blocks all assigns (:109); global error handler dead (routers res.500 directly).

## 6. Data layer — schema OK, RLS lineage undecidable, seed broken

- `001_schema.sql:12-149` matches README 10-table contract exactly.
- README order is 001→002→seed ONLY (README:48-50) and never mentions 003/004/005/006 — a README-following deploy gets 002-strict while code was written against 003-permissive behavior.
- Seed FAILS fresh: seed inserts public.users with fixed UUIDs (seed.sql:34-55) but 001:25 FK users.id→auth.users requires auth rows that don't exist → FK violation unless 005 ran first. 005 drops users/profile FKs and never re-adds them (permanently severs auth link, kills CASCADE). Demo creds (README:200-213) unreachable — real signup mints new UUIDs; 004 TRUNCATE leaves the mismatch.
- 003 drops 002 own-scoped identity policies → using(true) (:7-39) + FOR ALL open on mentorships/goals/applications/submissions WITHOUT dropping 002 there (RLS OR = anon DELETE) (:42-45); never touches projects/tracks.
- 006 drops 003 holes (:8-27) but UNIONs surviving 002 policies (not a clean replace); loses admin read-all (:48-53); role-escalation hole — users_update_own has no column guard so any user can UPDATE own role to admin (002:41 + 006:52); self-verify — mentors/businesses can set verified=true (006:58-62 vs README:186 admin-only); no policies for tracks/projects/goals, no UPDATE/DELETE for 3 tables (:64-84).
- No migration runner (no config.toml; only start/dev + dev/build scripts; keepalive only pings) — all SQL applied manually, no recorded history. **Live-RLS state (002-only vs 003-last vs numeric union) is NOT decidable from repo — needs a live pg_policies dump.**

## 7. Auth client

- AuthContext ignores upsert errors (:20-38, :176-201) → under strict RLS, first-login profile upserts fail silently; session-null signup reports success with no row. OAuth role from client-controlled localStorage tc_oauth_role (:225-226). updateProfile student-only (:236-274); verified-strip client-side only. Double hydrate race (:93-128). Token in localStorage + stale api snapshot (:98,116,147,204).
- api.js swallows parse errors, loses status, no timeout/retry/401 handling (:21-24); BASE_URL vercel-only fallback breaks custom domains (:1-2). supabase.js hardcodes URL+anon key as committed fallbacks (:3-4). PUT /profile/me has no column whitelist (auth/routes.js:98-128).

## 8. Phased fix roadmap (same stack: React+Vite+Tailwind / Express / Supabase)

**Phase 0 — backend hotfixes.** Move /mine above /:id (projects/routes.js); move /needs-review above /:id + resolve id arrays before .in() (submissions/routes.js); add supabase/007_fix.sql UNIQUE(project_id,student_id) on submissions.
Accept: idempotent double-submit; GET /projects/mine + /submissions/needs-review return 200.

**Phase 1 — restore Real-Project gate.** ProjectDetail.jsx: split Apply (cover_note → applications insert) from Submit-work (only when application.status=accepted). BusinessDashboard.jsx: Applicants tab (GET /applications?project_id=) + Accept → POST /applications/:id/accept + real applicantsCount.
Accept: apply → accept → submit works end-to-end; submit-before-accept rejected.

**Phase 2 — fix goals loop.** StudentDashboard.jsx: query mentor_goals via mentorship_id join, render goal_text, persist toggle via PUT /goals/:id/complete. realtimeMatcher.js: fix insert columns to mentorship_id/goal_text. MentorDashboard.jsx: goal-create form → POST /mentorships/:id/goals.
Accept: mentor-created goal appears on student dashboard; completion persists after reload.

**Phase 3 — endorsement queue + crash.** MentorDashboard.jsx: repo_link→work_link, client_rating→business_rating, endorse via POST /submissions/:id/endorse with feedback. BrowseProjects.jsx: add useEffect import. BusinessDashboard.jsx: rate via POST /submissions/:id/rate with feedback.
Accept: mentor sees real work links + ratings; endorse requires backend active-mentor check.

**Phase 4 — restore trust model.** StudentDashboard.jsx: replace autoAssignRealTimeMentor insert with POST /mentorships/request + pending UI. AdminDashboard.jsx: approve → POST /mentorships/:id/assign, verify buttons → real verified updates. Portfolio.jsx: 0-credential empty state + hide badge when count=0.
Accept: no active mentorship without admin assign; unverified business cannot post; empty portfolio guides instead of showing a badge.

**Phase 5 — design/AI + hardening (recommended follow-up).** Migrate Tailwind config to v4 @theme (or pin v3); define or remove phantom tokens; fix PWA manifest icons + SW; Modal/Card/Button a11y; apply generalRateLimit; whitelist PUT /profile/me columns; fix CORS wildcard; add column guards to RLS; fix IDOR branches; settle live-RLS with a pg_policies dump and a single migration history.

## 9. Unresolved (needs live environment, not repo)

1. Live RLS state — 002-only vs 003-last vs numeric UNION; needs `pg_policies` dump from the production Supabase project.
2. Design→AI-pattern pairs (§3) cite design files; the lib-side consumer file for each asserted AI impact was not cited — pair incomplete until each claim is tied to platformIntelligence.js / mentorMatchingEngine.js / realtimeMatcher.js / api.js usage.

*Method: 6 parallel audits (93 page/routing + 35 design + 35 AI-lib + 41 backend + 28 data/auth + 17 goal-gap findings), adversarial critic review, one gap follow-up, synthesis. All findings carry file:line evidence above.*

## 10. Remediation log (2026-12-10, all verified this session)

- **Phase 0** — `GET /projects/mine` + `GET /submissions/needs-review` moved above `/:id`; `.in(query-builder)` replaced with resolved id arrays; new `supabase/007_fix.sql` adds `UNIQUE(project_id,student_id)` on submissions (**run in SQL Editor**); fixed `BrowseProjects` useEffect + `AdminDashboard` batchAutoMatch crashes. Verified: 4/4 route probe + build.
- **Phase 1** — `ProjectDetail` split into Apply (cover note → `POST /projects/:id/apply`) vs Submit (work link → `POST /projects/:id/submit`, accepted-only) with guest redirect + null-safe relations; `BusinessDashboard` gained an Applicants tab (`GET /applications?project_id=` + `POST /applications/:id/accept`) with real counts and status-aware badges. Verified: 8/8 gate checks vs real routers + build.
- **Phase 2** — Goals loop closed on `mentorship_id`/`goal_text`: student dashboard queries + realtime by mentorship, toggle persists via `PUT /goals/:id/complete`; `realtimeMatcher` starter inserts fixed; mentor dashboard gained a goal-create form (`POST /mentorships/:id/goals`); removed the blank-row local-only add-goal input; fixed `NaN%` bars. Verified: 6/6 gate checks + build.
- **Phase 3** — Endorsement queue fixed (`work_link`/`business_rating` columns); endorse via `POST /submissions/:id/endorse` with feedback + business-first gate; rating via `POST /submissions/:id/rate` with feedback + per-card form state; fixed `teal` button variants + null-rating displays. Verified: 6/6 gate checks + build.
- **Phase 4** — Trust model: student auto-assign replaced with `POST /mentorships/request` + pending UI (auto-sent on survey submit); admin approve → `POST /mentorships/:id/assign` with verified-only pool, real load counts, persisted approved list; verify tabs list real unverified profiles (approve → `verified=true`, reject → `suspended`); portfolio hides badge/record pill at zero with guidance empty-state + fixed null-crash + identity mixing. Verified: 9/9 gate checks + build.
- **Phase 5a** — Backend hardening: `PUT /profile/me` whitelist + token-only `user_id`; IDOR fixes on all list/detail branches (submissions, applications, mentorships, goals); auth rate limiting; explicit CORS allowlist; login suspended/session guards; signup validation; `max_students` null default; goal null-deref fix; deleted dead shadow `auth.js`. Verified: 30/30 gate checks + live CORS probe.
- **Phase 5b** — Tailwind v4 `@theme` tokens (fonts, radii, all phantom colors, `animate-fade-in`); deleted ignored v3 config; fixed bare-slate/`z-toast`/gradient/`bg-hero-twin-glow`; PWA repaired (generated PNG icons, SW re-enabled, unified `#060911` colors, `viewport-fit`); **Modal `isOpen` default fixed (all 3 modals rendered nothing)** + focus trap + labels; Button/Card/Rating/ProgressBar/Survey/emoji a11y. Verified: 10/10 SSR probes + 13/13 CSS utilities + PWA artifacts + build.
- **Phase 5c** — New `supabase/008_hardening.sql` (**run in SQL Editor**): BEFORE triggers pinning privileged columns for untrusted JWT roles (users role/status/id, profile `verified`, application status, per-role submission columns, goal text ownership), with service_role/admin/no-JWT bypasses; self-granting `admin` on insert raises. Verified: 22/22 tamper checks on ephemeral Postgres (001+002+008) + idempotent re-run.
- **Still needs the live project**: apply `007_fix.sql` + `008_hardening.sql`; dump `pg_policies` to settle which RLS file is live; confirm demo seed vs real auth users. Recommended follow-ups: sub-12px text pass, helmet/CSP headers, remove unused `jsonwebtoken`, CookieConsent/BottomTabBar overlap.
- **Notifications (new feature)** — `009_notifications.sql` (run in SQL Editor): recipients-own RLS, backend-only writes. 9 events hooked (request/assign, apply/accept, submit, rate→student+mentor, endorse, goal assign/complete) with deep links; list/count/read/read-all API; real Notifications page + shared hook + live navbar badge for all roles. Verified: 17/17 gate checks + migration idempotency + build.
- **Messaging (new feature)** — `010_messages.sql` (run in SQL Editor): one conversation per mentorship, participant-only RLS. Send/read/history API with validation + per-conversation unread counts on the mentorship list + message notifications; conversations list + realtime chat thread UI; sidebar/tab nav updated; Chat/Message entry buttons on both dashboards. Verified: 13/13 gate checks + migration idempotency + build.
- **Onboarding flow (repair)** — student signup now routes to Step 1 (track) instead of skipping onboarding; returning students with incomplete profiles are routed there too; Step 1 saves then goes to Step 2 (was: dashboard, skipping it); Step 2 uses `updateProfile` instead of the crashing `reload()` call; added loading/error/empty states, track-identity icons, radio semantics, associated labels, back navigation; aligned Profile year options to 1–6 per schema. Verified: 8/8 SSR + source probes + build.
- **Matching engine (repair)** — fixed dead rarity weighting (case-normalized lookup) and dead seniority map (proper year parsing); removed dead `cosineSimilarity`/`sigmoid100`; simplified the redundant track-alias loop; unified confidence color+label onto one 5-band scale; capacity honors per-mentor `maxStudents`; fixed fake CTA fallbacks (`proj-1`, demo id, `#whatsapp`) to real routes; admin pool now uses resolved real track names with honestly-empty skills; deleted the uncalled `realtimeMatcher` (fake first-row "matching" + trust bypass) and `autoDataMapper` (localStorage fantasy data). Verified: 14/14 unit tests on the real modules + build.
- **Profile persistence (repair)** — `011_profile_fields.sql` (run in SQL Editor) adds the 12 columns the Profile UI edits but never existed (avatar/location/links per role, company size, GSTIN); `updateProfile` now persists student extras + full mentor/business branches via a tested pure helper; password change is real (verifies current password, calls `updateUser`, surfaces errors); saves are awaited with error display; company-size placeholder added. Verified: 14/14 unit + SSR probes + migration idempotency + build.
- **Committed test suite** — `backend/tests/` (65 node:test gates over a shared stub harness + real-server wiring test), `frontend/tests/` (33 vitest units + component tests, incl. mocked password-change flows), `supabase/tests/run.sh` (full chain + idempotency + 22-check tamper matrix on ephemeral Postgres), `scripts/verify-all.sh` (everything + build, exit-nonzero on failure), README Testing section. Fixed along the way: shared-harness `read` default, `007_fix.sql` re-run (`duplicate_table`), rate-test hermeticity (710s → 1s), unstable test mock identities. Verified: `./scripts/verify-all.sh` GREEN (127 checks + build).
- **UI honesty batch** — student dashboard shows the real average rating, real weekly active days, open-only projects, and a single verified count; talent tab no longer duplicates dual-verified people; mentor track/company labels resolved from real data; `/admin/:section` deep links work with matching sidebar + new mobile admin tabs; cookie banner clears the mobile nav; landing enroll links carry mode/role + preselect the track on step 1; matching empty-state copy matches the request flow. Backend: `/health` probes the real DB (503 when degraded), global 100/min throttle, unused `jsonwebtoken` removed. Verified: `./scripts/verify-all.sh` GREEN (134 checks + build).
- **Portfolio PDF export** — Print/PDF button on the portfolio header; full print stylesheet (light theme, unbroken credential cards, work-link URLs printed, provenance footer kept, chrome hidden); tab/PDF named after the student. Verified: 3 new vitest render tests + full `./scripts/verify-all.sh` GREEN (137 checks + build).
- **Project management** — businesses can now edit postings (whitelisted fields), toggle open↔closed (workflow states locked), and delete only untouched projects (409 with close-instead guidance otherwise); ownership enforced on every path. UI: per-card Edit/Close/Delete with edit modal + two-click delete confirm. README API table completed (35 endpoints). Verified: 6 backend gates + 4 dashboard interaction tests + full `./scripts/verify-all.sh` GREEN (147 checks + build).
- **Pre-launch batch** — security headers (CSP, HSTS, frame/clickjacking, nosniff, referrer, permissions) in both `vercel.json` files, validated by the runner; mentor Activity tab now shows the real notification stream via a new `ActivityFeed` component (dead `ACTIVITY_FEED` stub removed); admin assignment notifies the mentor too (`student_assigned` type). Verified: full `./scripts/verify-all.sh` GREEN (152 checks + build).
- **Completion batch** — mentors set their own capacity 1–20 in Profile (persisted, clamped, honored by matching + assignment); students withdraw pending applications (`DELETE /applications/:id`, ownership + status guarded, UI in Activity tab); admin overview gained a trends section (`GET /admin/stats`: exact totals, signup chart, verification funnel, roles, per-track counts) rendered dependency-free; tiny-text contrast micro-pass. Verified: full `./scripts/verify-all.sh` GREEN (161 checks + build).
