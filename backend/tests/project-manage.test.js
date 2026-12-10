// Project management: owners edit content, toggle open/closed, and delete
// only untouched projects; everyone else is refused.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('project management', () => {
  let base;
  let db;
  let closeAll;

  before(async () => {
    const { tokens, users } = actors('biz-token', 'biz2-token', 'student-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        projects: [
          { id: 'proj-1', business_id: 'biz-1', status: 'open', title: 'Old title' },
          { id: 'proj-2', business_id: 'biz-1', status: 'in_progress', title: 'Active work' },
          { id: 'proj-3', business_id: 'biz-2', status: 'open', title: 'Theirs' },
        ],
        applications: [{ id: 'app-1', project_id: 'proj-2', student_id: 'student-1' }],
        submissions: [],
      },
    });
    const app = await startApp(stub.url, [['/projects', 'src/modules/projects/routes.js']]);
    db = stub.db;
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('owner edits content fields', async () => {
    const r = await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.biz, { title: 'New title', skills_required: ['React'] });
    assert.equal(r.status, 200);
    assert.equal(r.json.title, 'New title');
    assert.deepEqual(r.json.skills_required, ['React']);
  });

  it('ownership transfer attempts are dropped (nothing to update)', async () => {
    const r = await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.biz, { business_id: 'biz-2' });
    assert.equal(r.status, 400);
    assert.equal(db.projects.find((p) => p.id === 'proj-1').business_id, 'biz-1');
  });

  it('empty patch -> 400; missing project -> 404', async () => {
    assert.equal((await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.biz, {})).status, 400);
    assert.equal((await apiCall(base, 'PUT', '/projects/nope', TOKENS.biz, { title: 'x' })).status, 404);
  });

  it("other business -> 403; student -> 403", async () => {
    assert.equal((await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.biz2, { title: 'x' })).status, 403);
    assert.equal((await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.student, { title: 'x' })).status, 403);
  });

  it('open <-> closed toggles; workflow states locked', async () => {
    assert.equal((await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.biz, { status: 'closed' })).status, 200);
    assert.equal(db.projects.find((p) => p.id === 'proj-1').status, 'closed');
    assert.equal((await apiCall(base, 'PUT', '/projects/proj-1', TOKENS.biz, { status: 'open' })).status, 200);
    const r = await apiCall(base, 'PUT', '/projects/proj-2', TOKENS.biz, { status: 'closed' });
    assert.equal(r.status, 400);
  });

  it('deletes only untouched projects', async () => {
    assert.equal((await apiCall(base, 'DELETE', '/projects/proj-2', TOKENS.biz)).status, 409);
    assert.equal((await apiCall(base, 'DELETE', '/projects/proj-3', TOKENS.biz)).status, 403);
    assert.equal((await apiCall(base, 'DELETE', '/projects/nope', TOKENS.biz)).status, 404);
    const r = await apiCall(base, 'DELETE', '/projects/proj-1', TOKENS.biz);
    assert.equal(r.status, 200);
    assert.ok(!db.projects.find((p) => p.id === 'proj-1'));
  });
});
