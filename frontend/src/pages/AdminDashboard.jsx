// AdminDashboard — Platform control center with Intelligent Mentor-Student Matching Engine
import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2, ShieldCheck, AlertTriangle, Users, Building2,
  UserCheck, XCircle, Zap, ChevronDown, ChevronUp, Info,
  TrendingUp, RefreshCw, Star, Award, AlertCircle, Cpu
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import Card from '../components/Card';
import OfflineBanner from '../components/OfflineBanner';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import {
  batchAutoMatch,
  getConfidenceColor,
  getConfidenceLabel,
} from '../lib/mentorMatchingEngine';

// ─────────────────────────────────────────────────────────────────────────────
//  DEMO DATA — Mentor Pool (rich profiles so the algorithm has data to work with)
// ─────────────────────────────────────────────────────────────────────────────
const MENTOR_POOL = [
  {
    id: 'mentor-1',
    full_name: 'Priya Krishnan',
    company: 'Google',
    designation: 'Staff Software Engineer',
    tracks: ['Tech / Web Development'],
    skills: ['React', 'TypeScript', 'Node.js', 'Python', 'System Design', 'Kubernetes'],
    expertise: 'Full-stack web engineering, tech leadership, distributed systems',
    bio: 'Staff SWE at Google with 9 years in web development and software architecture.',
    currentStudentCount: 1,
    totalStudentsMentored: 6,
    totalEndorsementsGiven: 5,
    verified: true,
  },
  {
    id: 'mentor-2',
    full_name: 'Suresh Iyer',
    company: 'Adobe',
    designation: 'Principal Product Designer',
    tracks: ['Design / UI-UX'],
    skills: ['Figma', 'Adobe XD', 'Design Systems', 'User Research', 'Prototyping', 'CSS'],
    expertise: 'Product design, UI systems, accessibility, design thinking',
    bio: 'Principal designer at Adobe specialising in design systems and UX research.',
    currentStudentCount: 0,
    totalStudentsMentored: 4,
    totalEndorsementsGiven: 4,
    verified: true,
  },
  {
    id: 'mentor-3',
    full_name: 'Aishwarya Nair',
    company: 'Razorpay',
    designation: 'Senior Data Scientist',
    tracks: ['Data / Analytics'],
    skills: ['Python', 'Machine Learning', 'SQL', 'Tableau', 'Statistics', 'TensorFlow'],
    expertise: 'Data science, ML model deployment, analytics dashboards',
    bio: 'Data scientist at Razorpay building fraud detection and analytics systems.',
    currentStudentCount: 2,
    totalStudentsMentored: 5,
    totalEndorsementsGiven: 4,
    verified: true,
  },
  {
    id: 'mentor-4',
    full_name: 'Karthik Rajan',
    company: 'Freshworks',
    designation: 'Growth Marketing Lead',
    tracks: ['Marketing / Business'],
    skills: ['SEO', 'Content Strategy', 'Google Analytics', 'Email Marketing', 'Copywriting', 'HubSpot'],
    expertise: 'B2B growth marketing, SaaS content strategy, digital campaigns',
    bio: 'Growth marketing lead at Freshworks driving demand generation and pipeline.',
    currentStudentCount: 1,
    totalStudentsMentored: 3,
    totalEndorsementsGiven: 3,
    verified: true,
  },
  {
    id: 'mentor-5',
    full_name: 'Divya Menon',
    company: 'Microsoft',
    designation: 'Engineering Manager',
    tracks: ['Tech / Web Development', 'Data / Analytics'],
    skills: ['React', 'Azure', 'Python', 'Data Pipelines', 'Leadership', 'TypeScript'],
    expertise: 'Cloud engineering, data engineering, engineering management',
    bio: 'Engineering manager at Microsoft leading a team of 12 across cloud and data.',
    currentStudentCount: 0,
    totalStudentsMentored: 8,
    totalEndorsementsGiven: 7,
    verified: true,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
//  DEMO DATA — Students waiting for a mentor match
// ─────────────────────────────────────────────────────────────────────────────
const INIT_UNMATCHED_STUDENTS = [
  {
    id: 'stu-new-1',
    full_name: 'Rahul Nair',
    email: 'rahul@college.in',
    college: 'Anna University',
    track: 'Tech / Web Development',
    skills: ['React', 'JavaScript', 'Node.js', 'MongoDB'],
    year: '3rd Year',
    appliedDate: 'Today',
  },
  {
    id: 'stu-new-2',
    full_name: 'Meera Kapoor',
    email: 'meera@design.in',
    college: 'NIFT Mumbai',
    track: 'Design / UI-UX',
    skills: ['Figma', 'User Research', 'Prototyping'],
    year: '2nd Year',
    appliedDate: 'Yesterday',
  },
  {
    id: 'stu-new-3',
    full_name: 'Arun Sharma',
    email: 'arun@bits.in',
    college: 'BITS Pilani',
    track: 'Data / Analytics',
    skills: ['Python', 'Machine Learning', 'SQL', 'Pandas'],
    year: '4th Year',
    appliedDate: '2 days ago',
  },
  {
    id: 'stu-new-4',
    full_name: 'Sneha Patel',
    email: 'sneha@iim.in',
    college: 'IIM Ahmedabad',
    track: 'Marketing / Business',
    skills: ['SEO', 'Content Writing', 'Social Media'],
    year: '2nd Year MBA',
    appliedDate: '3 days ago',
  },
];

const INIT_PENDING_MENTORS = [
  {
    id: 'mv-1',
    full_name: 'Siddharth Varma',
    company: 'Microsoft',
    designation: 'Principal Software Architect',
    email: 'sid@microsoft.com',
    linkedin: 'linkedin.com/in/sidvarma',
    tracks: ['Tech / Web Development'],
    skills: ['Java', 'Kubernetes', 'System Design', 'AWS'],
    appliedDate: '3 days ago',
  },
];

const INIT_PENDING_BIZ = [
  {
    id: 'bv-1',
    company_name: 'Aether Cloud AI',
    industry: 'Enterprise SaaS',
    location: 'Bengaluru',
    contact: 'aether@aethercloud.ai',
    website: 'aethercloud.ai',
    appliedDate: '2 days ago',
  },
];

const PLATFORM_STATS = [
  { label: 'Total Students', value: 142, icon: '🎓', color: '#0052FF' },
  { label: 'Active Mentors',  value: 38,  icon: '🧑‍💼', color: '#00C49F' },
  { label: 'Companies',       value: 21,  icon: '🏢', color: '#FF9F1C' },
  { label: 'Projects Done',   value: 67,  icon: '✅', color: '#8B5CF6' },
  { label: 'Credentials Issued', value: 183, icon: '🏅', color: '#00C49F' },
  { label: 'Match Accuracy',  value: '94%', icon: '🎯', color: '#00C49F' },
];

// ── Confidence Score Ring ─────────────────────────────────────────────────────
function ConfidenceRing({ score }) {
  const color = getConfidenceColor(score);
  const r = 22, circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div className="flex flex-col items-center">
      <svg width="60" height="60" viewBox="0 0 60 60" className="-rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="#1a2540" strokeWidth="5" />
        <circle cx="30" cy="30" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      </svg>
      <div className="text-center -mt-11">
        <p className="text-base font-bold font-mono" style={{ color }}>{score}</p>
        <p className="text-[8px] text-slate-500">/ 100</p>
      </div>
    </div>
  );
}

// ── Score Bar ────────────────────────────────────────────────────────────────
function ScoreBar({ label, weight, score, reason, color }) {
  const pct = Math.round(score * 100);
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-1">
        <span className="text-slate-300 font-semibold">{label}</span>
        <span className="text-slate-500">{weight} weight · <span className="font-bold" style={{ color }}>{pct}%</span></span>
      </div>
      <div className="w-full h-1.5 bg-[#0B1530] rounded-full overflow-hidden mb-1">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <p className="text-[10px] text-slate-500 italic">{reason}</p>
    </div>
  );
}

