/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  TWIN CONNECT — INTELLIGENT MENTOR-STUDENT MATCHING ENGINE (IMME v1.0)
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Algorithm overview — 5 weighted scoring factors:
 *
 *  Factor                  Weight   Why
 *  ─────────────────────────────────────────────────────────────────────
 *  A. Track Alignment       35%     Mentor's expertise matches student's field
 *  B. Skill Overlap         25%     Mentor has experience in student's skills
 *  C. Mentor Load/Space     20%     Prefer mentors with fewer current students
 *  D. Industry Prestige     10%     Tier-1 companies produce stronger mentors
 *  E. Success Rate           10%    Mentor's past endorsement track record
 *
 *  Total raw score → normalised to 0–100 → "Confidence Score"
 *
 *  Result per pair:
 *    { mentor, score, breakdown, matchReasons, warnings }
 *
 *  The BEST mentor (highest score) is auto-selected.
 *  If score < 40, a "low confidence" warning is shown.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Constants ────────────────────────────────────────────────────────────────
const WEIGHTS = {
  trackAlignment:    0.35,
  skillOverlap:      0.25,
  mentorLoad:        0.20,
  industryPrestige:  0.10,
  successRate:       0.10,
};

// Company tier mapping (affects prestige score)
const COMPANY_TIER = {
  // Tier 1 — 1.0
  google: 1.0, meta: 1.0, microsoft: 1.0, amazon: 1.0, apple: 1.0,
  netflix: 1.0, salesforce: 1.0, adobe: 1.0, stripe: 1.0, openai: 1.0,
  // Tier 2 — 0.8
  flipkart: 0.8, paytm: 0.8, zomato: 0.8, swiggy: 0.8, razorpay: 0.8,
  freshworks: 0.8, zoho: 0.8, infosys: 0.8, wipro: 0.8, tcs: 0.8,
  byjus: 0.8, byju: 0.8, ola: 0.8, phonepe: 0.8, cred: 0.8,
  // Tier 3 — 0.6
  startup: 0.6, agency: 0.6, freelance: 0.5,
};

// Track name aliases for fuzzy matching
const TRACK_ALIASES = {
  'tech / web development':  ['tech', 'web', 'software', 'frontend', 'backend', 'fullstack', 'engineering', 'development', 'coding', 'programming'],
  'design / ui-ux':          ['design', 'ui', 'ux', 'product design', 'figma', 'creative', 'visual'],
  'marketing / business':    ['marketing', 'growth', 'business', 'sales', 'brand', 'content', 'digital marketing'],
  'data / analytics':        ['data', 'analytics', 'machine learning', 'ml', 'ai', 'statistics', 'data science', 'python'],
};

// ── Helper: clamp to [0, 1] ───────────────────────────────────────────────────
function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

// ── Helper: normalise strings for comparison ─────────────────────────────────
function norm(str = '') {
  if (!str) return '';
  if (typeof str === 'object' && str.name) return String(str.name).toLowerCase().trim();
  if (typeof str !== 'string') return String(str).toLowerCase().trim();
  return str.toLowerCase().trim();
}

// ── Factor A: Track Alignment ─────────────────────────────────────────────────
/**
 * Checks how well the mentor's stated tracks/expertise match the student's track.
 * Uses both exact match and keyword-alias expansion.
 */
function scoreTrackAlignment(student, mentor) {
  const studentTrack = norm(student.track?.name || student.track || '');
  const mentorTracks = (mentor.tracks || [mentor.track || '']).map(norm);
  const mentorExpertise = norm(mentor.expertise || '');
  const mentorBio = norm(mentor.bio || '');

  // Exact match
  if (mentorTracks.includes(studentTrack)) return { score: 1.0, reason: 'Exact track match' };

  // Alias expansion: any student-track keyword found in the mentor's
  // tracks, expertise, or bio counts as a partial match.
  const studentAliases = TRACK_ALIASES[studentTrack] || [];
  for (const alias of studentAliases) {
    if (
      mentorTracks.some(t => t.includes(alias)) ||
      mentorExpertise.includes(alias) ||
      mentorBio.includes(alias)
    ) {
      return { score: 0.75, reason: `Partial track match via "${alias}"` };
    }
  }

  // Mentor expertise keyword search
  for (const alias of studentAliases) {
    if (mentorExpertise.includes(alias)) {
      return { score: 0.6, reason: `Mentor expertise contains "${alias}"` };
    }
  }

  return { score: 0.1, reason: 'No track alignment found' };
}

