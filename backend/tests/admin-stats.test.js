// Admin stats: exact totals, role breakdown, signup trend, funnel,
// mentorship states, per-track counts; admin-only.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, TOKENS } from './helpers/harness.mjs';

describe('admin stats', () => {
  let base;
  let closeAll;
  let stats;
  const today = new Date().toISOString().slice(0, 10);
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

  before(async () => {
    const stub = await startStub({
      tokens: { 'admin-token': 'admin-1', 'student-token': 'student-1' },
      tables: {
        users: [
          { id: 'admin-1', role: 'admin', created_at: daysAgo(30) },
          { id: 'student-1', role: 'student', created_at: daysAgo(0) },
          { id: 'student-2', role: 'student', created_at: daysAgo(20) },
          { id: 'mentor-1', role: 'mentor', created_at: daysAgo(0) },
          { id: 'biz-1', role: 'business', created_at: daysAgo(3) },
        ],
        applications: [
          { id: 'a1', status: 'applied' },
          { id: 'a2', status: 'applied' },
          { id: 'a3', status: 'accepted' },
        ],
        submissions: [
          { id: 's1', business_rating: 5, mentor_endorsed: true },
          { id: 's2', business_rating: 4, mentor_endorsed: false },
          { id: 's3', business_rating: null, mentor_endorsed: false },
        ],
        mentorships: [
          { id: 'm1', status: 'pending' },
          { id: 'm2', status: 'active' },
        ],
        projects: [
          { id: 'p1', track_id: 't1' },
          { id: 'p2', track_id: 't1' },
          { id: 'p3', track_id: 't2' },
        ],
        tracks: [
          { id: 't1', name: 'Tech' },
          { id: 't2', name: 'Design' },
        ],
      },
    });
    const app = await startApp(stub.url, [['/admin', 'src/modules/admin/routes.js']]);
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('rejects non-admins', async () => {
    assert.equal((await apiCall(base, 'GET', '/admin/stats', TOKENS.student)).status, 403);
  });

  it('returns exact totals and role breakdown', async () => {
    const r = await apiCall(base, 'GET', '/admin/stats', TOKENS.admin);
    assert.equal(r.status, 200);
    stats = r.json;
    assert.deepEqual(stats.totals, { users: 5, mentorships: 2, applications: 3, submissions: 3, projects: 3 });
    assert.deepEqual(stats.usersByRole, { student: 2, mentor: 1, business: 1, admin: 1 });
  });

  it('builds the funnel and average rating', async () => {
    assert.deepEqual(stats.funnel, { applied: 2, accepted: 1, submitted: 3, rated: 2, endorsed: 1 });
    assert.equal(stats.avgRating, 4.5);
    assert.deepEqual(stats.mentorshipsByStatus, { pending: 1, active: 1, completed: 0, ended: 0 });
  });

  it('buckets signups by day and projects by track', async () => {
    assert.equal(stats.signupsLast14Days.length, 14);
    assert.equal(stats.signupsLast14Days.find((d) => d.date === today).count, 2);
    assert.deepEqual(stats.projectsByTrack, [{ track: 'Tech', count: 2 }, { track: 'Design', count: 1 }]);
  });
});
