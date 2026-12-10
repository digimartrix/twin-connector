/**
 * ============================================================
 * TWIN CONNECT — PLATFORM INTELLIGENCE ENGINE (PIE)
 * ============================================================
 *
 * A multi-algorithm system powering:
 *   1. Smart Mentor↔Student Matching (Compatibility Score)
 *   2. Personalised Project Recommendations (Skill-Gap Ranking)
 *   3. Adaptive Learning Path Engine (Next Best Action)
 *   4. Progress-Based Task Sequencer (Auto-Unlock & Dependencies)
 *   5. Engagement Scoring & Momentum Tracker
 *   6. Smart Notification Prioritiser
 *
 * Design Philosophy: Inspired by Netflix collaborative filtering,
 * LinkedIn Skills Graph, Coursera adaptive sequencing, and
 * Duolingo's spaced-repetition momentum engine.
 * ============================================================
 */

// ─── CONSTANTS & WEIGHTS ─────────────────────────────────────────────────────

const TRACK_AFFINITY = {
  'Tech / Web Development': ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Python', 'REST API', 'Git', 'Docker', 'GraphQL', 'AWS', 'Tailwind CSS', 'Next.js'],
  'Design / UI-UX':        ['Figma', 'Sketch', 'Adobe XD', 'Design Systems', 'Prototyping', 'User Research', 'Wireframing', 'Motion Design', 'Accessibility'],
  'Marketing / Business':  ['SEO', 'Growth Loops', 'Email Campaigns', 'Analytics', 'Copywriting', 'Product Strategy', 'Market Research', 'Funnel Optimisation'],
  'Data / Analytics':      ['Python', 'SQL', 'Pandas', 'Power BI', 'Tableau', 'Machine Learning', 'Data Pipelines', 'Dashboards', 'A/B Testing', 'R'],
};

const SKILL_RARITY = {
  // Rare skills get a higher "match boost" so rare expertise is surfaced first
  GraphQL: 1.5, Docker: 1.5, AWS: 1.4, 'Machine Learning': 1.4,
  'Design Systems': 1.3, 'A/B Testing': 1.3, 'Data Pipelines': 1.2,
  // Common skills are baseline
  React: 1.0, Python: 1.0, Figma: 1.0, SEO: 1.0,
};

// Lowercased lookup — all skill comparisons run through here because
// skill names arrive in arbitrary case ("GraphQL" vs "graphql").
const RARITY_BY_SKILL = Object.fromEntries(
  Object.entries(SKILL_RARITY).map(([k, v]) => [k.toLowerCase(), v])
);
function rarityOf(skill = '') {
  return RARITY_BY_SKILL[String(skill).toLowerCase()] || 1.0;
}


// Normalise a year-of-study value (int 1-6, "3rd Year", "Postgraduate") to years.
function seniorityYears(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const str = String(value || '');
  const num = parseInt(str, 10);
  if (Number.isFinite(num)) return num;
  if (/postgraduate|graduate/i.test(str)) return 5;
  if (/intern/i.test(str)) return 0;
  return 3;
}

// ─── UTIL HELPERS ────────────────────────────────────────────────────────────

/** Weighted Jaccard similarity between two skill arrays (0..1) */
function skillSimilarity(aSkills = [], bSkills = []) {
  if (!aSkills.length || !bSkills.length) return 0;
  const aSet = new Set(aSkills.map(s => s.toLowerCase()));
  const bSet = new Set(bSkills.map(s => s.toLowerCase()));
  let intersectionWeight = 0;
  let unionWeight = 0;
  const all = new Set([...aSet, ...bSet]);
  for (const s of all) {
    const rarity = rarityOf(s);
    const inA = aSet.has(s);
    const inB = bSet.has(s);
    if (inA && inB) intersectionWeight += rarity;
    unionWeight += rarity;
  }
  return unionWeight === 0 ? 0 : intersectionWeight / unionWeight;
}

/** Clamp a number between min and max */
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

/** Sort array of objects by a key descending */
function sortByDesc(arr, keyFn) { return [...arr].sort((a, b) => keyFn(b) - keyFn(a)); }


// ─── 1. MENTOR ↔ STUDENT MATCHING ALGORITHM ────────────────────────────────