// ── Factor B: Skill Overlap ───────────────────────────────────────────────────
/**
 * Computes Jaccard-like overlap between student's needed skills and mentor's skill set.
 */
function scoreSkillOverlap(student, mentor) {
  const studentSkills = (student.skills || []).map(norm);
  const mentorSkills  = (mentor.skills || []).map(norm);

  if (studentSkills.length === 0 || mentorSkills.length === 0) {
    return { score: 0.5, reason: 'No skill data — defaulting to neutral', matched: [] };
  }

  const matched = studentSkills.filter(ss =>
    mentorSkills.some(ms => ms.includes(ss) || ss.includes(ms))
  );

  const overlap = matched.length / Math.max(studentSkills.length, 1);

  return {
    score: clamp(overlap + (matched.length > 3 ? 0.1 : 0)),
    reason: matched.length > 0
      ? `Shared skills: ${matched.slice(0, 4).join(', ')}`
      : 'No overlapping skills found',
    matched,
  };
}

// Default capacity when a mentor has no explicit maxStudents (matches DB default).
const DEFAULT_MAX_STUDENTS = 5;

// ── Factor C: Mentor Load / Availability ─────────────────────────────────────
/**
 * Mentors with fewer students get a higher availability score.
 * Respects each mentor's own maxStudents, falling back to the default.
 */
function scoreMentorLoad(mentor, maxCapacity) {
  const cap = maxCapacity ?? mentor.maxStudents ?? DEFAULT_MAX_STUDENTS;
  const current = mentor.currentStudentCount || 0;
  if (current >= cap) return { score: 0, reason: 'Mentor is at full capacity' };
  const score = 1 - (current / cap);
  return {
    score: clamp(score),
    reason: `${current}/${cap} student slots used — ${cap - current} slot(s) free`,
  };
}

// ── Factor D: Industry Prestige ───────────────────────────────────────────────
/**
 * Uses company tier to estimate mentor quality/signal strength.
 */
function scoreIndustryPrestige(mentor) {
  const company = norm(mentor.company || '');
  let tier = 0.5; // default: unknown company

  for (const [keyword, score] of Object.entries(COMPANY_TIER)) {
    if (company.includes(keyword)) { tier = score; break; }
  }

  return {
    score: tier,
    reason: tier >= 1.0
      ? `Tier-1 company (${mentor.company})`
      : tier >= 0.8
        ? `Established company (${mentor.company})`
        : `Startup/SME (${mentor.company || 'Unknown'})`,
  };
}

// ── Factor E: Mentor Success Rate ─────────────────────────────────────────────
/**
 * Based on ratio of past students who got endorsements vs total mentored.
 */
function scoreMentorSuccessRate(mentor) {
  const total    = mentor.totalStudentsMentored || 0;
  const endorsed = mentor.totalEndorsementsGiven || 0;

  if (total === 0) return { score: 0.65, reason: 'New mentor — no history (given benefit of doubt)' };

  const rate = clamp(endorsed / total);
  return {
    score: rate,
    reason: `${endorsed}/${total} past students endorsed (${Math.round(rate * 100)}% success rate)`,
  };
}

