// Student Dashboard — All-in-one workspace command center powered by Platform Intelligence Engine
import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronRight, Sparkles, Target, Briefcase, Award, CheckCircle2, Star, TrendingUp,
  Search, FileText, Bell, User, UserCheck, ExternalLink, SlidersHorizontal, ArrowRight, ShieldCheck, X, Plus, Save,
  Brain, Zap, Lock, Route
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { runPlatformIntelligence, rankProjectsForStudent } from '../lib/platformIntelligence';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import MentorCard from '../components/MentorCard';
import GoalChecklistItem from '../components/GoalChecklistItem';
import ProjectCard from '../components/ProjectCard';
import ProgressBar from '../components/ProgressBar';
import TrackTag from '../components/TrackTag';
import VerifiedBadge from '../components/VerifiedBadge';
import RatingInput from '../components/RatingInput';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import Card from '../components/Card';
import OfflineBanner from '../components/OfflineBanner';
import logoImg from '../assets/logo.png';
import { autoMapMentorForStudent, getMasterState } from '../lib/autoDataMapper';

import OnboardingSurveyModal from '../components/OnboardingSurveyModal';

const DEMO_MENTOR = {
  id: 'demo-mentor-id',
  full_name: 'Priya Krishnan',
  email: 'priya@mentor.in',
  phone: '+91 98765 12345',
  role: 'mentor',
};

const DEMO_MENTOR_PROFILE = {
  company: 'Google',
  designation: 'Staff Software Engineer',
  years_experience: 8,
  verified: true,
};

const DEMO_GOALS = [
  { id: 'g-1', title: 'Complete modular React API architecture & state hooks', due_date: '2026-08-10', status: 'done' },
  { id: 'g-2', title: 'Submit candidate deliverable to Nova Labs project brief', due_date: '2026-08-15', status: 'done' },
  { id: 'g-3', title: 'Conduct code review session with Priya Krishnan', due_date: '2026-08-20', status: 'done' },
  { id: 'g-4', title: 'Implement automated unit testing suite for backend endpoints', due_date: '2026-08-28', status: 'open' },
];

const DEMO_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Full-Stack Customer SaaS Analytics Portal',
    description: 'Build a real-time customer analytics portal with responsive dark layout, metric charts, and secure API endpoints for Nova Labs.',
    skills_required: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
    deadline: '2026-08-30',
    status: 'open',
    track: { name: 'Tech / Web Development' },
    business_profile: { company_name: 'Nova Labs' },
  },
  {
    id: 'proj-2',
    title: 'Spatial UI Kit & Modern Design System',
    description: 'Design a high-contrast dark theme design system with 25+ reusable UI components, color tokens, and interactive prototype flows.',
    skills_required: ['Figma', 'UI/UX Design', 'Design Systems'],
    deadline: '2026-09-05',
    status: 'open',
    track: { name: 'Design / UI-UX' },
    business_profile: { company_name: 'Nexus Digital' },
  },
  {
    id: 'proj-3',
    title: 'Real-Time Telemetry Analytics Engine',
    description: 'Engineered automated tracking pipelines and retention analytics dashboards for e-commerce performance monitoring.',
    skills_required: ['Python', 'PostgreSQL', 'Data Analytics'],
    deadline: '2026-09-12',
    status: 'open',
    track: { name: 'Data / Analytics' },
    business_profile: { company_name: 'GrowthMetrics Inc.' },
  },
];