/**
 * Computes a Match Score (0–100) between a student and a pool of mentors.
 *
 * Scoring Dimensions:
 *   A. Track Alignment           → 40% weight
 *   B. Skill Overlap (Jaccard)   → 25% weight
 *   C. Seniority Gap (optimal=4) → 15% weight (mentor > student by 4+ yrs ideal)
 *   D. Domain Rarity Bonus       → 10% weight
 *   E. Availability Factor       → 10% weight
 *
 * @param {object} student  — { track, skills, year_of_study }
 * @param {object[]} mentors — array of mentor objects. Accepts both the
 *   legacy pool shape ({ expertise_domains, years_experience, availability_hours })
 *   and the real DB-backed shape ({ skills, track, company, designation }):
 *   missing expertise degrades to neutral scores with explanatory reasons.
 * @returns {object[]} mentors sorted by matchScore descending
 */
export function rankMentorsForStudent(student, mentors = []) {
  if (!student) return [];

  const studentTrackSkills = TRACK_AFFINITY[student.track?.name] || student.skills || [];

  return sortByDesc(mentors.map(mentor => {
    // A. Track Alignment Score (0–1)
    const mentorSkills  = mentor.expertise_domains || mentor.skills || [];
    const trackOverlap  = mentorSkills.length ? skillSimilarity(studentTrackSkills, mentorSkills) : 0.5;

    // B. Skill Overlap (explicit student skills vs mentor expertise)
    const studentSkills = student.skills || [];
    const directOverlap = mentorSkills.length && studentSkills.length
      ? skillSimilarity(studentSkills, mentorSkills)
      : 0.5;

    // C. Seniority Gap — optimal is 4–10 years gap
    const studentYears = seniorityYears(student.year_of_study ?? 3);
    const mentorYears  = mentor.years_experience || 5;
    const gap          = mentorYears - studentYears;
    const seniorityFit = gap >= 4 ? 1.0 : gap >= 2 ? 0.75 : gap >= 0 ? 0.5 : 0.1;

    // D. Domain Rarity Bonus
    const rarityBonus = mentorSkills.length
      ? mentorSkills.reduce((acc, s) => acc + rarityOf(s) - 1.0, 0) / mentorSkills.length
      : 0;

    // E. Availability (higher hours = better fit for active students)
    const hoursMatch = /week/.test(mentor.availability_hours || '')
      ? parseFloat(mentor.availability_hours) / 5.0
      : 0.5;

    // Weighted composite
    const raw =
      trackOverlap  * 40 +
      directOverlap * 25 +
      seniorityFit  * 15 +
      rarityBonus   * 10 +
      clamp(hoursMatch, 0, 1) * 10;

    const matchScore = clamp(Math.round(raw), 0, 100);
    const reasons    = buildMatchReasons(student, mentor, { trackOverlap, directOverlap, seniorityFit });

    return { ...mentor, matchScore, reasons };
  }), m => m.matchScore);
}

function buildMatchReasons(student, mentor, scores) {
  const reasons = [];
  if (scores.trackOverlap > 0.4)   reasons.push(`Strong track alignment on ${student.track?.name}`);
  if (scores.directOverlap > 0.3)  reasons.push('Mentor covers your current skill stack');
  if (scores.seniorityFit >= 0.75) reasons.push(`${mentor.years_experience}+ years of industry experience — optimal guidance gap`);
  if (reasons.length === 0)        reasons.push('Complementary expertise in your growth domain');
  return reasons;
}


// ─── 2. PERSONALISED PROJECT RECOMMENDATION ENGINE ──────────────────────────

/**
 * Ranks a pool of commercial project briefs for a student.
 *
 * Scoring Dimensions:
 *   A. Skill Match Rate          → 35%
 *   B. Track Alignment           → 30%
 *   C. Difficulty Fit            → 20% (prefer a slight stretch)
 *   D. Deadline Urgency Boost    → 10%
 *   E. Business Verification     → 5%
 *
 * @param {object} student   — { track, skills, year_of_study }
 * @param {object[]} projects — array of { skills_required, track, deadline, status }
 * @returns {object[]} projects sorted by relevanceScore descending
 */
