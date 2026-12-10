import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../src/contexts/AuthContext.jsx';
import TrackSelection from '../../src/pages/TrackSelection.jsx';
import StudentProfileSetup from '../../src/pages/StudentProfileSetup.jsx';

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

function render(el) {
  act(() => {
    root = createRoot(container);
    root.render(
      <MemoryRouter>
        <AuthProvider>{el}</AuthProvider>
      </MemoryRouter>
    );
  });
  return container;
}

describe('onboarding step 1 (track)', () => {
  it('renders with step marker and loading state', () => {
    const c = render(<TrackSelection />);
    expect(c.textContent).toContain('STEP 1 OF 2');
    expect(c.textContent).toContain('Select Your Specialization Track');
    expect(c.querySelector('.animate-spin')).not.toBeNull();
  });

  it('continue targets step 2', () => {
    const c = render(<TrackSelection />);
    expect(c.textContent).toContain('Save & Continue to Profile');
  });
});

describe('onboarding step 2 (profile)', () => {
  it('renders with step marker and associated labels', () => {
    const c = render(<StudentProfileSetup />);
    expect(c.textContent).toContain('STEP 2 OF 2');
    expect(c.textContent).toContain('Complete Student Profile');
    for (const id of ['setup-college', 'setup-year', 'setup-bio']) {
      expect(c.querySelector(`label[for="${id}"]`)).not.toBeNull();
      expect(c.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it('has back navigation and 1-6 year options', () => {
    const c = render(<StudentProfileSetup />);
    expect(c.textContent).toContain('Back to track selection');
    const years = [...c.querySelectorAll('#setup-year option')].map((o) => o.textContent);
    expect(years).toContain('5th Year');
    expect(years).toContain('6th Year (Integrated)');
  });
});