export default function StudentDashboard() {
  const { user, profile, updateProfile, signOut } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Determine if this is a legacy demo account or a new real user
  const isDemoUser = user?.id === 'demo-student-id' || user?.email === 'vikram@college.in';

  // Active dashboard view tab
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');

  // Survey modal state for new users
  const [showSurvey, setShowSurvey] = useState(() => {
    if (isDemoUser) return false;
    return !profile?.has_completed_onboarding;
  });

  const [mentor, setMentor] = useState(() => isDemoUser ? DEMO_MENTOR : null);
  const [mentorProfile, setMentorProfile] = useState(() => isDemoUser ? DEMO_MENTOR_PROFILE : null);
  const [goals, setGoals] = useState(() => isDemoUser ? DEMO_GOALS : []);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [projects, setProjects] = useState(DEMO_PROJECTS);
  const [search, setSearch] = useState('');
  const [selectedTrack, setSelectedTrack] = useState(null);

  // Profile Edit State
  const [profName, setProfName] = useState(user?.full_name || profile?.full_name || 'Talent User');
  const [profPhone, setProfPhone] = useState(user?.phone || profile?.phone || '');
  const [profCollege, setProfCollege] = useState(profile?.college_name || 'University / College');
  const [profBio, setProfBio] = useState(profile?.bio || 'Building dual-verified commercial project portfolio.');
  const [profSkills, setProfSkills] = useState(profile?.skills || (isDemoUser ? ['React', 'Node.js', 'TypeScript', 'Tailwind CSS'] : []));
  const [newSkill, setNewSkill] = useState('');
  const [profSaved, setProfSaved] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);

    // Check for real approved mentor matches in admin engine storage
    if (!isDemoUser) {
      try {
        const approved = localStorage.getItem('tc_admin_approved');
        if (approved) {
          const list = JSON.parse(approved);
          const found = list.find(m => m.student?.id === user?.id || m.student?.email === user?.email);
          if (found?.mentor) {
            setMentor({
              id: found.mentor.id,
              full_name: found.mentor.full_name,
              email: found.mentor.email || 'mentor@twinconnect.in',
              phone: found.mentor.phone || '',
              role: 'mentor'
            });
            setMentorProfile({
              company: found.mentor.company,
              designation: found.mentor.designation,
              years_experience: 6,
              verified: true
            });
          }
        }
      } catch (e) {}
    }
  }, [searchParams, user, isDemoUser]);

  const handleOnboardingComplete = (surveyData) => {
    updateProfile(surveyData);
    setProfSkills(surveyData.skills);
    setProfCollege(surveyData.college_name);
    setProfBio(surveyData.bio);
    setShowSurvey(false);
  };

