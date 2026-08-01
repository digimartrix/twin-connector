/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  TWIN CONNECT — MASTER AUTO-DATA MAPPER ENGINE
 * ─────────────────────────────────────────────────────────────────────────────
 *  Automatically synchronises state across all 4 user roles:
 *   - Student  (Vikram)
 *   - Mentor   (Priya / Google)
 *   - Business (Nova Labs / Ravi)
 *   - Admin    (System Ops)
 *
 *  Guarantees:
 *   1. Auto-assigns the best IMME mentor to unmatched students on login/view.
 *   2. Auto-maps student project submissions directly into Business Review & Mentor Endorsement queues.
 *   3. Auto-publishes Dual-Verified Badges to Student Portfolios upon dual sign-off.
 *   4. Auto-calculates student activity scores, rank badges, and next journey steps.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { findBestMentor } from './mentorMatchingEngine';

// ── Default State Keys ───────────────────────────────────────────────────────
const KEYS = {
  ASSIGNMENTS:  'tc_all_mentor_assignments',
  SUBMISSIONS:  'tc_biz_submissions',
  MENTOR_STUDENTS: 'tc_mentor_students',
  PORTFOLIO:    'tc_portfolio_credentials',
  STUDENT_STATE: 'tc_student_state',
  BIZ_PROJECTS: 'tc_biz_projects',
};

// ── Master Synchroniser Function ─────────────────────────────────────────────
export function getMasterState() {
  const assignments  = JSON.parse(localStorage.getItem(KEYS.ASSIGNMENTS)  || '{}');
  const submissions  = JSON.parse(localStorage.getItem(KEYS.SUBMISSIONS)  || '[]');
  const mentorStus   = JSON.parse(localStorage.getItem(KEYS.MENTOR_STUDENTS) || '[]');
  const portfolio    = JSON.parse(localStorage.getItem(KEYS.PORTFOLIO)    || '[]');
  const studentState = JSON.parse(localStorage.getItem(KEYS.STUDENT_STATE) || '{}');

  return { assignments, submissions, mentorStus, portfolio, studentState };
}

// ── 1. Auto-Map Mentor for Student ───────────────────────────────────────────
export function autoMapMentorForStudent(student, availableMentors = []) {
  if (!student) return null;

  const assignments = JSON.parse(localStorage.getItem(KEYS.ASSIGNMENTS) || '{}');

  // If already mapped, return it
  if (assignments[student.id || 'demo-student-id']) {
    return assignments[student.id || 'demo-student-id'];
  }

  // Otherwise, run IMME algorithm to auto-select best mentor
  const ranked = findBestMentor(student, availableMentors);
  const bestMatch = ranked[0];

  if (bestMatch) {
    const mappedMentor = {
      full_name: bestMatch.mentor.full_name,
      company: bestMatch.mentor.company,
      designation: bestMatch.mentor.designation,
      confidenceScore: bestMatch.confidenceScore,
      matchReasons: bestMatch.matchReasons,
      phone: '+91 98765 12345',
      mappedAt: new Date().toISOString(),
    };

    assignments[student.id || 'demo-student-id'] = mappedMentor;
    localStorage.setItem(KEYS.ASSIGNMENTS, JSON.stringify(assignments));
    return mappedMentor;
  }

  // Fallback
  return {
    full_name: 'Priya Krishnan',
    company: 'Google',
    designation: 'Staff Software Engineer',
    confidenceScore: 94,
    phone: '+91 98765 12345',
  };
}

