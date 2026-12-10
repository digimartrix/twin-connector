// Notifications: every platform event alerts the right recipient;
// read APIs enforce ownership; flows survive notify outages.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('notifications', () => {
  let base;
  let db;
  let stubCtl;
  let closeAll;
  let appId;
  let subId;

  before(async () => {
    const { tokens, users } = actors('student-token', 'student2-token', 'biz-token', 'mentor-token', 'admin-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        mentor_profiles: [{ user_id: 'mentor-1', verified: true, max_students: 5 }],
        tracks: [{ id: 'track-1', name: 'Tech' }],
        projects: [
          { id: 'proj-1', business_id: 'biz-1', status: 'open', title: 'Site' },
          { id: 'proj-2', business_id: 'biz-1', status: 'open', title: 'App' },
        ],
        mentorships: [],
        mentor_goals: [],
        applications: [],
        submissions: [],
        notifications: [],
      },
    });
    const app = await startApp(stub.url, [
      ['/mentorships', 'src/modules/mentorship/routes.js'],
      ['/goals', 'src/modules/mentorship/goal-routes.js'],
      ['/projects', 'src/modules/projects/routes.js'],
      ['/applications', 'src/modules/projects/application-routes.js'],
      ['/submissions', 'src/modules/submissions/routes.js'],
      ['/notifications', 'src/modules/notifications/routes.js'],
    ]);
    db = stub.db;
    stubCtl = stub;
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  const forUser = (uid, type) => db.notifications.filter((n) => n.user_id === uid && (!type || n.type === type));

  it('request notifies admins', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/request', TOKENS.student, { track_id: 'track-1' });
    assert.equal(r.status, 201);
    assert.equal(forUser('admin-1', 'mentor_requested').length, 1);
  });

  it('assign notifies the student', async () => {
    const mshipId = db.mentorships[0].id;
    const r = await apiCall(base, 'POST', `/mentorships/${mshipId}/assign`, TOKENS.admin, { mentor_id: 'mentor-1' });
    assert.equal(r.status, 200);
    assert.equal(forUser('student-1', 'mentor_assigned').length, 1);
  });

  it('apply notifies the business', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/apply', TOKENS.student, { cover_note: 'hi' });
    assert.equal(r.status, 201);
    assert.equal(forUser('biz-1', 'application_received').length, 1);
    appId = r.json.id;
  });

  it('accept notifies the student with project link', async () => {
    const r = await apiCall(base, 'POST', `/applications/${appId}/accept`, TOKENS.biz, {});
    assert.equal(r.status, 200);
    assert.equal(forUser('student-1', 'application_accepted')[0]?.link, '/projects/proj-1');
  });

  it('submit notifies the business with submission link', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/submit', TOKENS.student, { work_link: 'https://x/y' });
    assert.equal(r.status, 201);
    subId = r.json.id;
    assert.equal(forUser('biz-1', 'submission_received')[0]?.link, `/submissions/${subId}`);
  });

  it('rate notifies student and mentor', async () => {
    const r = await apiCall(base, 'POST', `/submissions/${subId}/rate`, TOKENS.biz, { rating: 5, feedback: 'great' });
    assert.equal(r.status, 200);
    assert.equal(forUser('student-1', 'submission_rated').length, 1);
    assert.equal(forUser('mentor-1', 'endorsement_ready').length, 1);
  });

  it('endorse notifies the student with portfolio link', async () => {
    const r = await apiCall(base, 'POST', `/submissions/${subId}/endorse`, TOKENS.mentor, { feedback: 'ok' });
    assert.equal(r.status, 200);
    assert.equal(forUser('student-1', 'endorsed')[0]?.link, '/portfolio/student-1');
  });

  it('goal create + complete notify student then mentor', async () => {
    const mshipId = db.mentorships[0].id;
    const g = await apiCall(base, 'POST', `/mentorships/${mshipId}/goals`, TOKENS.mentor, { goal_text: 'Do it' });
    assert.equal(g.status, 201);
    assert.equal(forUser('student-1', 'goal_assigned').length, 1);
    const c = await apiCall(base, 'PUT', `/goals/${g.json.id}/complete`, TOKENS.student, {});
    assert.equal(c.status, 200);
    assert.equal(forUser('mentor-1', 'goal_completed').length, 1);
  });

  it('users list only their own; count_only works', async () => {
    const r = await apiCall(base, 'GET', '/notifications', TOKENS.student);
    assert.equal(r.status, 200);
    assert.equal(r.json.length, 5);
    assert.ok(r.json.every((n) => n.user_id === 'student-1'));
    const s2 = await apiCall(base, 'GET', '/notifications', TOKENS.student2);
    assert.equal(s2.json.length, 0);
    const c = await apiCall(base, 'GET', '/notifications?count_only=true', TOKENS.student);
    assert.equal(c.json.unreadCount, 5);
  });

  it("stranger mark-read 404s; owner succeeds; read-all clears", async () => {
    const oneId = forUser('student-1')[0].id;
    assert.equal((await apiCall(base, 'PUT', `/notifications/${oneId}/read`, TOKENS.student2, {})).status, 404);
    assert.equal(db.notifications.find((n) => n.id === oneId).read, false);
    assert.equal((await apiCall(base, 'PUT', `/notifications/${oneId}/read`, TOKENS.student, {})).status, 200);
    assert.equal((await apiCall(base, 'PUT', '/notifications/read-all', TOKENS.student, {})).status, 200);
    assert.ok(forUser('student-1').every((n) => n.read));
  });

  it('flows survive a notification outage', async () => {
    stubCtl.setFail('POST notifications');
    const before = db.notifications.length;
    const r = await apiCall(base, 'POST', '/projects/proj-2/apply', TOKENS.student2, { cover_note: 'hi' });
    stubCtl.setFail('POST notifications', false);
    assert.equal(r.status, 201);
    assert.equal(db.notifications.length, before);
  });
});