const MENTOR_POOL = [
  {
    id: 'demo-mentor-id',
    full_name: 'Priya Krishnan',
    email: 'priya@mentor.in',
    company: 'Google',
    designation: 'Staff Software Engineer',
    years_experience: 8,
    expertise_domains: ['React', 'System Architecture', 'Node.js', 'TypeScript', 'REST API', 'Career Mentorship'],
    availability_hours: '4 hours / week',
    verified: true,
  },
  {
    id: 'mentor-2',
    full_name: 'Arun Venkat',
    email: 'arun@mentor.in',
    company: 'Amazon',
    designation: 'Principal Engineer',
    years_experience: 12,
    expertise_domains: ['AWS', 'Docker', 'GraphQL', 'PostgreSQL', 'System Design'],
    availability_hours: '3 hours / week',
    verified: true,
  },
  {
    id: 'mentor-3',
    full_name: 'Sneha Iyer',
    email: 'sneha@mentor.in',
    company: 'Stripe',
    designation: 'Senior UX Lead',
    years_experience: 7,
    expertise_domains: ['Figma', 'Design Systems', 'Accessibility', 'User Research'],
    availability_hours: '5 hours / week',
    verified: true,
  },
];

  // ── PLATFORM INTELLIGENCE ENGINE ─────────────────────────────────────────
  // Runs all 7 algorithms every time goals, skills, or profile changes
  const studentForAI = useMemo(() => ({
    track:         profile?.track || { name: 'Tech / Web Development' },
    skills:        profSkills,
    year_of_study: profile?.year_of_study || 3,
  }), [profSkills, profile]);

  const aiSnapshot = useMemo(() =>
    runPlatformIntelligence(
      studentForAI,
      MENTOR_POOL,
      DEMO_PROJECTS,
      { goals, portfolioCount: isDemoUser ? 3 : 0, weekStreak: isDemoUser ? 4 : 1 }
    ),
  [studentForAI, goals, isDemoUser]);

  // AI-ranked projects for the projects tab
  const rankedProjects = useMemo(() =>
    rankProjectsForStudent(studentForAI, DEMO_PROJECTS),
  [studentForAI]);
  // ─────────────────────────────────────────────────────────────────────────

  function switchTab(t) {
    setActiveTab(t);
    setSearchParams({ tab: t });
  }

  function toggleGoal(goalId) {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, status: g.status === 'done' ? 'open' : 'done' } : g));
  }

  function handleAddSkill() {
    const s = newSkill.trim();
    if (s && !profSkills.includes(s)) {
      setProfSkills([...profSkills, s]);
      setNewSkill('');
    }
  }

  function handleRemoveSkill(s) {
    setProfSkills(profSkills.filter(x => x !== s));
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    updateProfile({
      full_name: profName,
      phone: profPhone,
      college_name: profCollege,
      bio: profBio,
      skills: profSkills,
    });
    setProfSaved(true);
    setTimeout(() => setProfSaved(false), 3000);
  }

  const doneGoals  = goals.filter(g => g.status === 'done').length;
  const totalGoals = goals.length;

  const filteredProjects = (activeTab === 'projects' ? rankedProjects : DEMO_PROJECTS).filter(p => {
    const matchesSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    const matchesTrack  = !selectedTrack || p.track?.name === selectedTrack;
    return matchesSearch && matchesTrack;
  });

  return (
    <div className="min-h-screen bg-[#050A18] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />

      <div className="flex pt-20">
        <SidebarNav />

        {/* Main Content Area */}
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-5xl">
          {/* Executive Overview Header */}
          <div className="mb-8 p-6 rounded-2xl glass-panel relative overflow-hidden animate-fade-in shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
              <div className="flex items-center gap-4">
                <img src={logoImg} alt="Twin Connect Emblem" className="w-16 h-16 rounded-full object-contain flex-shrink-0 drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]" />
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[10px] font-mono font-bold text-[#10B981] bg-[#10B981]/15 px-2.5 py-0.5 rounded-full border border-[#10B981]/30 uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck size={12} /> VERIFIED STUDENT TALENT
                    </span>
                    <TrackTag name={profile?.track?.name || 'Tech / Web Development'} />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Welcome back, {profName.split(' ')[0]}
                  </h1>
                  <p className="text-slate-400 text-xs mt-1 flex items-center gap-3">
                    <span>{profCollege}</span>
                    <span className="text-slate-600">•</span>
                    <span>3rd Year Engineering</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:items-end gap-2">
                <Button variant="primary" size="sm" onClick={() => switchTab('portfolio')} icon={<Sparkles size={14} />}>
                  View Public Portfolio
                </Button>
                <span className="text-[10px] text-slate-400">3 Dual-Signed Commercial Projects</span>
              </div>
            </div>
          </div>

          {/* ── TAB 1: OVERVIEW & GUIDANCE ────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">

              {/* METRICS OVERVIEW GRID */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[13px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <TrendingUp size={14} className="text-[#3B82F6]" />
                    Performance Metrics & Competency Index
                  </h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
                  {/* Overall Activity Score Ring */}
                  <div className="lg:col-span-1 glass-panel p-5 flex flex-col items-center justify-center text-center">
                    <div className="relative w-16 h-16 mb-2">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="#0F1629" strokeWidth="7" />
                        <circle cx="32" cy="32" r="26" fill="none" stroke="#10B981" strokeWidth="7"
                          strokeDasharray={`${(aiSnapshot?.engagement?.score || 75) * 1.634} 200`}
                          strokeLinecap="round" />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-white font-mono">
                        {aiSnapshot?.engagement?.score || 75}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#10B981]">Activity Index</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">{aiSnapshot?.engagement?.level || 'Advanced'} Rank</span>
                  </div>

                  <div className="glass-card p-4.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-2">
                      <Award size={14} className="text-[#10B981]" />
                      <span className="font-medium">Verified Projects</span>
                    </div>
                    <p className="text-2xl font-bold text-white font-mono">{isDemoUser ? 3 : 0}</p>
                    <p className="text-[10px] text-slate-400">{isDemoUser ? 'Dual-Signed Credentials' : 'Zero Verified Projects'}</p>
                  </div>

                  <div className="glass-card p-4.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-2">
                      <Star size={14} className="text-[#10B981]" fill="#10B981" />
                      <span className="font-medium">Client Rating</span>
                    </div>
                    <p className="text-2xl font-bold text-[#10B981] font-mono">{isDemoUser ? '5.0 / 5' : 'New Talent'}</p>
                    <p className="text-[10px] text-slate-400">{isDemoUser ? '100% Client Satisfaction' : 'Pending First Project'}</p>
                  </div>

                  <div className="glass-card p-4.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-2">
                      <CheckCircle2 size={14} className="text-[#3B82F6]" />
                      <span className="font-medium">Monthly Goals</span>
                    </div>
                    <p className="text-2xl font-bold text-[#3B82F6] font-mono">{doneGoals}/{totalGoals}</p>
                    <p className="text-[10px] text-slate-400">{totalGoals > 0 ? `${Math.round((doneGoals / totalGoals) * 100)}% Completion Rate` : '0 Active Deliverables'}</p>
                  </div>

                  <div className="glass-card p-4.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-2">
                      <TrendingUp size={14} className="text-[#10B981]" />
                      <span className="font-medium">Skill Proficiency</span>
                    </div>
                    <p className="text-xl font-bold text-[#10B981] font-mono">{isDemoUser ? (aiSnapshot?.engagement?.level || 'Advanced') : (profSkills.length > 0 ? `${profSkills.length} Skills Listed` : 'Onboarding Active')}</p>
                    <p className="text-[10px] text-slate-400">Verified Capability</p>
                  </div>
                </div>
              </div>

              {/* NEXT ACTION MILESTONE */}
              {aiSnapshot?.engagement?.nextMilestone && (
                <div className="flex items-center gap-3.5 px-5 py-4 bg-[#3B82F6]/10 border border-[#3B82F6]/25 rounded-2xl backdrop-blur-md">
                  <Zap size={18} className="text-[#3B82F6] flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-mono font-bold text-[#3B82F6] uppercase tracking-wider mb-0.5">RECOMMENDED NEXT ACTION</p>
                    <p className="text-xs text-slate-200 font-medium">{aiSnapshot.engagement.nextMilestone}</p>
                  </div>
                </div>
              )}

              {/* STEPPER STEP-BY-STEP JOURNEY */}
              <section>
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Route size={18} className="text-[#3B82F6]" />
                    <h2 className="text-[17px] font-bold text-white tracking-tight">Structured Professional Pathway</h2>
                  </div>
                  <p className="text-[11px] text-slate-400 ml-6">Complete milestones sequentially to unlock verified industry credentials.</p>
                </div>
                <div className="relative">
                  <div className="absolute left-5 top-6 bottom-6 w-px bg-white/10 hidden sm:block" />
                  <div className="space-y-3">
                    {(isDemoUser ? (aiSnapshot?.learningPath || []) : [
                      {
                        id: 'step-1',
                        phase: 'Step 1 · Account Onboarding',
                        title: 'Talent Profile & Skill Assessment',
                        description: 'You completed your profile onboarding survey and identified your current skills and target learning areas.',
                        status: 'done',
                        unlocked: true,
                        ctaLabel: 'View Profile',
                        ctaRoute: '?tab=profile',
                      },
                      {
                        id: 'step-2',
                        phase: 'Step 2 · Select Real Project',
                        title: 'Apply to a Real Company Brief',
                        description: 'Explore live projects posted by companies and apply to gain hands-on commercial experience.',
                        status: 'active',
                        unlocked: true,
                        ctaLabel: 'Browse Projects',
                        ctaRoute: '?tab=projects',
                      },
                      {
                        id: 'step-3',
                        phase: 'Step 3 · Mentor Matching',
                        title: 'Work with Assigned Industry Mentor',
                        description: 'Once assigned, collaborate with your verified industry mentor to review code and meet project milestones.',
                        status: 'locked',
                        unlocked: false,
                      },
                      {
                        id: 'step-4',
                        phase: 'Step 4 · Verification & Credentialing',
                        title: 'Earn Dual-Signed Portfolio Credential',
                        description: 'Submit completed deliverables for endorsement by both company and mentor.',
                        status: 'locked',
                        unlocked: false,
                      },
                    ]).map((step, idx) => {
                      const isDone   = step.status === 'done';
                      const isActive = step.status === 'active';
                      const isLocked = !step.unlocked;
                      return (
                        <div key={step.id} className={`relative sm:pl-14 p-5 rounded-2xl transition-all ${isDone ? 'bg-[#10B981]/5 border border-[#10B981]/20' : ''} ${isActive ? 'glass-panel border-[#3B82F6]/50 shadow-[0_4px_24px_rgba(59,130,246,0.15)]' : ''} ${isLocked ? 'glass-panel opacity-50' : ''} ${!isDone && !isActive && !isLocked ? 'glass-panel' : ''}`}>
                          <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 hidden sm:flex w-4 h-4 rounded-full items-center justify-center border-2 text-[9px] font-bold z-10 ${isDone ? 'bg-[#10B981] border-[#10B981] text-[#070A14]' : ''} ${isActive ? 'bg-[#3B82F6] border-[#3B82F6] text-white' : ''} ${isLocked ? 'bg-[#0F1629] border-white/20 text-slate-500' : ''} ${!isDone && !isActive && !isLocked ? 'bg-[#0F1629] border-white/30 text-slate-400' : ''}`}>
                            {isDone ? '✓' : idx + 1}
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDone ? 'text-[#10B981]' : isActive ? 'text-[#3B82F6]' : 'text-slate-500'}`}>{step.phase}</span>
                                {isLocked && <Lock size={11} className="text-slate-500" />}
                                {isActive && <span className="text-[9px] font-bold text-[#3B82F6] bg-[#3B82F6]/15 border border-[#3B82F6]/30 px-2 py-0.5 rounded-full">IN PROGRESS</span>}
                              </div>
                              <p className={`text-[14px] font-bold ${isDone ? 'text-slate-400 line-through' : 'text-white'}`}>{step.title}</p>
                              <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{step.description}</p>
                            </div>
                            {!isLocked && isActive && (
                              <button onClick={() => switchTab(step.ctaRoute.replace('?tab=', ''))} className="flex-shrink-0 text-[11px] font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 px-4 py-2 rounded-full transition-colors whitespace-nowrap shadow-md cursor-pointer">
                                {step.ctaLabel} →
                              </button>
                            )}
                            {isDone && <span className="flex-shrink-0 text-[11px] font-bold text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/25 px-3 py-1 rounded-full whitespace-nowrap">✓ Completed</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* YOUR MENTOR */}
              <section>
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Target size={18} className="text-[#3B82F6]" />
                    <h2 className="text-[17px] font-bold text-white tracking-tight">Assigned Industry Mentor</h2>
                    {mentor && aiSnapshot?.assignedMentor?.matchScore && (
                      <span className="text-[10px] font-mono font-bold text-[#10B981] bg-[#10B981]/15 border border-[#10B981]/30 px-2.5 py-0.5 rounded-full">
                        {aiSnapshot.assignedMentor.matchScore}% Match Index
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 ml-6">Verified practitioner assigned via IMME algorithmic matching.</p>
                </div>

                {mentor ? (
                  <MentorCard mentor={mentor} mentorProfile={mentorProfile} />
                ) : (
                  <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
                        <UserCheck size={22} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-base font-bold text-white">No Industry Mentor Assigned Yet</h3>
                          <span className="text-[10px] font-mono font-bold text-slate-400 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full uppercase">PENDING MATCH</span>
                        </div>
                        <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
                          You will be matched with a verified practitioner (Google, Amazon, Adobe, Stripe) by our Admin Engine as soon as you pick your first project!
                        </p>
                      </div>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => switchTab('projects')} icon={<Search size={14} />}>
                      Browse Projects & Apply
                    </Button>
                  </div>
                )}
              </section>

              {/* THIS MONTH'S TASKS */}
              <section>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-[17px] font-bold text-white tracking-tight">Active Deliverable Checklist</h2>
                  <span className="text-[13px] text-[#10B981] font-bold font-mono">{doneGoals}/{totalGoals} Completed</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-3">Milestone deliverables for your real commercial projects.</p>
                <div className="glass-panel p-6">
                  <ProgressBar value={doneGoals} max={totalGoals || 1} label={`${totalGoals - doneGoals} goal${totalGoals - doneGoals !== 1 ? 's' : ''} remaining`} />
                  
                  {/* Add custom goal input */}
                  <div className="mt-4 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Add custom milestone or deliverable task..."
                      value={newGoalTitle}
                      onChange={e => setNewGoalTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newGoalTitle.trim()) {
                          e.preventDefault();
                          setGoals(prev => [...prev, { id: 'g-' + Date.now(), title: newGoalTitle.trim(), due_date: '2026-08-30', status: 'open' }]);
                          setNewGoalTitle('');
                        }
                      }}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#090D16] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        if (newGoalTitle.trim()) {
                          setGoals(prev => [...prev, { id: 'g-' + Date.now(), title: newGoalTitle.trim(), due_date: '2026-08-30', status: 'open' }]);
                          setNewGoalTitle('');
                        }
                      }}
                      icon={<Plus size={14} />}
                    >
                      Add Goal
                    </Button>
                  </div>

                  <div className="mt-5 divide-y divide-white/[0.06]">
                    {goals.length > 0 ? (
                      goals.map(goal => (
                        <GoalChecklistItem key={goal.id} goal={goal} canToggle={true} onToggle={toggleGoal} />
                      ))
                    ) : (
                      <div className="py-6 text-center text-xs text-slate-500">
                        No active deliverables yet. Add your first goal above or apply to a company project!
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* PROJECTS PICKED FOR YOU */}
              <section>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Brain size={18} className="text-[#0052FF]" />
                    <h2 className="text-[17px] font-bold text-white">Projects Picked For You</h2>
                  </div>
                  <button onClick={() => switchTab('projects')} className="text-[13px] font-bold text-[#00C49F] hover:underline flex items-center gap-1 cursor-pointer">
                    See all projects <ChevronRight size={14} />
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mb-4 ml-7">Real paid/unpaid work from companies — matched to your skills. The % shows how well it fits you.</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {rankedProjects.slice(0, 3).map(project => (
                    <div key={project.id} className="relative">
                      {project.relevanceScore !== undefined && (
                        <div className="absolute -top-2 -right-2 z-10 bg-[#0052FF] text-white text-[10px] font-bold px-2.5 py-1 rounded-full border-2 border-[#070C18] shadow-lg">
                          {project.relevanceScore}% fit for you
                        </div>
                      )}
                      <ProjectCard project={project} />
                      {project.skillGap && project.skillGap.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5 px-1">
                          <span className="text-[10px] text-slate-500">You still need to learn:</span>
                          {project.skillGap.slice(0, 3).map(s => (
                            <span key={s} className="text-[10px] text-[#FF9F1C] bg-[#FF9F1C]/10 border border-[#FF9F1C]/20 px-1.5 py-0.5 rounded-full">{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ── TAB 2: BROWSE PROJECTS ───────────────────────────────── */}
          {activeTab === 'projects' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#0B1530] rounded-card border border-white/10 p-5 space-y-4">
                <div className="relative">
                  <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="search"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#050A18] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#00C49F] text-sm"
                    placeholder="Search by project deliverable or tech stack..."
                  />
                </div>

                <div className="flex flex-wrap gap-2 items-center pt-1">
                  <span className="text-[12px] font-mono text-slate-400 flex items-center gap-1.5 mr-2">
                    <SlidersHorizontal size={14} /> TRACK:
                  </span>
                  <button
                    onClick={() => setSelectedTrack(null)}
                    className={`text-xs font-bold px-3.5 py-1 rounded-full border transition-colors cursor-pointer ${!selectedTrack ? 'bg-[#0052FF] text-white border-[#0052FF]' : 'bg-[#050A18] border-white/10 text-slate-400 hover:text-white'}`}
                  >
                    All Tracks
                  </button>
                  {['Tech / Web Development', 'Design / UI-UX', 'Marketing / Business', 'Data / Analytics'].map(t => (
                    <button
                      key={t}
                      onClick={() => setSelectedTrack(selectedTrack === t ? null : t)}
                      className={`text-xs font-bold px-3.5 py-1 rounded-full border transition-colors cursor-pointer ${selectedTrack === t ? 'bg-[#00C49F] text-[#050A18] border-[#00C49F]' : 'bg-[#050A18] border-white/10 text-slate-400 hover:text-white'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProjects.map(project => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          )}

          {/* ── TAB 3: DUAL-VERIFIED PORTFOLIO ───────────────────────── */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="text-[#FF9F1C]" size={24} /> Dual-Verified Work Credentials
                </h2>
                <Link to={`/portfolio/${user?.id || 'demo-student-id'}`} target="_blank">
                  <Button variant="gold" size="sm" icon={<ExternalLink size={13} />}>
                    Open Public Link
                  </Button>
                </Link>
              </div>

              <div className="space-y-6">
                {DEMO_VERIFIED_PROJECTS.map(sub => (
                  <Card key={sub.id} className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <VerifiedBadge size="sm" />
                          <TrackTag name={sub.project.track.name} />
                        </div>
                        <h3 className="text-xl font-bold text-white">{sub.project.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 font-mono">
                          Client: <strong className="text-white">{sub.project.business_profile.company_name}</strong>
                        </p>
                      </div>

                      <a
                        href={sub.work_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 px-3.5 py-1.5 rounded-full border border-[#FF9F1C]/30"
                      >
                        View Live Work <ExternalLink size={12} />
                      </a>
                    </div>

                    <p className="text-xs text-slate-300 mb-4 leading-relaxed">{sub.project.description}</p>

                    <div className="border-t border-white/10 pt-4 grid sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-card bg-[#050A18] border border-white/10">
                        <p className="text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                          <Star size={14} fill="#FF9F1C" className="text-[#FF9F1C]" /> Business Manager Sign-Off
                        </p>
                        <RatingInput value={sub.business_rating} readonly size="sm" />
                        <p className="text-xs text-slate-300 mt-2 italic bg-white/5 p-2.5 rounded-xl">"{sub.business_feedback}"</p>
                      </div>

                      <div className="p-4 rounded-card bg-[#00C49F]/10 border border-[#00C49F]/30">
                        <p className="text-xs font-bold text-[#00C49F] mb-1.5 flex items-center gap-1.5">
                          🎯 Industry Mentor Endorsement — Signed ✓
                        </p>
                        <p className="text-xs text-slate-200 italic bg-[#050A18]/50 p-2.5 rounded-xl border border-[#00C49F]/20">"{sub.mentor_feedback}"</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* ── TAB 4: NOTIFICATIONS ─────────────────────────────────── */}
          {activeTab === 'notifications' && (
            <div className="space-y-4 animate-fade-in max-w-2xl">
              <h2 className="text-xl font-bold text-white mb-4">Notifications & WhatsApp Alerts</h2>
              <div className="bg-[#0B1530] rounded-card border border-white/10 divide-y divide-white/5 overflow-hidden">
                {[
                  { title: 'Mentor Priya Krishnan assigned to your guidance track', time: '2 hours ago', icon: '🎯' },
                  { title: 'Nova Labs accepted your application for "Customer SaaS Analytics Portal"', time: '1 day ago', icon: '✅' },
                  { title: 'Your deliverable was rated 5.0★ and dual-endorsed to your public portfolio', time: '3 days ago', icon: '⭐' },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 flex items-start gap-4">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-slate-400 mt-1 font-mono">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── TAB 5: PROFILE SETTINGS ─────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="animate-fade-in space-y-6">
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="bg-[#0B1530] rounded-card border border-white/10 p-6 space-y-4">
                  <h2 className="text-base font-bold text-white border-b border-white/10 pb-3 flex items-center gap-2">
                    <User size={18} className="text-[#0052FF]" /> Account & Academic Details
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={profName}
                        onChange={e => setProfName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#050A18] border border-white/10 text-white focus:outline-none focus:border-[#00C49F] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">WhatsApp / Phone Number</label>
                      <input
                        type="tel"
                        value={profPhone}
                        onChange={e => setProfPhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#050A18] border border-white/10 text-white focus:outline-none focus:border-[#00C49F] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">College / Institution</label>
                    <input
                      type="text"
                      value={profCollege}
                      onChange={e => setProfCollege(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-[#050A18] border border-white/10 text-white focus:outline-none focus:border-[#00C49F] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Professional Bio</label>
                    <textarea
                      rows={3}
                      value={profBio}
                      onChange={e => setProfBio(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#050A18] border border-white/10 text-white resize-none focus:outline-none focus:border-[#00C49F] text-sm"
                    />
                  </div>
                </div>

                <div className="bg-[#0B1530] rounded-card border border-white/10 p-6 space-y-4">
                  <h2 className="text-base font-bold text-white border-b border-white/10 pb-3 flex items-center gap-2">
                    <Sparkles size={18} className="text-[#FF9F1C]" /> Skills Tags
                  </h2>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={e => setNewSkill(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                      className="flex-1 px-4 py-2.5 rounded-full bg-[#050A18] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#00C49F] text-sm"
                      placeholder="Add a new skill (e.g. Docker, Python)..."
                    />
                    <Button type="button" size="sm" variant="secondary" onClick={handleAddSkill} icon={<Plus size={14} />}>
                      Add
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {profSkills.map(skill => (
                      <span key={skill} className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1 rounded-full bg-[#00C49F]/15 text-[#00C49F] border border-[#00C49F]/30 font-bold">
                        {skill}
                        <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-red-400 cursor-pointer">
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {profSaved ? (
                    <span className="text-xs font-bold text-[#00C49F] bg-[#00C49F]/10 border border-[#00C49F]/30 px-4 py-2 rounded-full">
                      ✓ Profile details saved!
                    </span>
                  ) : <div />}

                  <Button type="submit" icon={<Save size={15} />}>
                    Save Profile Settings
                  </Button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      <OnboardingSurveyModal isOpen={showSurvey} onComplete={handleOnboardingComplete} initialName={profName} />
      <BottomTabBar />
    </div>
  );
}