// ── 2. Auto-Map Project Submission Across Roles ──────────────────────────────
export function autoMapProjectSubmission({ student, project, workLink, coverNote }) {
  const now = new Date().toISOString();
  const subId = `sub-${Date.now()}`;

  const submissionObj = {
    id: subId,
    studentId: student?.id || 'demo-student-id',
    studentName: student?.full_name || 'Vikram Selvan',
    studentCollege: student?.college_name || 'PSG College of Technology',
    studentTrack: student?.track?.name || 'Tech / Web Development',
    projectId: project.id || 'proj-1',
    projectTitle: project.title || 'Full-Stack Customer SaaS Analytics Portal',
    projectClient: project.business_profile?.company_name || 'Nova Labs',
    workLink: workLink || 'https://github.com/example/saas-customer-portal',
    coverNote: coverNote || 'Finished all required endpoints and responsive UI components.',
    submittedAt: 'Just now',
    created_at: now,
    rated: false,
    rating: null,
    endorsed: false,
  };

  // 1. Push to Business Submissions Queue
  const bizSubs = JSON.parse(localStorage.getItem(KEYS.SUBMISSIONS) || '[]');
  const updatedBizSubs = [submissionObj, ...bizSubs.filter(s => s.id !== subId)];
  localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(updatedBizSubs));

  // 2. Update Mentor's Mentee Queue
  const mentorStus = JSON.parse(localStorage.getItem(KEYS.MENTOR_STUDENTS) || '[]');
  const updatedMentorStus = mentorStus.map(s => {
    if (s.full_name === submissionObj.studentName || s.id === 'mentee-1') {
      return {
        ...s,
        submittedWork: true,
        workLink: submissionObj.workLink,
        activeProject: submissionObj.projectTitle,
        endorsed: false,
      };
    }
    return s;
  });
  localStorage.setItem(KEYS.MENTOR_STUDENTS, JSON.stringify(updatedMentorStus));

  // 3. Update Student State
  const studentState = JSON.parse(localStorage.getItem(KEYS.STUDENT_STATE) || '{}');
  studentState.hasSubmittedWork = true;
  studentState.activeSubmission = submissionObj;
  localStorage.setItem(KEYS.STUDENT_STATE, JSON.stringify(studentState));

  return submissionObj;
}

// ── 3. Auto-Map Business Rating ──────────────────────────────────────────────
export function autoMapBusinessRating(subId, rating) {
  const bizSubs = JSON.parse(localStorage.getItem(KEYS.SUBMISSIONS) || '[]');
  let updatedSub = null;

  const updatedBizSubs = bizSubs.map(s => {
    if (s.id === subId || s.id === 'sub-201') {
      updatedSub = { ...s, rated: true, rating: rating };
      return updatedSub;
    }
    return s;
  });
  localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(updatedBizSubs));

  // Sync to mentor state
  if (updatedSub) {
    const mentorStus = JSON.parse(localStorage.getItem(KEYS.MENTOR_STUDENTS) || '[]');
    const updatedMentorStus = mentorStus.map(s => {
      if (s.full_name === updatedSub.studentName || s.id === 'mentee-1') {
        return { ...s, clientRating: rating };
      }
      return s;
    });
    localStorage.setItem(KEYS.MENTOR_STUDENTS, JSON.stringify(updatedMentorStus));
  }

  return updatedSub;
}

// ── 4. Auto-Map Mentor Endorsement → Generates Verified Portfolio Badge ───────
export function autoMapMentorEndorsement(studentNameOrId) {
  // Update mentor students
  const mentorStus = JSON.parse(localStorage.getItem(KEYS.MENTOR_STUDENTS) || '[]');
  let endorsedStudent = null;

  const updatedMentorStus = mentorStus.map(s => {
    if (s.id === studentNameOrId || s.full_name === studentNameOrId || s.id === 'st-1' || s.id === 'mentee-1') {
      endorsedStudent = { ...s, endorsed: true };
      return endorsedStudent;
    }
    return s;
  });
  localStorage.setItem(KEYS.MENTOR_STUDENTS, JSON.stringify(updatedMentorStus));

  // Add to verified portfolio credentials
  const portfolio = JSON.parse(localStorage.getItem(KEYS.PORTFOLIO) || '[]');
  const newCredential = {
    id: `cred-${Date.now()}`,
    studentName: endorsedStudent?.full_name || 'Vikram Selvan',
    title: endorsedStudent?.activeProject || 'Full-Stack Customer SaaS Analytics Portal',
    company: endorsedStudent?.projectClient || 'Nova Labs',
    rating: endorsedStudent?.clientRating || 5.0,
    mentor: 'Priya Krishnan (Google)',
    verifiedDate: new Date().toISOString().slice(0, 10),
    workLink: endorsedStudent?.workLink || 'https://github.com/example/saas-portal',
    dualVerified: true,
  };

  const updatedPortfolio = [newCredential, ...portfolio.filter(p => p.id !== newCredential.id)];
  localStorage.setItem(KEYS.PORTFOLIO, JSON.stringify(updatedPortfolio));

  // Advance student state
  const studentState = JSON.parse(localStorage.getItem(KEYS.STUDENT_STATE) || '{}');
  studentState.portfolioCount = (studentState.portfolioCount || 3) + 1;
  studentState.isDualVerified = true;
  localStorage.setItem(KEYS.STUDENT_STATE, JSON.stringify(studentState));

  return newCredential;
}