export function rankProjectsForStudent(student, projects = []) {
  if (!student) return projects;

  const studentSkills     = student.skills || [];
  const studentTrackName  = student.track?.name || '';
  const yearLevel         = student.year_of_study || 3;

  return sortByDesc(projects.map(project => {
    const required = project.skills_required || [];

    // A. Skill Match Rate — % of required skills student already has
    const matchedSkills  = required.filter(s => studentSkills.some(ss => ss.toLowerCase() === s.toLowerCase()));
    const skillMatchRate = required.length ? matchedSkills.length / required.length : 0.5;

    // B. Track Alignment
    const trackMatch = project.track?.name === studentTrackName ? 1.0
      : project.track?.name?.includes(studentTrackName.split('/')[0]) ? 0.6 : 0.2;

    // C. Difficulty Fit — stretch factor
    //    Students should match ~60–80% of required skills (not 100% = too easy, not 0% = too hard)
    const stretch = skillMatchRate >= 0.5 && skillMatchRate <= 0.85 ? 1.0
      : skillMatchRate > 0.85 ? 0.7 : 0.4;

    // D. Deadline Urgency — closer deadlines get a small relevance boost
    const daysLeft = project.deadline
      ? Math.max(0, (new Date(project.deadline) - Date.now()) / 86400000)
      : 60;
    const urgency  = clamp(1 - (daysLeft / 90), 0, 1);

    // E. Verified business bonus
    const verifiedBonus = project.business_profile?.verified ? 1.0 : 0.7;

    const raw =
      skillMatchRate * 35 +
      trackMatch     * 30 +
      stretch        * 20 +
      urgency        * 10 +
      verifiedBonus  *  5;

    const relevanceScore = clamp(Math.round(raw), 0, 100);
    const gap = required.filter(s => !studentSkills.some(ss => ss.toLowerCase() === s.toLowerCase()));

    return { ...project, relevanceScore, matchedSkills, skillGap: gap };
  }), p => p.relevanceScore);
}


// ─── 3. ADAPTIVE LEARNING PATH ENGINE ───────────────────────────────────────

/**
 * Generates a sequenced learning path (next 5 actions) for a student.
 * Inspired by Coursera's adaptive sequencing + Duolingo's streak model.
 *
 * Path logic:
 *   - If no mentor assigned     → "Complete mentor matching"
 *   - If has mentor, no project → "Apply to recommended project"
 *   - If in project, no goals   → "Set monthly objectives with mentor"
 *   - Per goal completion       → unlock next milestone
 *   - On project submit         → "Await business sign-off → mentor sign-off → portfolio publish"
 *
 * @param {object} state — { mentor, activeProject, goals, portfolioCount, weekStreak }
 * @returns {object[]} steps[] — { id, phase, title, description, status, unlocked, ctaLabel, ctaRoute }
 */
export function generateLearningPath(state = {}) {
  const { mentor, activeProject, goals = [], portfolioCount = 0, weekStreak = 0 } = state;

  const completedGoals = goals.filter(g => g.status === 'done').length;
  const totalGoals     = goals.length;
  const progress       = totalGoals ? completedGoals / totalGoals : 0;

  const path = [
    {
      id:          'phase-1',
      phase:       'Step 1 — Choose a field',
      title:       'Pick what you want to specialise in',
      description: 'You chose your track: Tech, Design, Marketing, or Data. This shapes the projects and mentor you get.',
      status:      'done',
      unlocked:    true,
      ctaLabel:    'View My Track',
      ctaRoute:    '/dashboard',
    },
    {
      id:          'phase-2',
      phase:       'Step 2 — Meet your mentor',
      title:       'Connect with your industry mentor',
      description: mentor
        ? `You are matched with ${mentor.full_name} (${mentor.designation || 'Industry Professional'} at ${mentor.company || 'a top company'}). Say hi to them on WhatsApp and introduce yourself.`
        : 'Fill in your profile completely so we can find the best industry mentor for you.',
      status:      mentor ? 'done' : 'active',
      unlocked:    true,
      ctaLabel:    mentor ? 'Message My Mentor' : 'Complete My Profile',
      ctaRoute:    mentor ? '/messages' : '/profile',
    },
    {
      id:          'phase-3',
      phase:       'Step 3 — Do real work',
      title:       'Work on a real company project',
      description: activeProject
        ? `You are currently working on: "${activeProject.title}". Finish your work and submit it before the deadline.`
        : 'Browse projects posted by real companies. Apply to the one that fits your skills and interests.',
      status:      activeProject ? (progress >= 0.5 ? 'in_progress' : 'active') : (mentor ? 'active' : 'locked'),
      unlocked:    !!mentor,
      ctaLabel:    activeProject ? 'View My Project' : 'Browse Projects',
      ctaRoute:    activeProject ? `/projects/${activeProject.id}` : '/projects',
    },
    {
      id:          'phase-4',
      phase:       'Step 4 — Get it verified',
      title:       'Get your work signed by the company & mentor',
      description: completedGoals >= 2
        ? 'Submit your finished work. The company will review it first, then your mentor will add their endorsement. Both need to approve it.'
        : `Complete ${Math.max(0, 2 - completedGoals)} more task(s) this month before you can submit for approval.`,
      status:      completedGoals >= 2 ? 'active' : 'locked',
      unlocked:    completedGoals >= 2,
      ctaLabel:    'Submit My Work',
      ctaRoute:    activeProject?.id ? `/projects/${activeProject.id}` : '/projects',
    },
    {
      id:          'phase-5',
      phase:       'Step 5 — Add to portfolio',
      title:       'Your verified work goes on your public profile',
      description: portfolioCount > 0
        ? `You have ${portfolioCount} verified project(s) on your public portfolio. Employers and companies can see these as proof of your real skills!`
        : 'Once both the company and your mentor approve, this project is added as a permanent, verified credential on your profile.',
      status:      portfolioCount > 0 ? 'done' : 'locked',
      unlocked:    portfolioCount > 0,
      ctaLabel:    'See My Portfolio',
      ctaRoute:    '/portfolio',
    },
  ];

  return path;
}


