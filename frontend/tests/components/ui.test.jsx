import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import Modal from '../../src/components/Modal.jsx';
import RatingInput from '../../src/components/RatingInput.jsx';
import ProgressBar from '../../src/components/ProgressBar.jsx';
import GoalChecklistItem from '../../src/components/GoalChecklistItem.jsx';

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
    root.render(el);
  });
  return container;
}

const noop = () => {};

describe('Modal', () => {
  it('renders without isOpen (all callers omit it)', () => {
    const c = render(<Modal title="Apply to this Brief" onClose={noop}><p>modal-body</p></Modal>);
    expect(c.textContent).toContain('modal-body');
    expect(c.textContent).toContain('Apply to this Brief');
  });

  it('exposes dialog semantics and a labeled close button', () => {
    const c = render(<Modal title="T" onClose={noop}><p>x</p></Modal>);
    const dialog = c.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.hasAttribute('aria-labelledby')).toBe(true);
    expect(c.querySelector('button[aria-label="Close dialog"]')).not.toBeNull();
  });

  it('explicit isOpen=false still hides', () => {
    const c = render(<Modal isOpen={false} title="X" onClose={noop}><p>hidden</p></Modal>);
    expect(c.textContent).not.toContain('hidden');
  });
});

describe('RatingInput', () => {
  it('interactive mode is a labeled radiogroup', () => {
    const c = render(<RatingInput value={3} onChange={noop} />);
    expect(c.querySelector('[role="radiogroup"]')).not.toBeNull();
    expect(c.querySelector('[aria-label="Rate 3 stars"]')).not.toBeNull();
    expect(c.querySelector('[aria-checked="true"]')).not.toBeNull();
  });

  it('readonly mode exposes its value with no buttons', () => {
    const c = render(<RatingInput value={4} readonly />);
    const img = c.querySelector('[role="img"]');
    expect(img).not.toBeNull();
    expect(img.getAttribute('aria-label')).toBe('Rated 4 out of 5 stars');
    expect(c.querySelector('button')).toBeNull();
  });
});

describe('ProgressBar', () => {
  it('announces the percent scale', () => {
    const c = render(<ProgressBar value={2} max={4} label="Goals" />);
    const bar = c.querySelector('[role="progressbar"]');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuenow')).toBe('50');
  });
});

describe('GoalChecklistItem', () => {
  it('renders goal_text', () => {
    const c = render(
      <GoalChecklistItem goal={{ id: 'g1', goal_text: 'Finish wireframe', status: 'open' }} canToggle={true} onToggle={noop} />
    );
    expect(c.textContent).toContain('Finish wireframe');
  });
});
