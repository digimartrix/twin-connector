import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ActivityFeed from '../../src/components/ActivityFeed.jsx';

const { markReadMock } = vi.hoisted(() => ({ markReadMock: vi.fn() }));

vi.mock('../../src/lib/useNotifications.js', () => ({
  useNotifications: () => ({
    notifications: [
      { id: 'n1', type: 'student_assigned', title: 'New student assigned', message: 'A new student joined.', link: '/students', read: false, created_at: new Date().toISOString() },
      { id: 'n2', type: 'goal_completed', title: 'Goal done', message: 'A goal was completed.', link: null, read: true, created_at: new Date().toISOString() },
    ],
    loading: false,
    markRead: markReadMock,
  }),
}));

let container;
let root;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  markReadMock.mockClear();
});
afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container.remove();
  root = null;
});

function renderFeed() {
  act(() => {
    root = createRoot(container);
    root.render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<ActivityFeed limit={10} />} />
          <Route path="/students" element={<p>students-marker</p>} />
        </Routes>
      </MemoryRouter>
    );
  });
  return container;
}

describe('ActivityFeed', () => {
  it('renders notification items', () => {
    const c = renderFeed();
    expect(c.textContent).toContain('New student assigned');
    expect(c.textContent).toContain('Goal done');
  });

  it('marks read and follows the link on click', () => {
    const c = renderFeed();
    const item = [...c.querySelectorAll('[role="button"]')].find((el) =>
      el.textContent.includes('New student assigned')
    );
    act(() => {
      item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(markReadMock).toHaveBeenCalledWith('n1');
    expect(c.textContent).toContain('students-marker');
  });
});
