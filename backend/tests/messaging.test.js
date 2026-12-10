// Messaging: participants chat per mentorship; strangers blocked;
// validation, unread counts, read marking, message notifications.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('messaging', () => {
  let base;
  let db;
  let closeAll;

  before(async () => {
    const { tokens, users } = actors('student-token', 'student2-token', 'mentor-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        mentorships: [{ id: 'mship-1', student_id: 'student-1', mentor_id: 'mentor-1', status: 'active' }],
        messages: [],
        notifications: [],
      },
    });
    const app = await startApp(stub.url, [['/mentorships', 'src/modules/mentorship/routes.js'], ['/mentorships', 'src/modules/mentorship/message-routes.js']]);
    db = stub.db;
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('student sends -> 201 and mentor is notified with thread link', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/mship-1/messages', TOKENS.student, { body: 'Hello mentor' });
    assert.equal(r.status, 201);
    assert.equal(r.json.sender_id, 'student-1');
    const n = db.notifications.find((x) => x.user_id === 'mentor-1');
    assert.ok(n);
    assert.equal(n.link, '/messages/mship-1');
  });

  it('mentor replies -> 201', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/mship-1/messages', TOKENS.mentor, { body: 'Hi! How can I help?' });
    assert.equal(r.status, 201);
  });

  it('stranger sends -> 403; empty/oversize -> 400', async () => {
    assert.equal((await apiCall(base, 'POST', '/mentorships/mship-1/messages', TOKENS.student2, { body: 'hijack' })).status, 403);
    assert.equal((await apiCall(base, 'POST', '/mentorships/mship-1/messages', TOKENS.student, { body: '   ' })).status, 400);
    assert.equal((await apiCall(base, 'POST', '/mentorships/mship-1/messages', TOKENS.student, { body: 'x'.repeat(2001) })).status, 400);
  });

  it('participant reads thread oldest-first; stranger -> 403; missing -> 404', async () => {
    const r = await apiCall(base, 'GET', '/mentorships/mship-1/messages', TOKENS.student);
    assert.equal(r.status, 200);
    assert.equal(r.json.length, 2);
    assert.equal(r.json[0].body, 'Hello mentor');
    assert.equal((await apiCall(base, 'GET', '/mentorships/mship-1/messages', TOKENS.student2)).status, 403);
    assert.equal((await apiCall(base, 'GET', '/mentorships/nope/messages', TOKENS.student)).status, 404);
  });

  it('unread counts appear and clear on read', async () => {
    const before = await apiCall(base, 'GET', '/mentorships', TOKENS.mentor);
    assert.equal(before.json[0]?.unread_count, 1);
    assert.equal((await apiCall(base, 'PUT', '/mentorships/mship-1/messages/read', TOKENS.mentor, {})).status, 200);
    const after = await apiCall(base, 'GET', '/mentorships', TOKENS.mentor);
    assert.equal(after.json[0]?.unread_count, 0);
    assert.equal((await apiCall(base, 'PUT', '/mentorships/mship-1/messages/read', TOKENS.student2, {})).status, 403);
  });
});