// ── Match Card ───────────────────────────────────────────────────────────────
function MatchCard({ result, onApprove, onSkip }) {
  const [expanded, setExpanded] = useState(false);
  const { student, bestMatch, allRanked } = result;

  if (!bestMatch) {
    return (
      <Card className="p-5 border-[#FF4D4D]/30">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle size={16} className="text-[#FF4D4D]" />
          <p className="text-sm font-bold text-white">No available mentor for {student.full_name}</p>
        </div>
        <p className="text-xs text-slate-400">All mentors in this track are at full capacity. Please add more mentors or increase capacity.</p>
      </Card>
    );
  }

  const { mentor, confidenceScore, breakdown, matchReasons, warnings } = bestMatch;
  const barColor = getConfidenceColor(confidenceScore);

  return (
    <Card className="p-0 overflow-hidden" style={{ borderColor: `${barColor}30` }}>
      {/* Top: confidence banner */}
      <div className="px-5 py-2.5 flex items-center justify-between" style={{ background: `${barColor}12` }}>
        <div className="flex items-center gap-2">
          <Cpu size={13} style={{ color: barColor }} />
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: barColor }}>
            Algorithm Result · {getConfidenceLabel(confidenceScore)}
          </span>
        </div>
        <span className="text-[10px] font-bold font-mono" style={{ color: barColor }}>
          Rank 1 of {allRanked.length} mentors scored
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* Student + Mentor pair */}
        <div className="flex flex-col sm:flex-row items-start gap-5">
          {/* Student */}
          <div className="flex-1 p-3.5 rounded-2xl bg-[#070C18] border border-white/8">
            <p className="text-[10px] font-bold text-[#0052FF] uppercase tracking-wider mb-2">Student</p>
            <div className="flex items-center gap-3">
              <Avatar name={student.full_name} size="md" />
              <div>
                <p className="text-sm font-bold text-white">{student.full_name}</p>
                <p className="text-[11px] text-slate-400">{student.college} · {student.year}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Track: {student.track}</p>
              </div>
            </div>
            {student.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2.5">
                {student.skills.slice(0, 4).map(s => (
                  <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-[#0052FF]/10 border border-[#0052FF]/20 text-[#0052FF]">{s}</span>
                ))}
              </div>
            )}
          </div>

          {/* Arrow */}
          <div className="hidden sm:flex items-center self-center">
            <div className="flex flex-col items-center gap-1">
              <Zap size={16} className="text-[#FF9F1C]" />
              <div className="w-12 h-0.5 bg-gradient-to-r from-[#0052FF] to-[#00C49F]" />
              <p className="text-[9px] text-slate-500">matched</p>
            </div>
          </div>

          {/* Mentor */}
          <div className="flex-1 p-3.5 rounded-2xl bg-[#070C18] border border-[#00C49F]/20">
            <p className="text-[10px] font-bold text-[#00C49F] uppercase tracking-wider mb-2">Best Mentor Match</p>
            <div className="flex items-center gap-3">
              <Avatar name={mentor.full_name} size="md" />
              <div>
                <p className="text-sm font-bold text-white">{mentor.full_name}</p>
                <p className="text-[11px] text-slate-400">{mentor.designation}</p>
                <p className="text-[11px] text-slate-500">{mentor.company}</p>
              </div>
            </div>
            {mentor.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2.5">
                {mentor.skills.slice(0, 4).map(s => (
                  <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-[#00C49F]/10 border border-[#00C49F]/20 text-[#00C49F]">{s}</span>
                ))}
              </div>
            )}
          </div>

          {/* Score ring */}
          <div className="self-center sm:self-start pt-1">
            <ConfidenceRing score={confidenceScore} />
            <p className="text-[9px] text-slate-500 text-center mt-1 whitespace-nowrap">Match score</p>
          </div>
        </div>

        {/* Match reasons */}
        {matchReasons.length > 0 && (
          <div className="space-y-1">
            {matchReasons.map((r, i) => (
              <p key={i} className="text-[11px] text-slate-300">{r}</p>
            ))}
          </div>
        )}

        {/* Warnings */}
        {warnings.length > 0 && (
          <div className="space-y-1">
            {warnings.map((w, i) => (
              <p key={i} className="text-[11px] text-[#FF9F1C]">{w}</p>
            ))}
          </div>
        )}

        {/* Expand: full score breakdown */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? 'Hide' : 'Show'} full algorithm breakdown ({Object.keys(breakdown).length} factors)
        </button>

        {expanded && (
          <div className="p-4 rounded-2xl bg-[#070C18] border border-white/8 space-y-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Score Breakdown — How the algorithm decided</p>
            <ScoreBar label="Track Alignment"    weight="35%" score={breakdown.trackAlignment.score}    reason={breakdown.trackAlignment.reason}    color="#0052FF" />
            <ScoreBar label="Skill Overlap"      weight="25%" score={breakdown.skillOverlap.score}      reason={breakdown.skillOverlap.reason}      color="#00C49F" />
            <ScoreBar label="Mentor Availability" weight="20%" score={breakdown.mentorLoad.score}       reason={breakdown.mentorLoad.reason}        color="#8B5CF6" />
            <ScoreBar label="Industry Prestige"  weight="10%" score={breakdown.industryPrestige.score}  reason={breakdown.industryPrestige.reason}  color="#FF9F1C" />
            <ScoreBar label="Mentor Track Record" weight="10%" score={breakdown.successRate.score}      reason={breakdown.successRate.reason}       color="#00C49F" />

            {/* All ranked mentors */}
            {allRanked.length > 1 && (
              <div className="pt-3 border-t border-white/8">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">All {allRanked.length} mentors scored (ranked)</p>
                <div className="space-y-1.5">
                  {allRanked.map((r, i) => (
                    <div key={r.mentor.id} className="flex items-center justify-between text-[11px]">
                      <span className={i === 0 ? 'text-[#00C49F] font-bold' : 'text-slate-500'}>
                        {i + 1}. {r.mentor.full_name} ({r.mentor.company})
                      </span>
                      <span className="font-mono font-bold" style={{ color: getConfidenceColor(r.confidenceScore) }}>
                        {r.confidenceScore}/100
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-1 border-t border-white/10">
          <Button variant="ghost" size="sm" className="flex-1" onClick={() => onSkip(student.id)} icon={<XCircle size={14} />}>
            Skip for Now
          </Button>
          <Button size="sm" className="flex-1" onClick={() => onApprove(result)} icon={<CheckCircle2 size={14} />}
            style={{ background: barColor, borderColor: barColor }}>
            Approve This Match
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const [unmatchedStudents, setUnmatchedStudents] = useState(() => {
    const s = localStorage.getItem('tc_admin_unmatched');
    return s ? JSON.parse(s) : INIT_UNMATCHED_STUDENTS;
  });
  const [matchResults, setMatchResults] = useState([]);
  const [approvedMatches, setApprovedMatches] = useState(() => {
    const s = localStorage.getItem('tc_admin_approved');
    return s ? JSON.parse(s) : [];
  });
  const [pendingMentors, setPendingMentors] = useState(() => {
    const s = localStorage.getItem('tc_admin_mentors');
    return s ? JSON.parse(s) : INIT_PENDING_MENTORS;
  });
  const [pendingBiz, setPendingBiz] = useState(() => {
    const s = localStorage.getItem('tc_admin_biz');
    return s ? JSON.parse(s) : INIT_PENDING_BIZ;
  });

  const [isRunning, setIsRunning]   = useState(false);
  const [ranAt, setRanAt]           = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Persist state
  useEffect(() => { localStorage.setItem('tc_admin_unmatched', JSON.stringify(unmatchedStudents)); }, [unmatchedStudents]);
  useEffect(() => { localStorage.setItem('tc_admin_approved', JSON.stringify(approvedMatches)); }, [approvedMatches]);
  useEffect(() => { localStorage.setItem('tc_admin_mentors', JSON.stringify(pendingMentors)); }, [pendingMentors]);
  useEffect(() => { localStorage.setItem('tc_admin_biz', JSON.stringify(pendingBiz)); }, [pendingBiz]);

  function flash(msg) { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 5000); }

  // ── Run the IMME algorithm ──────────────────────────────────────────────────
  const runAlgorithm = useCallback(() => {
    if (unmatchedStudents.length === 0) {
      flash('No unmatched students to process.');
      return;
    }
    setIsRunning(true);

    // Simulate a brief "computing" delay for UX
    setTimeout(() => {
      const results = batchAutoMatch(unmatchedStudents, MENTOR_POOL);
      setMatchResults(results);
      setRanAt(new Date().toLocaleTimeString());
      setIsRunning(false);
      setActiveTab('matches');
      flash(`✅ Algorithm ran: ${results.length} student${results.length !== 1 ? 's' : ''} processed. Review the suggested matches below.`);
    }, 1200);
  }, [unmatchedStudents]);

  // Auto-run when we switch to matches tab for the first time
  useEffect(() => {
    if (activeTab === 'matches' && matchResults.length === 0 && unmatchedStudents.length > 0) {
      runAlgorithm();
    }
  }, [activeTab]); // eslint-disable-line

  // ── Approve a match ─────────────────────────────────────────────────────────
  function handleApprove(result) {
    const { student, bestMatch } = result;
    const newApproval = {
      id: `match-${Date.now()}`,
      studentName: student.full_name,
      studentCollege: student.college,
      studentTrack: student.track,
      mentorName: bestMatch.mentor.full_name,
      mentorCompany: bestMatch.mentor.company,
      mentorDesignation: bestMatch.mentor.designation,
      confidenceScore: bestMatch.confidenceScore,
      approvedAt: new Date().toISOString(),
    };

    setApprovedMatches(prev => [newApproval, ...prev]);
    setUnmatchedStudents(prev => prev.filter(s => s.id !== student.id));
    setMatchResults(prev => prev.filter(r => r.student.id !== student.id));

    // Also save to a global key so StudentDashboard can read it
    const globalMatches = JSON.parse(localStorage.getItem('tc_all_mentor_assignments') || '{}');
    globalMatches[student.id] = {
      mentor_name: bestMatch.mentor.full_name,
      mentor_company: bestMatch.mentor.company,
      mentor_designation: bestMatch.mentor.designation,
      confidence: bestMatch.confidenceScore,
    };
    localStorage.setItem('tc_all_mentor_assignments', JSON.stringify(globalMatches));

    flash(`✅ Match approved! ${student.full_name} is now connected to ${bestMatch.mentor.full_name} at ${bestMatch.mentor.company}.`);
  }

  // ── Skip a match ────────────────────────────────────────────────────────────
  function handleSkip(studentId) {
    setMatchResults(prev => prev.filter(r => r.student.id !== studentId));
    flash('Match skipped. The student remains in the queue for next run.');
  }

  function approveMentor(id) {
    setPendingMentors(prev => prev.filter(m => m.id !== id));
    flash('✅ Mentor verified and approved. They can now be assigned to students.');
  }
  function rejectMentor(id) {
    setPendingMentors(prev => prev.filter(m => m.id !== id));
    flash('❌ Mentor application rejected.');
  }
  function approveBiz(id) {
    setPendingBiz(prev => prev.filter(b => b.id !== id));
    flash('✅ Company approved. They can now post projects.');
  }
  function rejectBiz(id) {
    setPendingBiz(prev => prev.filter(b => b.id !== id));
    flash('❌ Company application rejected.');
  }

  const totalPending = unmatchedStudents.length + pendingMentors.length + pendingBiz.length;

  const TABS = [
    { key: 'overview', label: '🏠 Overview' },
    { key: 'matches',  label: `🤝 Auto Match Students${unmatchedStudents.length > 0 ? ` (${unmatchedStudents.length})` : ''}` },
    { key: 'mentors',  label: `✅ Verify Mentors${pendingMentors.length > 0 ? ` (${pendingMentors.length})` : ''}` },
    { key: 'business', label: `🏢 Verify Companies${pendingBiz.length > 0 ? ` (${pendingBiz.length})` : ''}` },
    { key: 'approved', label: `📋 Approved Matches${approvedMatches.length > 0 ? ` (${approvedMatches.length})` : ''}` },
  ];

  return (
    <div className="min-h-screen bg-[#050A18] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-5xl">

          {/* Header */}
          <div className="mb-6 p-5 rounded-3xl bg-[#0B1530] border border-[#8B5CF6]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] text-[#8B5CF6] font-semibold mb-0.5">🛡️ Platform Administrator</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin Control Panel</h1>
              <p className="text-slate-400 text-xs mt-1">
                The AI matching engine automatically finds the best mentor for every student.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
              <Button
                onClick={runAlgorithm}
                loading={isRunning}
                icon={isRunning ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
                style={{ background: '#8B5CF6', borderColor: '#8B5CF6' }}
              >
                {isRunning ? 'Running Algorithm…' : 'Run Matching Engine'}
              </Button>
              {totalPending > 0 && (
                <p className="text-[10px] text-[#FF4D4D] font-semibold text-right">
                  ⚠️ {totalPending} action{totalPending !== 1 ? 's' : ''} pending
                </p>
              )}
            </div>
          </div>

          {/* Flash */}
          {successMsg && (
            <div className="mb-5 p-4 rounded-2xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 text-xs font-bold text-[#8B5CF6] flex items-center gap-2 animate-fade-in">
              <CheckCircle2 size={16} /> {successMsg}
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-white/10 no-scrollbar">
            {TABS.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border
                    ${isActive ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'bg-[#0B1530] text-slate-300 border-white/10 hover:border-[#8B5CF6]/40 hover:text-white'}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── OVERVIEW ─────────────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              {/* IMME Explainer */}
              <div className="p-5 rounded-3xl bg-[#8B5CF6]/8 border border-[#8B5CF6]/25 space-y-3">
                <div className="flex items-center gap-2">
                  <Cpu size={17} className="text-[#8B5CF6]" />
                  <h2 className="text-[15px] font-bold text-white">Intelligent Mentor-Student Matching Engine (IMME)</h2>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Instead of manually picking a mentor, our algorithm scores every possible mentor-student pair on 5 factors and automatically selects the best match. You just review and approve.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { label: 'Track Alignment',   weight: '35%', color: '#0052FF' },
                    { label: 'Skill Overlap',     weight: '25%', color: '#00C49F' },
                    { label: 'Availability',      weight: '20%', color: '#8B5CF6' },
                    { label: 'Industry Prestige', weight: '10%', color: '#FF9F1C' },
                    { label: 'Track Record',      weight: '10%', color: '#00C49F' },
                  ].map(f => (
                    <div key={f.label} className="p-2.5 rounded-2xl bg-[#070C18] border border-white/8 text-center">
                      <p className="text-base font-bold font-mono" style={{ color: f.color }}>{f.weight}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{f.label}</p>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={runAlgorithm}
                  loading={isRunning}
                  icon={<Zap size={14} />}
                  style={{ background: '#8B5CF6', borderColor: '#8B5CF6' }}
                >
                  {isRunning ? 'Processing…' : `Run Now — ${unmatchedStudents.length} students waiting`}
                </Button>
              </div>

              {/* Platform stats */}
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-widest mb-3">📊 Platform at a Glance</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PLATFORM_STATS.map(stat => (
                    <div key={stat.label} className="bg-[#0B1530]/70 backdrop-blur-xl rounded-[22px] border border-white/[0.08] p-4 hover:border-[#8B5CF6]/30 transition-colors">
                      <span className="text-xl block mb-1">{stat.icon}</span>
                      <p className="text-2xl font-bold font-mono" style={{ color: stat.color }}>{stat.value}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick action links */}
              <div className="grid sm:grid-cols-3 gap-3">
                <button onClick={() => { setActiveTab('matches'); runAlgorithm(); }}
                  className="p-4.5 rounded-[22px] bg-[#0B1530]/70 backdrop-blur-xl border border-[#8B5CF6]/30 hover:border-[#8B5CF6]/60 hover:bg-[#0F1C3E]/80 transition-all text-left cursor-pointer">
                  <p className="text-sm font-bold text-white mb-1">🤝 Auto Match Students</p>
                  <p className="text-[11px] text-slate-400">{unmatchedStudents.length} students waiting</p>
                  <p className="text-[10px] text-[#8B5CF6] mt-2 font-semibold">Run algorithm →</p>
                </button>
                <button onClick={() => setActiveTab('mentors')}
                  className="p-4.5 rounded-[22px] bg-[#0B1530]/70 backdrop-blur-xl border border-[#00C49F]/30 hover:border-[#00C49F]/60 hover:bg-[#0F1C3E]/80 transition-all text-left cursor-pointer">
                  <p className="text-sm font-bold text-white mb-1">✅ Verify Mentors</p>
                  <p className="text-[11px] text-slate-400">{pendingMentors.length} applications</p>
                  <p className="text-[10px] text-[#00C49F] mt-2 font-semibold">Review →</p>
                </button>
                <button onClick={() => setActiveTab('business')}
                  className="p-4.5 rounded-[22px] bg-[#0B1530]/70 backdrop-blur-xl border border-[#FF9F1C]/30 hover:border-[#FF9F1C]/60 hover:bg-[#0F1C3E]/80 transition-all text-left cursor-pointer">
                  <p className="text-sm font-bold text-white mb-1">🏢 Verify Companies</p>
                  <p className="text-[11px] text-slate-400">{pendingBiz.length} waiting</p>
                  <p className="text-[10px] text-[#FF9F1C] mt-2 font-semibold">Review →</p>
                </button>
              </div>
            </div>
          )}

          {/* ── AUTO MATCH TAB ──────────────────────────────────────────────── */}
          {activeTab === 'matches' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[17px] font-bold text-white mb-1">Auto Mentor-Student Matching</h2>
                  <p className="text-[11px] text-slate-400">
                    The algorithm scored every mentor-student pair and selected the best match.
                    Review the reasoning, then approve or skip each one.
                    {ranAt && <span className="text-[#8B5CF6] ml-1">Last run: {ranAt}</span>}
                  </p>
                </div>
                <Button size="sm" onClick={runAlgorithm} loading={isRunning}
                  icon={<RefreshCw size={13} />}
                  style={{ background: '#8B5CF6', borderColor: '#8B5CF6' }}>
                  Re-run
                </Button>
              </div>

              {isRunning && (
                <div className="p-6 rounded-3xl bg-[#0E1626] border border-[#8B5CF6]/30 text-center space-y-3">
                  <div className="flex justify-center">
                    <div className="w-10 h-10 rounded-full border-2 border-[#8B5CF6] border-t-transparent animate-spin" />
                  </div>
                  <p className="text-sm font-bold text-white">Running matching algorithm…</p>
                  <p className="text-[11px] text-slate-400">Scoring {unmatchedStudents.length} students against {MENTOR_POOL.length} mentors across 5 factors</p>
                </div>
              )}

              {!isRunning && matchResults.length === 0 && unmatchedStudents.length > 0 && (
                <div className="p-8 text-center bg-[#0E1626] rounded-3xl border border-white/10">
                  <Cpu size={36} className="text-[#8B5CF6] mx-auto mb-3" />
                  <p className="text-white font-bold mb-2">Algorithm ready to run</p>
                  <p className="text-slate-400 text-xs mb-4">{unmatchedStudents.length} students need mentor assignments.</p>
                  <Button onClick={runAlgorithm} icon={<Zap size={14} />} style={{ background: '#8B5CF6', borderColor: '#8B5CF6' }}>
                    Run Matching Engine Now
                  </Button>
                </div>
              )}

              {!isRunning && matchResults.length === 0 && unmatchedStudents.length === 0 && (
                <div className="p-10 text-center bg-[#0E1626] rounded-3xl border border-white/10">
                  <CheckCircle2 size={40} className="text-[#00C49F] mx-auto mb-3" />
                  <p className="text-white font-bold text-base">All students have been matched!</p>
                  <p className="text-slate-400 text-xs mt-1">No unmatched students in the queue.</p>
                </div>
              )}

              {!isRunning && matchResults.map(result => (
                <MatchCard
                  key={result.student.id}
                  result={result}
                  onApprove={handleApprove}
                  onSkip={handleSkip}
                />
              ))}
            </div>
          )}

          {/* ── VERIFY MENTORS ─────────────────────────────────────────────── */}
          {activeTab === 'mentors' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Verify Industry Mentors</h2>
                <p className="text-[11px] text-slate-400 mb-5">Check each applicant's LinkedIn and confirm their company, then approve or reject.</p>
              </div>
              {pendingMentors.length === 0 ? (
                <div className="p-10 text-center bg-[#0E1626] rounded-3xl border border-white/10">
                  <CheckCircle2 size={40} className="text-[#00C49F] mx-auto mb-3" />
                  <p className="text-white font-bold">No mentor applications pending!</p>
                </div>
              ) : (
                pendingMentors.map(m => (
                  <Card key={m.id} className="p-5 space-y-4">
                    <div className="flex items-start gap-4">
                      <Avatar name={m.full_name} size="lg" />
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-white">{m.full_name}</h3>
                        <p className="text-xs text-slate-400">{m.designation} at {m.company}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{m.email} · Applied {m.appliedDate}</p>
                        <a href={`https://${m.linkedin}`} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-[#0052FF] hover:underline mt-1 inline-block">
                          View LinkedIn →
                        </a>
                        {m.skills && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {m.skills.slice(0, 5).map(s => (
                              <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-[#00C49F]/10 border border-[#00C49F]/20 text-[#00C49F]">{s}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2 border-t border-white/10">
                      <Button variant="ghost" size="sm" className="flex-1" onClick={() => rejectMentor(m.id)} icon={<XCircle size={14} />}>Reject</Button>
                      <Button variant="teal" size="sm" className="flex-1" onClick={() => approveMentor(m.id)} icon={<ShieldCheck size={14} />}>Verify & Approve</Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* ── VERIFY COMPANIES ──────────────────────────────────────────────── */}
          {activeTab === 'business' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Verify Companies</h2>
                <p className="text-[11px] text-slate-400 mb-5">Check their website and confirm the company is legitimate before approving.</p>
              </div>
              {pendingBiz.length === 0 ? (
                <div className="p-10 text-center bg-[#0E1626] rounded-3xl border border-white/10">
                  <CheckCircle2 size={40} className="text-[#00C49F] mx-auto mb-3" />
                  <p className="text-white font-bold">No company applications pending!</p>
                </div>
              ) : (
                pendingBiz.map(b => (
                  <Card key={b.id} className="p-5 space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#FF9F1C]/15 border border-[#FF9F1C]/30 flex items-center justify-center flex-shrink-0">
                        <Building2 size={22} className="text-[#FF9F1C]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-white">{b.company_name}</h3>
                        <p className="text-xs text-slate-400">{b.industry} · {b.location}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{b.contact} · Applied {b.appliedDate}</p>
                        <a href={`https://${b.website}`} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-[#0052FF] hover:underline mt-1 inline-block">
                          Visit Website →
                        </a>
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2 border-t border-white/10">
                      <Button variant="ghost" size="sm" className="flex-1" onClick={() => rejectBiz(b.id)} icon={<XCircle size={14} />}>Reject</Button>
                      <Button variant="gold" size="sm" className="flex-1" onClick={() => approveBiz(b.id)} icon={<ShieldCheck size={14} />}>Approve Company</Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* ── APPROVED MATCHES ──────────────────────────────────────────────── */}
          {activeTab === 'approved' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Approved Mentor Matches</h2>
                <p className="text-[11px] text-slate-400 mb-5">All confirmed matches. Both student and mentor have been notified.</p>
              </div>
              {approvedMatches.length === 0 ? (
                <div className="p-10 text-center bg-[#0E1626] rounded-3xl border border-white/10">
                  <Users size={40} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-white font-bold">No approved matches yet</p>
                  <p className="text-slate-400 text-xs mt-1">Run the algorithm and approve matches to see them here.</p>
                </div>
              ) : (
                approvedMatches.map(m => (
                  <div key={m.id} className="p-4 rounded-2xl bg-[#0E1626] border border-[#00C49F]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        <Avatar name={m.studentName} size="md" />
                        <Avatar name={m.mentorName} size="md" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{m.studentName} → {m.mentorName}</p>
                        <p className="text-xs text-slate-400">{m.studentCollege} → {m.mentorDesignation} at {m.mentorCompany}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Track: {m.studentTrack}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold font-mono" style={{ color: getConfidenceColor(m.confidenceScore) }}>
                        {m.confidenceScore}/100
                      </span>
                      <span className="text-[10px] font-bold text-[#00C49F] bg-[#00C49F]/10 px-2.5 py-1 rounded-full border border-[#00C49F]/30">✓ Matched</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
