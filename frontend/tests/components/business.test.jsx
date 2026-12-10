import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import BusinessDashboard from '../../src/pages/BusinessDashboard.jsx';

const { putMock, deleteMock } = vi.hoisted(() => ({
  putMock: vi.fn(async () => ({ title: 'Edited', description: 'd', skills_required: [], deadline: null })),
  deleteMock: vi.fn(async () => ({})),
}));

vi.mock('../../src/contexts/AuthContext.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  const stableAuth = {
    user: { id: 'biz-1', email: 'b@x.test', role: 'business', full_name: 'Biz Test' },
    profile: { user_id: 'biz-1', company_name: 'Acme' },
    loading: false,
    updateProfile: async () => {},
    signOut: () => {},
  };
  return { ...actual, useAuth: () => stableAuth };
});

vi.mock('../../src/lib/api.js', () => ({
  api: {
    get: async () => [],
    post: async () => ({}),
    put: putMock,
    delete: deleteMock,
  },
}));

const FIXTURES = {
  projects: [
    { id: 'p1', title: 'Site', description: 'd', skills_required: ['React'], deadline: '2026-12-31', status: 'open', business_id: 'biz-1', track: { name: 'Tech / Web Development' }, created_at: '2026-12-01T00:00:00Z' },
    { id: 'p2', title: 'Active work', description: 'd', skills_required: [], deadline: null, status: 'in_progress', business_id: 'biz-1', track: { name: 'Design / UI-UX' }, created_at: '2026-11-01T00:00:00Z' },
  ],
  submissions: [],
  tracks: [{ id: 't1', name: 'Tech / Web Development' }],
};

vi.mock('../../src/lib/supabase.js', () => {
  function query(table) {
    const rows = FIXTURES[table] || [];
    const first = Array.isArray(rows) ? rows[0] || null : rows;
    const q = {
      select: () => q,
      eq: () => q,
      neq: () => q,
      order: () => q,
      limit: () => q,
      ilike: () => q,
      single: async () => ({ data: first, error: null }),
      maybeSingle: async () => ({ data: first, error: null }),
      then: (resolve) => Promise.resolve({ data: rows, error: null }).then(resolve),
    };
    return q;
  }
  return {
    supabase: {
      from: (table) => ({ select: () => query(table) }),
      auth: {
        getSession: async () => ({ data: { session: null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
      channel: () => {
        const ch = { on: () => ch, subscribe: () => ({}) };
        return ch;
      },
      removeChannel: () => {},
    },
  };
});

let container;
let root;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  putMock.mockClear();
  deleteMock.mockClear();
});
afterEach(async () => {
  await act(async () => {
    root?.unmount();
  });
  container.remove();
  root = null;
});

async function renderDashboard() {
  await act(async () => {
    root = createRoot(container);
    root.render(
      <MemoryRouter>
        <BusinessDashboard />
      </MemoryRouter>
    );
  });
  return container;
}

function buttons(c, text) {
  return [...c.querySelectorAll('button')].filter((b) => b.textContent.includes(text));
}

async function openProjectsTab(c) {
  const tab = buttons(c, 'My Projects')[0];
  await act(async () => {
    tab.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
}

describe('BusinessDashboard project management', () => {
  it('shows Edit/Delete per project and Close only for open ones', async () => {
    const c = await renderDashboard();
    await openProjectsTab(c);
    expect(c.textContent).toContain('Site');
    expect(buttons(c, 'Edit').length).toBe(2);
    expect(buttons(c, 'Delete').length).toBe(2);
    expect(buttons(c, 'Close').length).toBe(1);
    expect(buttons(c, 'Reopen').length).toBe(0);
  });

  it('opens the edit modal prefilled and saves through the API', async () => {
    const c = await renderDashboard();
    await openProjectsTab(c);
    await act(async () => {
      buttons(c, 'Edit')[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(c.textContent).toContain('Edit Project');
    const titleInput = c.querySelector('input[value="Site"]');
    expect(titleInput).not.toBeNull();
    const save = buttons(c, 'Save Changes')[0];
    await act(async () => {
      save.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(putMock).toHaveBeenCalledWith(
      '/projects/p1',
      expect.objectContaining({ title: 'Site' })
    );
  });

  it('toggles open/closed through the API', async () => {
    const c = await renderDashboard();
    await openProjectsTab(c);
    await act(async () => {
      buttons(c, 'Close')[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(putMock).toHaveBeenCalledWith('/projects/p1', { status: 'closed' });
  });

  it('requires delete confirmation, then deletes through the API', async () => {
    const c = await renderDashboard();
    await openProjectsTab(c);
    const del = buttons(c, 'Delete')[0];
    await act(async () => {
      del.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(deleteMock).not.toHaveBeenCalled();
    expect(c.textContent).toContain('Confirm delete?');
    const confirm = buttons(c, 'Confirm delete?')[0];
    await act(async () => {
      confirm.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(deleteMock).toHaveBeenCalledWith('/projects/p1');
  });
});
