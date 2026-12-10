// Rate + endorse: ownership checks, validation, active-mentor gate.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('rate/endorse', () => {
  let base;
  let closeAll;

  before(async () => {
    const { tokens, users } = actors('biz-token', 'biz2-token', 'mentor-token', 'mentor2-token', 'student-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        projects: [{ id: 'proj-1', business_id: 'biz-1' }],
        submissions: [{ id: 'sub-1', project_id: 'proj-1', student_id: 'student-1', business_rating: null, mentor_endorsed: false }],
        mentorships: [{ id: 'mship-1', student_id: 'student-1', mentor_id: 'mentor-1', status: 'active' }],
      },
    });
    const app = await startApp(stub.url, [['/submissions', 'src/modules/submissions/routes.js']]);
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('owner rates -> 200 + feedback saved', async () => {
    const r = await apiCall(base, 'POST', '/submissions/sub-1/rate', TOKENS.biz, { rating: 5, feedback: 'Great work' });
    assert.equal(r.status, 200);
    assert.equal(r.json.business_rating, 5);
    assert.equal(r.json.business_feedback, 'Great work');
  });

  it('other business -> 403', async () => {
    const r = await apiCall(base, 'POST', '/submissions/sub-1/rate', TOKENS.biz2, { rating: 1 });
    assert.equal(r.status, 403);
  });

  it('bad rating -> 400', async () => {
    const r = await apiCall(base, 'POST', '/submissions/sub-1/rate', TOKENS.biz, { rating: 9 });
    assert.equal(r.status, 400);
  });

  it('student rates -> 403 role', async () => {
    const r = await apiCall(base, 'POST', '/submissions/sub-1/rate', TOKENS.student, { rating: 5 });
    assert.equal(r.status, 403);
  });

  it('active mentor endorses -> 200 + feedback saved', async () => {
    const r = await apiCall(base, 'POST', '/submissions/sub-1/endorse', TOKENS.mentor, { feedback: 'Solid code' });
    assert.equal(r.status, 200);
    assert.equal(r.json.mentor_endorsed, true);
    assert.equal(r.json.mentor_feedback, 'Solid code');
  });

  it('stranger mentor -> 403', async () => {
    const r = await apiCall(base, 'POST', '/submissions/sub-1/endorse', TOKENS.mentor2, { feedback: 'x' });
    assert.equal(r.status, 403);
  });
});
