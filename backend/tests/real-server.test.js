// Real-server wiring: boots src/index.js itself to prove the production
// mount table (CORS allowlist, auth rate limit, 404 handler).
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { startStub } from './helpers/harness.mjs';

const BACKEND_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe('real server wiring', () => {
  let child;
  let base;
  let stub;

  before(async () => {
    // Back the real server with a stub Supabase so DB-backed probes are fast
    // and hermetic (no real network).
    stub = await startStub({ tables: { tracks: [{ id: 'track-1', name: 'Tech' }] } });
    // Pick the first free candidate port
    let lastErr;
    for (const port of [32191, 32192, 32193, 32194, 32195]) {
      child = spawn(process.execPath, ['src/index.js'], {
        cwd: BACKEND_ROOT,
        env: {
          ...process.env,
          PORT: String(port),
          FRONTEND_URL: 'http://localhost:5173',
          SUPABASE_URL: stub.url,
          SUPABASE_SERVICE_ROLE_KEY: 'test-key',
        },
        stdio: 'ignore',
      });
      base = `http://127.0.0.1:${port}`;
      for (let i = 0; i < 60; i++) {
        await sleep(100);
        try {
          const r = await fetch(`${base}/health`);
          if (r.ok) return;
          lastErr = `health ${r.status}`;
          break;
        } catch (e) {
          lastErr = e.message;
        }
      }
      child.kill('SIGKILL');
    }
    throw new Error(`test server never came up (${lastErr})`);
  }, { timeout: 60000 });

  after(() => {
    child?.kill('SIGKILL');
    stub?.close();
  });

  it('allows the configured origin', async () => {
    const r = await fetch(`${base}/health`, { headers: { Origin: 'http://localhost:5173' } });
    assert.equal(r.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  });

  it('blocks wildcard vercel subdomains', async () => {
    const r = await fetch(`${base}/health`, { headers: { Origin: 'https://evil.vercel.app' } });
    assert.equal(r.headers.get('access-control-allow-origin'), null);
  });

  it('reports a live database connection', async () => {
    const r = await fetch(`${base}/health`);
    const body = await r.json();
    assert.equal(r.status, 200);
    assert.equal(body.supabase, 'connected');
  });

  it('returns JSON 404 for unknown routes', async () => {
    const r = await fetch(`${base}/nope`);
    assert.equal(r.status, 404);
    assert.ok((await r.json()).error);
  });

  it('rate-limits globally (shared 100/min quota)', async () => {
    // The 404 above consumed 1 request of the shared quota (/health bypasses
    // the limiter), so 99 more pass and the rest are rejected.
    let ok = 0;
    let limited = 0;
    for (let i = 0; i < 101; i++) {
      const rr = await fetch(`${base}/api/auth/tracks`);
      if (rr.status === 200) ok++;
      else if (rr.status === 429) limited++;
    }
    assert.equal(ok, 99);
    assert.equal(limited, 2);
  });
});
