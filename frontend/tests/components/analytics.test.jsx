import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import AnalyticsPanel from '../../src/components/AnalyticsPanel.jsx';

const STATS = {
  totals: { users: 10, mentorships: 3, applications: 6, submissions: 4, projects: 5 },
  usersByRole: { student: 6, mentor: 2, business: 1, admin: 1 },
  signupsLast14Days: Array.from({ length: 14 }, (_, i) => ({
    date: `2026-11-${String(i + 1).padStart(2, '0')}`,
    count: i % 3,
  })),
  funnel: { applied: 6, accepted: 3, submitted: 4, rated: 2, endorsed: 1 },
  mentorshipsByStatus: { pending: 1, active: 2, completed: 0, ended: 0 },
  projectsByTrack: [{ track: 'Tech', count: 4 }, { track: 'Design', count: 1 }],
  avgRating: 4.5,
};

let container;
let root;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});
afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container.remove();
  root = null;
});

function render(stats) {
  act(() => {
    root = createRoot(container);
    root.render(<AnalyticsPanel stats={stats} />);
  });
  return container;
}

describe('AnalyticsPanel', () => {
  it('renders nothing without stats', () => {
    const c = render(null);
    expect(c.textContent).toBe('');
  });

  it('renders all four sections with values', () => {
    const c = render(STATS);
    expect(c.textContent).toContain('Signups — last 14 days');
    expect(c.textContent).toContain('Verification funnel');
    expect(c.textContent).toContain('avg rating 4.5/5');
    expect(c.textContent).toContain('Users by role');
    expect(c.textContent).toContain('10 total accounts');
    expect(c.textContent).toContain('Projects by track');
    expect(c.textContent).toContain('Tech');
  });

  it('labels chart bars accessibly', () => {
    const c = render(STATS);
    expect(c.querySelector('[aria-label="Applied: 6"]')).not.toBeNull();
    expect(c.querySelector('[aria-label="Dual-verified: 1"]')).not.toBeNull();
    expect(c.querySelector('[aria-label="Daily signups bar chart"]')).not.toBeNull();
  });
});
