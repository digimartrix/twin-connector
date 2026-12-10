// Route-order regression: /mine and /needs-review must match their own
// guarded routes, not the public /:id handlers.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startStub, startApp, apiCall } from './helpers/harness.mjs';

describe('route order', () => {
  let base;
  let closeAll;

  before(async () => {
    const stub = await startStub({ tables: { projects: [], submissions: [] } });
    const app = await startApp(stub.url, [
      ['/projects', 'src/modules/projects/routes.js'],
      ['/submissions', 'src/modules/submissions/routes.js'],
    ]);
    base = app.base;
    closeAll = () => { app.close(); stub.close(); };
  });

  after(() => closeAll());

  it('/projects/mine hits the guarded route (401, not 404)', async () => {
    const r = await apiCall(base, 'GET', '/projects/mine');
    assert.equal(r.status, 401);
    assert.match(r.json.error, /Authorization header/);
  });

  it('/submissions/needs-review hits the guarded route', async () => {
    const r = await apiCall(base, 'GET', '/submissions/needs-review');
    assert.equal(r.status, 401);
  });

  it('param routes still work', async () => {
    const r = await apiCall(base, 'GET', '/projects/does-not-exist');
    assert.equal(r.status, 404);
    assert.match(r.json.error, /Project not found/);
  });

  it('submission param route stays guarded', async () => {
    const r = await apiCall(base, 'GET', '/submissions/does-not-exist');
    assert.equal(r.status, 401);
  });
});