// ── MAIN: Score a single mentor-student pair ──────────────────────────────────
export function scorePair(student, mentor) {
  const A = scoreTrackAlignment(student, mentor);
  const B = scoreSkillOverlap(student, mentor);
  const C = scoreMentorLoad(mentor);
  const D = scoreIndustryPrestige(mentor);
  const E = scoreMentorSuccessRate(mentor);

  const rawScore =
    A.score * WEIGHTS.trackAlignment   +
    B.score * WEIGHTS.skillOverlap     +
    C.score * WEIGHTS.mentorLoad       +
    D.score * WEIGHTS.industryPrestige +
    E.score * WEIGHTS.successRate;

  const confidenceScore = Math.round(clamp(rawScore) * 100);

  // Collect human-readable match reasons (only strong ones)
  const matchReasons = [];
  if (A.score >= 0.7) matchReasons.push(`✅ ${A.reason}`);
  if (B.score >= 0.5 && B.matched?.length > 0) matchReasons.push(`✅ ${B.reason}`);
  if (C.score >= 0.6) matchReasons.push(`✅ ${C.reason}`);
  if (D.score >= 0.8) matchReasons.push(`✅ ${D.reason}`);
  if (E.score >= 0.7) matchReasons.push(`✅ ${E.reason}`);

  const warnings = [];
  if (A.score < 0.5) warnings.push(`⚠️ Track mismatch — ${A.reason}`);
  if (C.score === 0) warnings.push('🔴 Mentor is at full capacity');
  if (confidenceScore < 40) warnings.push('⚠️ Low confidence match — consider reviewing manually');

  return {
    mentor,
    confidenceScore,
    breakdown: {
      trackAlignment:   { ...A, weight: '35%', weightedScore: Math.round(A.score * WEIGHTS.trackAlignment * 100) },
      skillOverlap:     { ...B, weight: '25%', weightedScore: Math.round(B.score * WEIGHTS.skillOverlap * 100) },
      mentorLoad:       { ...C, weight: '20%', weightedScore: Math.round(C.score * WEIGHTS.mentorLoad * 100) },
      industryPrestige: { ...D, weight: '10%', weightedScore: Math.round(D.score * WEIGHTS.industryPrestige * 100) },
      successRate:      { ...E, weight: '10%', weightedScore: Math.round(E.score * WEIGHTS.successRate * 100) },
    },
    matchReasons,
    warnings,
  };
}

// ── MAIN: Find the BEST mentor for a student ──────────────────────────────────
/**
 * Scores ALL available mentors for a given student.
 * Returns them ranked best-to-worst with full score breakdowns.
 *
 * @param {object} student  — { track, skills, ... }
 * @param {object[]} mentors — available mentor pool
 * @returns {object[]} ranked results, best first
 */
export function findBestMentor(student, mentors = []) {
  if (!student || mentors.length === 0) return [];

  const scored = mentors
    .filter(m => (m.currentStudentCount || 0) < (m.maxStudents ?? DEFAULT_MAX_STUDENTS))
    .map(mentor => scorePair(student, mentor))
    .sort((a, b) => b.confidenceScore - a.confidenceScore);

  return scored;
}

// ── MAIN: Batch auto-match for multiple students ──────────────────────────────
/**
 * Runs the algorithm for every unmatched student at once.
 * Handles "mentor overloading" — once a mentor is assigned,
 * their load increases for the next student in the batch.
 *
 * @param {object[]} students — unmatched students
 * @param {object[]} mentors  — mentor pool
 * @returns {object[]} array of { student, bestMatch, allRanked }
 */
export function batchAutoMatch(students = [], mentors = []) {
  // Clone mentors so we can update load without mutating originals
  const mentorPool = mentors.map(m => ({ ...m, currentStudentCount: m.currentStudentCount || 0 }));

  return students.map(student => {
    const ranked = findBestMentor(student, mentorPool);
    const best   = ranked[0] || null;

    // Increment this mentor's load so next student in batch gets a fresh score
    if (best) {
      const idx = mentorPool.findIndex(m => m.id === best.mentor.id);
      if (idx !== -1) mentorPool[idx].currentStudentCount += 1;
    }

    return { student, bestMatch: best, allRanked: ranked };
  });
}

// ── UTILITY: Colour + label share one scale ────────────────────────────────────
const CONFIDENCE_BANDS = [
  { min: 85, color: '#00C49F', label: 'Excellent match' },
  { min: 70, color: '#34D399', label: 'Strong match' },
  { min: 55, color: '#FF9F1C', label: 'Good match' },
  { min: 40, color: '#FB923C', label: 'Moderate match' },
  { min: 0,  color: '#FF4D4D', label: 'Weak match — review manually' },
];

export function getConfidenceColor(score) {
  return CONFIDENCE_BANDS.find(b => score >= b.min).color;
}

export function getConfidenceLabel(score) {
  return CONFIDENCE_BANDS.find(b => score >= b.min).label;
}
