import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../src/contexts/AuthContext.jsx';
import Portfolio from '../../src/pages/Portfolio.jsx';

const FIXTURES = {
  users: { data: { id: 'stu-1', full_name: 'Vikram Selvan', role: 'student' }, error: null },
  student_profiles: {
    data: {
      college_name: 'PSG College', year_of_study: 3, skills: ['React'], bio: 'Builder',
      track: { name: 'Tech / Web Development', accent_hex: '#00C49F' },
    },
    error: null,
  },
  submissions: {
    data: [
      {
        id: 'sub-1', work_link: 'https://github.com/vikram/portal', business_rating: 5,
        business_feedback: 'Great work', mentor_endorsed: true, mentor_feedback: 'Solid',
        created_at: '2026-11-01T00:00:00Z',
        project: {
          title: 'SaaS Portal', description: 'Built a portal',
          skills_required: ['React'], track: { name: 'Tech / Web Development', accent_hex: '#00C49F' },
          business: { full_name: 'Ravi' }, business_profile: { company_name: 'Nova Labs' },
        },
      },
    ],
    error: null,
  },
};

vi.mock('../../src/lib/supabase.js', () => {
  function query(result) {
    const q = {
      select: () => q,
      eq: () => q,
      neq: () => q,
      order: () => q,
      limit: () => q,
      not: () => q,
      single: async () => result,
      maybeSingle: async () => result,
      then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
    };
    return q;
  }
  return {
    supabase: {
      from: (table) => ({
        select: () => query(FIXTURES[table] || { data: null, error: null }),
      }),
      auth: {
        getSession: async () => ({ data: { session: null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
      channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
      removeChannel: () => {},
    },
  };
});

let container;
let root;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});
afterEach(async () => {
  await act(async () => {
    root?.unmount();
  });
  container.remove();
  root = null;
});

async function renderPortfolio() {
  await act(async () => {
    root = createRoot(container);
    root.render(
      <MemoryRouter initialEntries={['/portfolio/stu-1']}>
        <AuthProvider>
          <Routes>
            <Route path="/portfolio/:id" element={<Portfolio />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
  });
  return container;
}

describe('Portfolio page', () => {
  it('renders the student, credential, and both sign-offs', async () => {
    const c = await renderPortfolio();
    expect(c.textContent).toContain('Vikram Selvan');
    expect(c.textContent).toContain('SaaS Portal');
    expect(c.textContent).toContain('Nova Labs');
    expect(c.textContent).toContain('Business Manager Sign-Off');
    expect(c.textContent).toContain('Industry Mentor Endorsement');
    expect(c.textContent).toContain('1 VERIFIED COMMERCIAL CREDENTIALS');
  });

  it('offers Print/PDF export with a print-friendly document title', async () => {
    const c = await renderPortfolio();
    const btn = [...c.querySelectorAll('button')].find((b) => b.textContent.includes('Print / PDF'));
    expect(btn).not.toBeNull();
    expect(document.title).toContain('Vikram Selvan');
  });

  it('marks work links for URL printing', async () => {
    const c = await renderPortfolio();
    const link = c.querySelector('a.print-url[href="https://github.com/vikram/portal"]');
    expect(link).not.toBeNull();
  });
});
