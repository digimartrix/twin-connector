// Hardening: profile privilege bugs, IDOR scoping, login/signup guards,
// null defaults, auth rate limiting.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';
import { generalRateLimit } from '../src/middleware/rateLimit.js';
import express from 'express';

describe('hardening', () => {
  let base;
  let limitedBase;
  let db;
  let closeAll;

  before(async () => {
    const { tokens, users } = actors('student-token', 'student2-token', 'biz-token', 'biz2-token', 'mentor-token', 'mentor2-token', 'mentor4-token', 'admin-token');
    const stub = await startStub({
      tokens,
      passwordLogins: {
        'suspended@x': { id: 'student-s' },
        'noconfirm@x': { id: 'student-1', noSession: true },
      },
      tables: {
        users: [...users, { id: 'student-s', role: 'student', status: 'suspended', full_name: 'Banned' }],
        tracks: [{ id: 'track-1', name: 'Tech' }],
        student_profiles: [{ user_id: 'student-1', college_name: 'Old College' }],
        mentor_profiles: [
          { user_id: 'mentor-1', verified: true, max_students: 5 },
          { user_id: 'mentor-4', verified: true, max_students: null },
        ],
        projects: [
          { id: 'proj-1', business_id: 'biz-1' },
          { id: 'proj-2', business_id: 'biz-2' },
        ],
        applications: [
          { id: 'app-1', project_id: 'proj-1', student_id: 'student-1' },
          { id: 'app-2', project_id: 'proj-2', student_id: 'student-2' },
        ],
        submissions: [
          { id: 'sub-1', project_id: 'proj-1', student_id: 'student-1', project: { id: 'proj-1', business_id: 'biz-1' } },
          { id: 'sub-2', project_id: 'proj-2', student_id: 'student-2', project: { id: 'proj-2', business_id: 'biz-2' } },
        ],
        mentorships: [{ id: 'mship-1', student_id: 'student-1', mentor_id: 'mentor-1', status: 'active' }],
        mentor_goals: [{ id: 'g-1', mentorship_id: 'mship-1', goal_text: 'Do it', status: 'open' }],
      },
    });
    const app = await startApp(stub.url, [
      ['/auth', 'src/modules/auth/routes.js'],
      ['/submissions', 'src/modules/submissions/routes.js'],
      ['/applications', 'src/modules/projects/application-routes.js'],
      ['/mentorships', 'src/modules/mentorship/routes.js'],
      ['/goals', 'src/modules/mentorship/goal-routes.js'],
    ]);
    // Same wiring as index.js: limiter in front of auth
    const { default: authRoutes } = await import('../src/modules/auth/routes.js');
    const limited = express();
    limited.use(express.json());
    limited.use('/auth', generalRateLimit, authRoutes);
    const limitedServer = limited.listen(0, '127.0.0.1');
    await new Promise((r) => limitedServer.on('listening', r));
    db = stub.db;
    base = app.base;
    limitedBase = `http://127.0.0.1:${limitedServer.address().port}`;
    closeAll = () => { app.close(); stub.close(); limitedServer.close(); };
  });

  after(() => closeAll());

  describe('PUT /profile/me', () => {
    it('neutralizes hostile body, saves whitelisted fields', async () => {
      db.users.find((u) => u.id === 'student-1').phone = '111';
      const r = await apiCall(base, 'PUT', '/auth/profile/me', TOKENS.student,
        { user_id: 'student-2', role: 'admin', verified: true, status: 'x', college_name: 'X', junk_col: 'y', full_name: 'Hacker' });
      assert.equal(r.status, 200);
      assert.equal(db.users.find((u) => u.id === 'student-2').full_name, 'Stu Two');
      assert.ok(!db.student_profiles.find((p) => p.user_id === 'student-2'));
      const mine = db.student_profiles.find((p) => p.user_id === 'student-1');
      assert.equal(mine.college_name, 'X');
      assert.ok(!('junk_col' in mine) && !('role' in mine) && !('verified' in mine));
      assert.equal(db.users.find((u) => u.id === 'student-1').phone, '111');
    });

    it('partial update preserves other fields', async () => {
      const r = await apiCall(base, 'PUT', '/auth/profile/me', TOKENS.student, { phone: '999' });
      assert.equal(r.status, 200);
      const me = db.users.find((u) => u.id === 'student-1');
      assert.equal(me.full_name, 'Hacker');
      assert.equal(me.phone, '999');
    });
  });

  describe('submissions IDOR', () => {
    it('owner student reads -> 200; stranger -> 403', async () => {
      assert.equal((await apiCall(base, 'GET', '/submissions/sub-1', TOKENS.student)).status, 200);
      assert.equal((await apiCall(base, 'GET', '/submissions/sub-1', TOKENS.student2)).status, 403);
    });

    it('owning business reads -> 200; other -> 403', async () => {
      assert.equal((await apiCall(base, 'GET', '/submissions/sub-1', TOKENS.biz)).status, 200);
      assert.equal((await apiCall(base, 'GET', '/submissions/sub-1', TOKENS.biz2)).status, 403);
    });

    it('active mentor reads -> 200; stranger -> 403', async () => {
      assert.equal((await apiCall(base, 'GET', '/submissions/sub-1', TOKENS.mentor)).status, 200);
      assert.equal((await apiCall(base, 'GET', '/submissions/sub-1', TOKENS.mentor2)).status, 403);
    });

    it('business list scoped to own; mentor without mentees gets []', async () => {
      const r = await apiCall(base, 'GET', '/submissions', TOKENS.biz);
      assert.equal(r.status, 200);
      assert.deepEqual(r.json.map((s) => s.id), ['sub-1']);
      const m = await apiCall(base, 'GET', '/submissions', TOKENS.mentor2);
      assert.equal(m.status, 200);
      assert.equal(m.json.length, 0);
    });
  });

  describe('applications IDOR', () => {
    it("owner lists applicants; other's project -> 403", async () => {
      const r = await apiCall(base, 'GET', '/applications?project_id=proj-1', TOKENS.biz);
      assert.equal(r.status, 200);
      assert.equal(r.json.length, 1);
      const denied = await apiCall(base, 'GET', '/applications?project_id=proj-2', TOKENS.biz);
      assert.equal(denied.status, 403);
    });

    it('unfiltered business list scoped; mentor without mentees gets []', async () => {
      const r = await apiCall(base, 'GET', '/applications', TOKENS.biz);
      assert.equal(r.status, 200);
      assert.deepEqual(r.json.map((a) => a.id), ['app-1']);
      const m = await apiCall(base, 'GET', '/applications', TOKENS.mentor2);
      assert.equal(m.status, 200);
      assert.equal(m.json.length, 0);
    });
  });

  describe('mentorships + goals IDOR', () => {
    it('business lists mentorships -> 403', async () => {
      assert.equal((await apiCall(base, 'GET', '/mentorships', TOKENS.biz)).status, 403);
    });

    it('member lists goals -> 200; stranger -> 403', async () => {
      const r = await apiCall(base, 'GET', '/goals?mentorship_id=mship-1', TOKENS.student);
      assert.equal(r.status, 200);
      assert.equal(r.json.length, 1);
      assert.equal((await apiCall(base, 'GET', '/goals?mentorship_id=mship-1', TOKENS.student2)).status, 403);
    });
  });

  describe('login/signup guards', () => {
    it('suspended login -> 403', async () => {
      const r = await apiCall(base, 'POST', '/auth/login', null, { email: 'suspended@x', password: 'x' });
      assert.equal(r.status, 403);
    });

    it('session-null login handled, never 500', async () => {
      const r = await apiCall(base, 'POST', '/auth/login', null, { email: 'noconfirm@x', password: 'x' });
      assert.ok(r.status === 401 || r.status === 200);
    });

    it('signup validates input, succeeds truthfully', async () => {
      assert.equal((await apiCall(base, 'POST', '/auth/signup', null, { email: 'a@x' })).status, 400);
      assert.equal((await apiCall(base, 'POST', '/auth/signup', null, { email: 'a@x', password: 'short', full_name: 'N', role: 'student' })).status, 400);
      const r = await apiCall(base, 'POST', '/auth/signup', null, { email: 'new@x', password: 'longenough', full_name: 'New', role: 'student' });
      assert.equal(r.status, 201);
      assert.match(r.json.message, /log in/);
    });
  });

  describe('null defaults', () => {
    it('assign with null max_students succeeds', async () => {
      const req = await apiCall(base, 'POST', '/mentorships/request', TOKENS.student2, {});
      assert.equal(req.status, 201);
      const r = await apiCall(base, 'POST', `/mentorships/${req.json.id}/assign`, TOKENS.admin, { mentor_id: 'mentor-4' });
      assert.equal(r.status, 200);
      assert.equal(r.json.status, 'active');
    });
  });

  describe('auth rate limiting', () => {
    it('100 pass, 101st gets 429', async () => {
      let ok = 0;
      let limited = 0;
      for (let i = 0; i < 101; i++) {
        const rr = await fetch(`${limitedBase}/auth/tracks`);
        if (rr.status === 200) ok++;
        else if (rr.status === 429) limited++;
      }
      assert.equal(ok, 100);
      assert.equal(limited, 1);
    });
  });
});
