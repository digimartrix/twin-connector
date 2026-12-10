// Application withdrawal: students retract only their own pending applications.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('application withdrawal', () => {
  let base;
  let db;
  let closeAll;

  before(async () => {
    const { tokens, users } = actors('student-token', 'student2-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        applications: [
          { id: 'app-1', project_id: 'proj-1', student_id: 'student-1', status: 'applied' },
          { id: 'app-2', project_id: 'proj-1', student_id: 'student-1', status: 'accepted' },
          { id: 'app-3', project_id: 'proj-1', student_id: 'student-2', status: 'applied' },
        ],
      },
    });
    const app = await startApp(stub.url, [['/applications', 'src/modules/projects/application-routes.js']]);
    db = stub.db;
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it("other student's application -> 403", async () => {
    const r = await apiCall(base, 'DELETE', '/applications/app-3', TOKENS.student);
    assert.equal(r.status, 403);
    assert.ok(db.applications.find((a) => a.id === 'app-3'));
  });

  it('accepted application -> 400, kept', async () => {
    const r = await apiCall(base, 'DELETE', '/applications/app-2', TOKENS.student);
    assert.equal(r.status, 400);
    assert.ok(db.applications.find((a) => a.id === 'app-2'));
  });

  it('missing application -> 404', async () => {
    assert.equal((await apiCall(base, 'DELETE', '/applications/nope', TOKENS.student)).status, 404);
  });

  it('own pending application withdraws -> 200 and row gone', async () => {
    const r = await apiCall(base, 'DELETE', '/applications/app-1', TOKENS.student);
    assert.equal(r.status, 200);
    assert.ok(!db.applications.find((a) => a.id === 'app-1'));
  });
});
