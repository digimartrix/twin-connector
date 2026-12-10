// Shared PostgREST/GoTrue stub + app mounter for backend gate tests.
// Each test file runs in its own process: start stub -> set env -> import
// routers dynamically (supabase lib reads SUPABASE_URL at import) -> mount.
import http from 'http';

let seq = 1;

function matches(item, params) {
  for (const [k, v] of params.entries()) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict'].includes(k)) continue;
    const eq = /^eq\.(.*)$/.exec(v);
    if (eq && String(item[k]) !== decodeURIComponent(eq[1])) return false;
    const neq = /^neq\.(.*)$/.exec(v);
    if (neq && String(item[k]) === decodeURIComponent(neq[1])) return false;
    const inn = /^in\.\((.*)\)$/.exec(v);
    if (inn && !inn[1].split(',').includes(String(item[k]))) return false;
    const is = /^is\.(.*)$/.exec(v);
    if (is && String(item[k] ?? null) !== is[1]) return false;
  }
  return true;
}

export async function startStub({ tables = {}, tokens = {}, passwordLogins = {}, fail = {} } = {}) {
  const db = Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, [...v]]));
  const failFlags = { ...fail };
  const stub = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const send = (code, obj, extraHeaders = {}) => {
      res.writeHead(code, { 'Content-Type': 'application/json', ...extraHeaders });
      res.end(JSON.stringify(obj));
    };
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      if (url.pathname === '/auth/v1/user') {
        const uid = tokens[(req.headers.authorization || '').replace('Bearer ', '')];
        if (!uid) return send(401, { msg: 'bad token' });
        return send(200, { id: uid, email: `${uid}@test.local` });
      }
      if (url.pathname === '/auth/v1/token') {
        const { email } = body ? JSON.parse(body) : {};
        const login = passwordLogins[email];
        if (!login) return send(400, { msg: 'Invalid login credentials' });
        if (login.noSession) return send(200, { user: { id: login.id, email } });
        return send(200, {
          access_token: 'tok', token_type: 'bearer', expires_in: 3600, refresh_token: 'ref',
          user: { id: login.id, email },
        });
      }
      if (url.pathname === '/auth/v1/admin/users' && req.method === 'POST') {
        const { email } = JSON.parse(body);
        return send(200, { id: `new-user-${seq++}`, email });
      }
      const m = /^\/rest\/v1\/(\w+)$/.exec(url.pathname);
      if (!m || !db[m[1]]) return send(404, { message: 'no table' });
      if (failFlags[`${req.method} ${m[1]}`]) return send(500, { message: 'injected failure' });
      const table = db[m[1]];
      const wantsSingle = (req.headers.accept || '').includes('vnd.pgrst.object+json');
      const wantsCount = (req.headers.prefer || '').includes('count=exact');
      const rangeOf = (rows) => ({ 'Content-Range': rows.length ? `0-${rows.length - 1}/${rows.length}` : '*/0' });
      if (req.method === 'GET' || req.method === 'HEAD') {
        const rows = table.filter((r) => matches(r, url.searchParams));
        if (wantsSingle) {
          if (rows.length !== 1) return send(406, { message: 'no rows' });
          return send(200, rows[0]);
        }
        return send(200, req.method === 'HEAD' ? [] : rows, wantsCount ? rangeOf(rows) : {});
      }
      if (req.method === 'POST') {
        const payload = body ? JSON.parse(body) : {};
        const rowsIn = Array.isArray(payload) ? payload : [payload];
        const isUpsert = (req.headers.prefer || '').includes('merge-duplicates');
        const conflictCols = (url.searchParams.get('on_conflict') || '').split(',').filter(Boolean);
        const out = rowsIn.map((r) => {
          if (isUpsert && conflictCols.length) {
            const found = table.find((t) => conflictCols.every((c) => t[c] === r[c]));
            if (found) return Object.assign(found, r);
          }
          const row = { id: `row-${seq++}`, ...r };
          if (m[1] === 'applications' && !row.status) row.status = 'applied';
          if ((m[1] === 'notifications' || m[1] === 'messages') && row.read === undefined) row.read = false;
          table.push(row);
          return row;
        });
        return send(wantsSingle ? 200 : 201, wantsSingle ? out[0] : out);
      }
      if (req.method === 'PATCH') {
        const patch = body ? JSON.parse(body) : {};
        const rows = table.filter((r) => matches(r, url.searchParams));
        rows.forEach((r) => Object.assign(r, patch));
        if (wantsSingle) {
          if (rows.length !== 1) return send(406, { message: 'no rows' });
          return send(200, rows[0]);
        }
        return send(200, rows);
      }
      if (req.method === 'DELETE') {
        db[m[1]] = table.filter((r) => !matches(r, url.searchParams));
        return send(200, []);
      }
      return send(405, {});
    });
  });
  await new Promise((r) => stub.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${stub.address().port}`;
  return {
    url,
    db,
    setFail: (key, on = true) => { failFlags[key] = on; },
    close: () => stub.close(),
  };
}

// mounts: [['/projects', 'src/modules/projects/routes.js'], ...] (backend-root-relative)
export async function startApp(stubUrl, mounts) {
  process.env.SUPABASE_URL = stubUrl;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
  const { default: express } = await import('express');
  const app = express();
  app.use(express.json());
  for (const [path, mod] of mounts) {
    const { default: router } = await import(new URL(`../../${mod}`, import.meta.url));
    app.use(path, router);
  }
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.on('listening', r));
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    close: () => server.close(),
  };
}

export async function apiCall(base, method, path, token, body) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

export const TOKENS = {
  student: 'student-token',
  student2: 'student2-token',
  mentor: 'mentor-token',
  mentor2: 'mentor2-token',
  biz: 'biz-token',
  biz2: 'biz2-token',
  admin: 'admin-token',
};

export const USERS = {
  'student-token': { id: 'student-1', role: 'student', status: 'active', full_name: 'Stu One' },
  'student2-token': { id: 'student-2', role: 'student', status: 'active', full_name: 'Stu Two' },
  'mentor-token': { id: 'mentor-1', role: 'mentor', status: 'active', full_name: 'Men One' },
  'mentor2-token': { id: 'mentor-2', role: 'mentor', status: 'active', full_name: 'Men Two' },
  'mentor4-token': { id: 'mentor-4', role: 'mentor', status: 'active', full_name: 'Men Four' },
  'biz-token': { id: 'biz-1', role: 'business', status: 'active', full_name: 'Biz One' },
  'biz2-token': { id: 'biz-2', role: 'business', status: 'active', full_name: 'Biz Two' },
  'admin-token': { id: 'admin-1', role: 'admin', status: 'active', full_name: 'Admin' },
};

// Build { tokens, users } maps from a list of token names above
export function actors(...names) {
  const tokens = {};
  const users = [];
  for (const n of names) {
    const u = USERS[n];
    tokens[n] = u.id;
    users.push({ ...u });
  }
  return { tokens, users };
}
