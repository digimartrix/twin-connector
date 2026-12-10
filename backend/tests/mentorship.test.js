// Mentorship trust chain: request -> admin list -> assign with
// verified + capacity enforcement.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('mentorship trust chain', () => {
  let base;
  let db;
  let closeAll;
  let reqId;

  before(async () => {
    const { tokens, users } = actors('student-token', 'mentor-token', 'admin-token');
    const stub = await startStub({
      tokens,
      tables: {
        users: [
          ...users,
          { id: 'mentor-2', role: 'mentor', status: 'active', full_name: 'Men Two' },
          { id: 'mentor-3', role: 'mentor', status: 'active', full_name: 'Men Three' },
        ],
        mentor_profiles: [
          { user_id: 'mentor-1', verified: true, max_students: 5 },
          { user_id: 'mentor-2', verified: false, max_students: 5 },
          { user_id: 'mentor-3', verified: true, max_students: 1 },
        ],
        mentorships: [{ id: 'mship-full', student_id: 'student-9', mentor_id: 'mentor-3', status: 'active' }],
        tracks: [{ id: 'track-1', name: 'Tech' }],
        notifications: [],
      },
    });
    // mentor-2/mentor-3 need no tokens (admin acts); student-9 needs no user row (count query only)
    const app = await startApp(stub.url, [['/mentorships', 'src/modules/mentorship/routes.js']]);
    db = stub.db;
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('request -> 201 pending without mentor', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/request', TOKENS.student, { track_id: 'track-1' });
    assert.equal(r.status, 201);
    assert.equal(r.json.status, 'pending');
    assert.ok(!r.json.mentor_id);
    reqId = r.json.id;
  });

  it('double-request -> 409', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/request', TOKENS.student, {});
    assert.equal(r.status, 409);
  });

  it('admin pending list shows the request; student gets 403', async () => {
    const r = await apiCall(base, 'GET', '/mentorships/pending', TOKENS.admin);
    assert.equal(r.status, 200);
    assert.equal(r.json.length, 1);
    assert.equal(r.json[0].id, reqId);
    const denied = await apiCall(base, 'GET', '/mentorships/pending', TOKENS.student);
    assert.equal(denied.status, 403);
  });

  it('assign unverified mentor -> 400', async () => {
    const r = await apiCall(base, 'POST', `/mentorships/${reqId}/assign`, TOKENS.admin, { mentor_id: 'mentor-2' });
    assert.equal(r.status, 400);
  });

  it('assign at-capacity mentor -> 400', async () => {
    const r = await apiCall(base, 'POST', `/mentorships/${reqId}/assign`, TOKENS.admin, { mentor_id: 'mentor-3' });
    assert.equal(r.status, 400);
  });

  it('assign verified mentor -> 200 active', async () => {
    const r = await apiCall(base, 'POST', `/mentorships/${reqId}/assign`, TOKENS.admin, { mentor_id: 'mentor-1' });
    assert.equal(r.status, 200);
    assert.equal(r.json.status, 'active');
    assert.equal(r.json.mentor_id, 'mentor-1');
  });

  it('assign notifies the mentor with students link', async () => {
    const n = db.notifications.find((x) => x.user_id === 'mentor-1' && x.type === 'student_assigned');
    assert.ok(n);
    assert.equal(n.link, '/students');
  });

  it('non-admin assign -> 403', async () => {
    const r = await apiCall(base, 'POST', `/mentorships/${reqId}/assign`, TOKENS.mentor, { mentor_id: 'mentor-1' });
    assert.equal(r.status, 403);
  });

  it('re-assign active -> 400/404', async () => {
    const r = await apiCall(base, 'POST', `/mentorships/${reqId}/assign`, TOKENS.admin, { mentor_id: 'mentor-1' });
    assert.ok(r.status === 400 || r.status === 404);
  });
});
