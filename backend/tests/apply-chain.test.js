// Apply -> accept -> submit gate: dupes rejected, pre-accept submit refused,
// submits idempotent.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall, actors, TOKENS } from './helpers/harness.mjs';

describe('apply/accept/submit gate', () => {
  let base;
  let db;
  let closeAll;
  let appId;

  before(async () => {
    const { tokens, users } = actors('student-token', 'student2-token', 'biz-token');
    const stub = await startStub({
      tokens,
      tables: {
        users,
        projects: [{ id: 'proj-1', business_id: 'biz-1', status: 'open' }],
        applications: [],
        submissions: [],
      },
    });
    const app = await startApp(stub.url, [
      ['/projects', 'src/modules/projects/routes.js'],
      ['/applications', 'src/modules/projects/application-routes.js'],
    ]);
    db = stub.db;
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('apply -> 201 applied', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/apply', TOKENS.student, { cover_note: 'I can do this' });
    assert.equal(r.status, 201);
    assert.equal(r.json.status, 'applied');
    appId = r.json.id;
  });

  it('double-apply -> 409', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/apply', TOKENS.student, { cover_note: 'again' });
    assert.equal(r.status, 409);
  });

  it('submit-before-accept -> 403', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/submit', TOKENS.student2, { work_link: 'https://x/y' });
    assert.equal(r.status, 403);
  });

  it('business lists 1 applicant', async () => {
    const r = await apiCall(base, 'GET', '/applications?project_id=proj-1', TOKENS.biz);
    assert.equal(r.status, 200);
    assert.equal(r.json.length, 1);
  });

  it('accept -> 200 and flips project in_progress', async () => {
    const r = await apiCall(base, 'POST', `/applications/${appId}/accept`, TOKENS.biz, {});
    assert.equal(r.status, 200);
    assert.equal(r.json.status, 'accepted');
    assert.equal(db.projects[0].status, 'in_progress');
  });

  it('submit-after-accept -> 201', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/submit', TOKENS.student, { work_link: 'https://github.com/s/p' });
    assert.equal(r.status, 201);
    assert.equal(r.json.work_link, 'https://github.com/s/p');
  });

  it('double-submit stays idempotent (1 row)', async () => {
    const r = await apiCall(base, 'POST', '/projects/proj-1/submit', TOKENS.student, { work_link: 'https://github.com/s/p2' });
    assert.equal(r.status, 201);
    assert.equal(db.submissions.length, 1);
  });
});
