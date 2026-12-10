import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { buildProfileUpsert } from '../../src/contexts/AuthContext.jsx';
import Profile from '../../src/pages/Profile.jsx';

vi.mock('../../src/contexts/AuthContext.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  // Stable identities (module-level): fresh literals per call would spin
  // effects that depend on [profile, user] forever.
  const stableAuth = {
    user: { id: 'u1', email: 'stu@x.test', role: 'student', full_name: 'Stu Test' },
    profile: { user_id: 'u1', college_name: 'Test College', year_of_study: 3, skills: ['React'], bio: '' },
    loading: false,
    updateProfile: async () => {},
    signOut: () => {},
  };
  return { ...actual, useAuth: () => stableAuth };
});

vi.mock('../../src/lib/supabase.js', () => {
  function query(result = { data: null, error: null }) {
    const q = {
      select: () => q,
      eq: () => q,
      neq: () => q,
      order: () => q,
      limit: () => q,
      in: () => q,
      is: () => q,
      single: async () => result,
      maybeSingle: async () => result,
      then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
    };
    return q;
  }
  return {
    supabase: {
      from: () => ({
        select: () => query(),
        insert: async () => ({ data: null, error: null }),
        upsert: async () => ({ data: null, error: null }),
        update: () => query(),
        delete: () => query(),
      }),
    auth: {
      signInWithPassword: async ({ password }) =>
        password === 'correct-old'
          ? { data: { user: { id: 'u1' } }, error: null }
          : { data: {}, error: new Error('Invalid login credentials') },
      updateUser: async ({ password }) =>
        password && password.length >= 8
          ? { data: {}, error: null }
          : { data: {}, error: new Error('Password too short') },
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: () => {},
    },
  };
});

vi.mock('../../src/lib/api.js', () => ({
  api: { get: async () => [], post: async () => ({}), put: async () => ({}) },
}));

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

async function renderProfile() {
  await act(async () => {
    root = createRoot(container);
    root.render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    );
  });
  return container;
}

function setInputValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function click(el) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

describe('buildProfileUpsert', () => {
  it('builds the full student row', () => {
    const s = buildProfileUpsert(
      { id: 'u1', role: 'student', full_name: 'S' },
      { college_name: 'C', year_of_study: 3, skills: ['R'], bio: 'b', github_url: 'g', portfolio_url: 'p', avatar_url: 'a', location: 'l', track_id: 't1' }
    );
    expect(s.table).toBe('student_profiles');
    expect(Object.keys(s.row).sort()).toEqual(
      ['avatar_url', 'bio', 'college_name', 'github_url', 'location', 'portfolio_url', 'skills', 'track_id', 'user_id', 'year_of_study']
    );
  });

  it('defaults sparse student input without a track key', () => {
    const s = buildProfileUpsert({ id: 'u1', role: 'student' }, {});
    expect(s.row.year_of_study).toBe(1);
    expect(s.row.skills).toEqual([]);
    expect('track_id' in s.row).toBe(false);
  });

  it('builds the mentor row with parsed years', () => {
    const m = buildProfileUpsert(
      { id: 'u2', role: 'mentor' },
      { company: 'Acme', designation: 'Eng', years_experience: '8', linkedin_url: 'li', availability_hours: '4h', avatar_url: 'a', location: 'l' }
    );
    expect(m.table).toBe('mentor_profiles');
    expect(m.row.years_experience).toBe(8);
    expect(Object.keys(m.row).sort()).toEqual(
      ['availability_hours', 'avatar_url', 'company', 'designation', 'linkedin_url', 'location', 'user_id', 'years_experience']
    );
  });

  it('builds the business row with a non-empty company fallback', () => {
    const b = buildProfileUpsert({ id: 'u3', role: 'business', full_name: '' }, { industry: 'SaaS' });
    expect(b.table).toBe('business_profiles');
    expect(b.row.company_name).toBe('Company');
  });

  it('clamps mentor capacity to 1-20 and omits when unset', () => {
    expect(
      buildProfileUpsert({ id: 'u2', role: 'mentor' }, { max_students: 99 }).row.max_students
    ).toBe(20);
    expect(
      buildProfileUpsert({ id: 'u2', role: 'mentor' }, { max_students: -3 }).row.max_students
    ).toBe(1);
    expect(
      'max_students' in buildProfileUpsert({ id: 'u2', role: 'mentor' }, {}).row
    ).toBe(false);
  });

  it('returns null for admin and leaks no privileged keys', () => {
    expect(buildProfileUpsert({ id: 'u9', role: 'admin' }, {})).toBeNull();
    const keys = Object.keys(
      buildProfileUpsert({ id: 'u1', role: 'student' }, { verified: true, role: 'admin' }).row
    );
    expect(keys).not.toContain('verified');
    expect(keys).not.toContain('role');
  });
});

describe('Profile page', () => {
  it('renders security section and honest save copy', async () => {
    const c = await renderProfile();
    expect(c.textContent).toContain('Account Security');
    expect(c.textContent).toContain('Update Password');
    expect(c.textContent).toContain('Changes save to your profile instantly.');
  });

  it('rejects a wrong current password without touching auth update', async () => {
    const c = await renderProfile();
    const inputs = [...c.querySelectorAll('input[type="password"]')];
    expect(inputs.length).toBe(2);
    await act(async () => {
      setInputValue(inputs[0], 'wrong-old');
      setInputValue(inputs[1], 'new-password-1');
    });
    const btn = [...c.querySelectorAll('button')].find((b) => b.textContent === 'Update Password');
    await act(async () => {
      click(btn);
    });
    expect(c.textContent).toContain('Current password is incorrect.');
  });

  it('updates the password with correct credentials', async () => {
    const c = await renderProfile();
    const inputs = [...c.querySelectorAll('input[type="password"]')];
    await act(async () => {
      setInputValue(inputs[0], 'correct-old');
      setInputValue(inputs[1], 'new-password-1');
    });
    const btn = [...c.querySelectorAll('button')].find((b) => b.textContent === 'Update Password');
    await act(async () => {
      click(btn);
    });
    expect(c.textContent).toContain('Password updated successfully');
  });
});
