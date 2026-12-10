// Matching engine units: hand-computed scoring behavior on the real modules.
import { describe, it, expect } from 'vitest';
import {
  scorePair, findBestMentor, batchAutoMatch,
  getConfidenceColor, getConfidenceLabel,
} from '../src/lib/mentorMatchingEngine.js';
import {
  rankMentorsForStudent, rankProjectsForStudent, generateLearningPath,
  sequenceTasks, computeEngagementScore,
} from '../src/lib/platformIntelligence.js';

describe('mentorMatchingEngine', () => {
  it('scores an exact-match pair ~97 as Excellent', () => {
    const r = scorePair(
      { track: 'Tech / Web Development', skills: ['React'] },
      { tracks: ['Tech / Web Development'], skills: ['React', 'Node.js'], company: 'Google', currentStudentCount: 0 }
    );
    expect(r.confidenceScore >= 95 && r.confidenceScore <= 98).toBe(true);
    expect(r.breakdown.trackAlignment.score).toBe(1.0);
    expect(getConfidenceLabel(r.confidenceScore)).toBe('Excellent match');
  });

  it('finds partial track matches via aliases', () => {
    const r = scorePair(
      { track: 'Design / UI-UX', skills: [] },
      { tracks: ['Tech / Web Development'], skills: [], bio: 'Product designer with 5 years', company: 'Unknown' }
    );
    expect(r.breakdown.trackAlignment.score).toBe(0.75);
  });

  it('degrades missing skills to neutral', () => {
    const r = scorePair({ track: 'Tech / Web Development', skills: [] }, { tracks: [], skills: [] });
    expect(r.breakdown.skillOverlap.score).toBe(0.5);
  });

  it('filters full mentors, honoring custom maxStudents', () => {
    const ranked = findBestMentor({ track: 'Tech / Web Development' }, [
      { id: 'm1', tracks: ['Tech / Web Development'], currentStudentCount: 5 },
      { id: 'm2', tracks: ['Tech / Web Development'], currentStudentCount: 1, maxStudents: 1 },
      { id: 'm3', tracks: ['Tech / Web Development'], currentStudentCount: 0, maxStudents: 1 },
    ]);
    expect(ranked.length).toBe(1);
    expect(ranked[0].mentor.id).toBe('m3');
    expect(ranked[0].breakdown.mentorLoad.score).toBe(1.0);
  });

  it('batch matching increments load across students', () => {
    const batch = batchAutoMatch(
      [{ id: 's1', track: 'Tech / Web Development' }, { id: 's2', track: 'Tech / Web Development' }],
      [{ id: 'm1', tracks: ['Tech / Web Development'], currentStudentCount: 0, maxStudents: 1 }]
    );
    expect(batch[0].bestMatch?.mentor.id).toBe('m1');
    expect(batch[1].bestMatch).toBe(null);
  });

  it('color and label share one scale', () => {
    const bands = [
      [90, '#00C49F', 'Excellent match'], [75, '#34D399', 'Strong match'],
      [60, '#FF9F1C', 'Good match'], [45, '#FB923C', 'Moderate match'],
      [20, '#FF4D4D', 'Weak match — review manually'],
    ];
    for (const [s, c, l] of bands) {
      expect(getConfidenceColor(s)).toBe(c);
      expect(getConfidenceLabel(s)).toBe(l);
    }
  });

  it('matches company spellings to tiers', () => {
    const r = scorePair({ track: 'Tech' }, { tracks: [], company: 'Byjus Learning App' });
    expect(r.breakdown.industryPrestige.score).toBe(0.8);
  });
});

describe('platformIntelligence', () => {
  it('weights rare skills above common ones', () => {
    const stu = { track: { name: 'Tech / Web Development' }, skills: ['GraphQL', 'React'], year_of_study: 3 };
    const ranked = rankMentorsForStudent(stu, [
      { id: 'g', expertise_domains: ['GraphQL'], years_experience: 8 },
      { id: 'r', expertise_domains: ['React'], years_experience: 8 },
    ]);
    expect(ranked[0].id).toBe('g');
    expect(ranked[0].matchScore > ranked[1].matchScore).toBe(true);
  });

  it('treats int and ordinal years equally', () => {
    const m = [{ expertise_domains: ['React'], years_experience: 8 }];
    const base = { track: { name: 'Tech / Web Development' }, skills: ['React'] };
    const a = rankMentorsForStudent({ ...base, year_of_study: 3 }, m)[0].matchScore;
    const b = rankMentorsForStudent({ ...base, year_of_study: '3rd Year' }, m)[0].matchScore;
    expect(a).toBe(b);
  });

  it('degrades DB-shaped mentors neutrally without crashing', () => {
    const stu = { track: { name: 'Tech / Web Development' }, skills: ['GraphQL', 'React'], year_of_study: 3 };
    const r = rankMentorsForStudent(stu, [{ id: 'db', skills: [], company: 'Acme', years_experience: 6 }]);
    expect(r.length).toBe(1);
    expect(r[0].matchScore >= 0 && r[0].matchScore <= 100).toBe(true);
  });

  it('ranks on-track projects first with gap output', () => {
    const ranked = rankProjectsForStudent(
      { track: { name: 'Tech / Web Development' }, skills: ['React'], year_of_study: 3 },
      [
        { id: 'ontrack', skills_required: ['React', 'Docker'], track: { name: 'Tech / Web Development' } },
        { id: 'offtrack', skills_required: ['React'], track: { name: 'Design / UI-UX' } },
      ]
    );
    expect(ranked[0].id).toBe('ontrack');
    expect(ranked[0].skillGap).toEqual(['Docker']);
    expect(ranked[0].matchedSkills).toEqual(['React']);
  });

  it('emits no fake ids or routes', () => {
    const json = JSON.stringify(generateLearningPath({}));
    expect(!json.includes('proj-1') && !json.includes('demo-student-id') && !json.includes('#whatsapp')).toBe(true);
  });

  it('sequences task unlocks in order', () => {
    const seq = sequenceTasks([
      { id: 'g1', status: 'done' }, { id: 'g2', status: 'open' }, { id: 'g3', status: 'open' },
    ]);
    expect(seq[0].isUnlocked && seq[1].isUnlocked && !seq[2].isUnlocked && seq[2].isFinal).toBe(true);
  });

  it('scores engagement 0=New through 100=Expert', () => {
    const e0 = computeEngagementScore({});
    const e100 = computeEngagementScore({
      mentor: { id: 'm' }, activeProject: { id: 'p' },
      goals: [{ status: 'done' }, { status: 'done' }], portfolioCount: 3, weekStreak: 5,
    });
    expect(e0.score).toBe(0);
    expect(e0.level).toBe('New');
    expect(e100.score).toBe(100);
    expect(e100.level).toBe('Expert');
  });
});