// ─── 4. PROGRESS-BASED TASK SEQUENCER ───────────────────────────────────────

/**
 * Auto-manages goal dependencies and unlocks.
 * Ensures tasks are completed in the right order (like a real project workflow).
 *
 * Rules:
 *   - Goal N+1 is only actionable once Goal N is 'done'
 *   - Final goal always requires mentor approval before mark-done
 *   - Bonus "stretch goal" unlocked when all regular goals complete
 *
 * @param {object[]} goals — sorted array of { id, status, requires_mentor_approval }
 * @returns {object[]} goals with { isUnlocked, canComplete } fields injected
 */
export function sequenceTasks(goals = []) {
  let lastCompleted = true; // first goal always unlocked
  return goals.map((goal, idx) => {
    const isUnlocked   = idx === 0 ? true : lastCompleted;
    const isFinal      = idx === goals.length - 1;
    const canComplete  = isUnlocked && goal.status !== 'done';
    const requiresApproval = goal.requires_mentor_approval || isFinal;

    if (goal.status === 'done') lastCompleted = true;
    else lastCompleted = false;

    return { ...goal, isUnlocked, canComplete, requiresApproval, isFinal };
  });
}


// ─── 5. ENGAGEMENT SCORING ENGINE ────────────────────────────────────────────

/**
 * Calculates a student's Engagement Momentum Score (0–100).
 * Similar to Duolingo XP + LinkedIn Profile Strength Meter.
 *
 * Signals:
 *   - hasMentor           → +20
 *   - hasActiveProject    → +20
 *   - goalCompletionRate  → up to +30
 *   - portfolioCount      → up to +20
 *   - weeklyStreak        → up to +10
 *
 * @param {object} state
 * @returns {{ score: number, level: string, nextMilestone: string, signals: object[] }}
 */
export function computeEngagementScore(state = {}) {
  const { mentor, activeProject, goals = [], portfolioCount = 0, weekStreak = 0 } = state;

  const completedGoals = goals.filter(g => g.status === 'done').length;
  const goalRate       = goals.length ? completedGoals / goals.length : 0;

  const signals = [
    { label: 'Mentor Assigned',     points: mentor        ? 20 : 0, max: 20, done: !!mentor },
    { label: 'Active Commercial Brief', points: activeProject ? 20 : 0, max: 20, done: !!activeProject },
    { label: 'Goal Completion Rate', points: Math.round(goalRate * 30), max: 30, done: goalRate >= 1 },
    { label: 'Portfolio Projects',   points: Math.min(portfolioCount * 7, 20), max: 20, done: portfolioCount >= 3 },
    { label: 'Weekly Activity Streak', points: Math.min(weekStreak * 2, 10), max: 10, done: weekStreak >= 5 },
  ];

  const score = signals.reduce((sum, s) => sum + s.points, 0);

  const level =
    score >= 85 ? 'Expert' :
    score >= 65 ? 'Advanced' :
    score >= 45 ? 'Progressing' :
    score >= 25 ? 'Getting Started' : 'New';

  const nextMilestone =
    !mentor        ? 'Get your mentor assigned by completing your profile.' :
    !activeProject ? 'Apply to a commercial project brief to level up.' :
    goalRate < 1   ? `Complete ${goals.length - completedGoals} more goal(s) to reach 100% this month.` :
    portfolioCount < 3 ? `Add ${3 - portfolioCount} more verified project(s) to your portfolio.` :
    'Outstanding! Start your next commercial project track.';

  return { score, level, nextMilestone, signals };
}


// ─── 6. SMART NOTIFICATION PRIORITISER ──────────────────────────────────────

/**
 * Generates a prioritised, deduplicated notification feed.
 * Sorts by urgency * importance, suppresses duplicates.
 *
 * @param {object} state — platform state for the user
 * @returns {object[]} — sorted notifications with { title, body, urgency, route, time }
 */
