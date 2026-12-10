// Goals loop: mentor creates, student completes, strangers refused.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('goals loop', () => {
  let base;
  let closeAll;
  let goalId;

  before(async () => {
    const { tokens, users } = actors('mentor-token', 'mentor2-token', 'student-token', 'student2-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        mentorships: [{ id: 'mship-1', student_id: 'student-1', mentor_id: 'mentor-1', status: 'active' }],
        mentor_goals: [],
      },
    });
    const app = await startApp(stub.url, [
      ['/mentorships', 'src/modules/mentorship/routes.js'],
      ['/goals', 'src/modules/mentorship/goal-routes.js'],
    ]);
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('mentor creates goal -> 201 open', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/mship-1/goals', TOKENS.mentor, { goal_text: 'Finish wireframe', due_date: '2026-12-20' });
    assert.equal(r.status, 201);
    assert.equal(r.json.goal_text, 'Finish wireframe');
    assert.equal(r.json.status, 'open');
    goalId = r.json.id;
  });

  it('non-owner mentor -> 403', async () => {
    const r = await apiCall(base, 'POST', '/mentorships/mship-1/goals', TOKENS.mentor2, { goal_text: 'hijack' });
    assert.equal(r.status, 403);
  });

  it('student lists goals with goal_text', async () => {
    const r = await apiCall(base, 'GET', '/goals?mentorship_id=mship-1', TOKENS.student);
    assert.equal(r.status, 200);
    assert.equal(r.json.length, 1);
    assert.equal(r.json[0].goal_text, 'Finish wireframe');
  });

  it('student completes -> 200 done and persists', async () => {
    const r = await apiCall(base, 'PUT', `/goals/${goalId}/complete`, TOKENS.student, {});
    assert.equal(r.status, 200);
    assert.equal(r.json.status, 'done');
    const again = await apiCall(base, 'GET', '/goals?mentorship_id=mship-1', TOKENS.student);
    assert.equal(again.json[0].status, 'done');
  });

  it('stranger student -> 403', async () => {
    const r = await apiCall(base, 'PUT', `/goals/${goalId}/complete`, TOKENS.student2, {});
    assert.equal(r.status, 403);
  });
});
