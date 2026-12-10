import { describe, it, expect } from 'vitest';
import { Code, Palette, TrendingUp, BarChart3 } from 'lucide-react';
import { computeAvgRating, computeActiveDays } from '../src/lib/dashboardStats.js';
import { iconForTrack } from '../src/pages/TrackSelection.jsx';

describe('computeAvgRating', () => {
  it('averages rated submissions to one decimal', () => {
    expect(computeAvgRating([{ business_rating: 5 }, { business_rating: 4 }, { business_rating: 3 }])).toBe('4.0');
  });

  it('ignores unrated submissions, null when none rated', () => {
    expect(computeAvgRating([{ business_rating: 5 }, { business_rating: null }])).toBe('5.0');
    expect(computeAvgRating([])).toBeNull();
    expect(computeAvgRating([{ business_rating: null }])).toBeNull();
  });
});

describe('computeActiveDays', () => {
  const now = new Date('2026-12-10T12:00:00Z').getTime();
  const day = 86400000;

  it('counts distinct active days inside the trailing week', () => {
    const subs = [
      { created_at: new Date(now - 1 * day).toISOString() },
      { created_at: new Date(now - 1 * day + 3600000).toISOString() },
      { created_at: new Date(now - 3 * day).toISOString() },
    ];
    const goals = [{ updated_at: new Date(now - 5 * day).toISOString() }];
    expect(computeActiveDays(subs, goals, now)).toBe(3);
  });

  it('ignores stale and invalid timestamps', () => {
    const subs = [{ created_at: new Date(now - 30 * day).toISOString() }];
    const goals = [{ updated_at: 'not-a-date' }, {}];
    expect(computeActiveDays(subs, goals, now)).toBe(0);
    expect(computeActiveDays([], [], now)).toBe(0);
  });
});

describe('iconForTrack', () => {
  it('maps track identity to icons, defaulting to Code', () => {
    expect(iconForTrack('Design / UI-UX')).toBe(Palette);
    expect(iconForTrack('Marketing / Business')).toBe(TrendingUp);
    expect(iconForTrack('Data / Analytics')).toBe(BarChart3);
    expect(iconForTrack('Tech / Web Development')).toBe(Code);
    expect(iconForTrack('Something New')).toBe(Code);
    expect(iconForTrack()).toBe(Code);
  });
});