export function generateSmartNotifications(state = {}) {
  const { mentor, activeProject, goals = [], portfolioCount = 0 } = state;
  const now  = new Date();
  const feed = [];

  // Deadline warnings
  if (activeProject?.deadline) {
    const daysLeft = Math.ceil((new Date(activeProject.deadline) - now) / 86400000);
    if (daysLeft <= 7 && daysLeft > 0) {
      feed.push({
        id:      'deadline-warn',
        title:   '⚡ Project Deadline Approaching',
        body:    `"${activeProject.title}" is due in ${daysLeft} day(s). Submit your deliverable now.`,
        urgency: 10,
        route:   `/projects/${activeProject.id}`,
        time:    'now',
      });
    }
  }

  // Pending goal action
  const pendingGoals = goals.filter(g => g.status === 'open');
  if (pendingGoals.length > 0) {
    feed.push({
      id:      'goal-pending',
      title:   '🎯 Objective Reminder',
      body:    `${pendingGoals.length} objective(s) pending this month. Stay on track with your mentor.`,
      urgency: 8,
      route:   '/dashboard',
      time:    '1 hour ago',
    });
  }

  // Mentor not yet connected
  if (!mentor) {
    feed.push({
      id:      'mentor-missing',
      title:   '🔗 Mentor Not Yet Assigned',
      body:    'Complete your profile to activate the auto-mentor matching algorithm.',
      urgency: 9,
      route:   '/profile',
      time:    'today',
    });
  }

  // Portfolio incomplete
  if (portfolioCount < 1) {
    feed.push({
      id:      'portfolio-empty',
      title:   '📁 No Verified Portfolio Yet',
      body:    'Complete your first commercial project to unlock your dual-verified portfolio.',
      urgency: 6,
      route:   '/projects',
      time:    '2 days ago',
    });
  }

  // Engagement encouragement
  feed.push({
    id:      'encourage',
    title:   '🚀 Keep Your Momentum Going!',
    body:    'Weekly active students receive 3× more mentor interactions. Log in daily to build your streak.',
    urgency: 3,
    route:   '/dashboard',
    time:    '3 days ago',
  });

  // Sort by urgency descending and deduplicate by id
  const seen = new Set();
  return sortByDesc(feed, n => n.urgency).filter(n => {
    if (seen.has(n.id)) return false;
    seen.add(n.id);
    return true;
  });
}


// ─── 7. UNIFIED PLATFORM STATE ORCHESTRATOR ──────────────────────────────────

/**
 * Master orchestrator: consumes raw student/platform state and returns
 * every algorithm's output in one unified snapshot.
 *
 * This is the single function ALL dashboards should call to stay in sync.
 *
 * @param {object} studentProfile  — full student profile
 * @param {object[]} allMentors    — available mentor pool
 * @param {object[]} allProjects   — available project briefs
 * @param {object} platformState   — { goals, portfolioCount, weekStreak }
 * @returns {object} — complete AI snapshot for the dashboard
 */
export function runPlatformIntelligence(studentProfile, allMentors = [], allProjects = [], platformState = {}) {
  if (!studentProfile) return null;

  const { goals = [], portfolioCount = 0, weekStreak = 0 } = platformState;

  // Ranked mentor matches
  const mentorMatches = rankMentorsForStudent(studentProfile, allMentors);
  const assignedMentor = mentorMatches[0] || null;

  // Ranked project recommendations
  const rankedProjects = rankProjectsForStudent(studentProfile, allProjects);
  const topProject     = rankedProjects[0] || null;

  // Sequenced goals with unlock logic
  const sequencedGoals = sequenceTasks(goals);

  // Adaptive learning path
  const learningPath = generateLearningPath({
    mentor:         assignedMentor,
    activeProject:  topProject,
    goals:          sequencedGoals,
    portfolioCount,
    weekStreak,
  });

  // Engagement momentum score
  const engagement = computeEngagementScore({
    mentor:         assignedMentor,
    activeProject:  topProject,
    goals:          sequencedGoals,
    portfolioCount,
    weekStreak,
  });

  // Smart notification feed
  const notifications = generateSmartNotifications({
    mentor:         assignedMentor,
    activeProject:  topProject,
    goals:          sequencedGoals,
    portfolioCount,
  });

  return {
    mentorMatches,
    assignedMentor,
    rankedProjects,
    topProject,
    sequencedGoals,
    learningPath,
    engagement,
    notifications,
    summary: {
      matchScore:      assignedMentor?.matchScore || 0,
      topProjectScore: topProject?.relevanceScore || 0,
      engagementScore: engagement.score,
      level:           engagement.level,
      nextAction:      learningPath.find(s => s.status === 'active')?.title || 'All steps complete!',
    },
  };
}
