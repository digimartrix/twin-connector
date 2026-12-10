// MentorDashboard — Premium industry mentor workspace
import React, { useState, useEffect } from 'react';
import {
  Users, CheckCircle2, MessageCircle, Star, Clock,
  Bell, UserCircle, LayoutDashboard, Award, TrendingUp,
  FileText, ChevronRight, Zap, AlertCircle, BookOpen, Plus
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import Card from '../components/Card';
import OfflineBanner from '../components/OfflineBanner';
import TrackTag from '../components/TrackTag';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';

const ACTIVITY_FEED = [];

const MENTOR_TIPS = [
  'Review each student\'s work at least once per week.',
  'Set clear, measurable tasks for your students each month.',
  'Your endorsement is what makes a student\'s portfolio credible — be thorough.',
  'A good mentor message = better student results. Even a 2-min WhatsApp check-in helps.',
];

export default function MentorDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab]   = useState('home');
  const [students, setStudents]     = useState([]);
  const [goalDrafts, setGoalDrafts] = useState({});
  const [endorseDrafts, setEndorseDrafts] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [tipIdx]                    = useState(Math.floor(Math.random() * MENTOR_TIPS.length));

  useEffect(() => {
    if (user?.id) {
      supabase.from('mentorships')
        .select(`
          id, student_id, track_id, status,
          student:users!mentorships_student_id_fkey(full_name, email, phone),
          student_profile:student_profiles!mentorships_student_id_fkey(college_name, year_of_study),
          submissions!submissions_student_id_fkey(*, project:projects(title, business_profile:business_profiles(company_name))),
          mentor_goals!mentor_goals_mentorship_id_fkey(*)
        `)
        .eq('mentor_id', user.id)
        .then(({ data }) => {
          if (data) {
             const mappedStudents = data.map(m => {
                const total = m.mentor_goals ? m.mentor_goals.length : 0;
                const done = m.mentor_goals ? m.mentor_goals.filter(g => g.status === 'done').length : 0;
                // Get the most recent submission if any
                const latestSubmission = (m.submissions && m.submissions.length > 0) ? m.submissions[0] : null;

                return {
                   id: m.student_id,
                   mentorshipId: m.id,
                   full_name: m.student?.full_name || 'Unknown Student',
                   college: m.student_profile?.college_name || '',
                   track: 'Track Specialization',
                   phone: m.student?.phone || '',
                   year: m.student_profile?.year_of_study ? m.student_profile.year_of_study + ' Year' : '',
                   goalsTotal: total,
                   goalsDone: done,
                   activeProject: latestSubmission?.project?.title || 'No active submission',
                   projectClient: latestSubmission?.project?.business_profile?.company_name || 'N/A',
                   submittedWork: !!latestSubmission,
                   workLink: latestSubmission ? latestSubmission.work_link : null,
                   clientRating: latestSubmission ? latestSubmission.business_rating : null,
                   endorsed: latestSubmission ? latestSubmission.mentor_endorsed : false,
                   submission_id: latestSubmission ? latestSubmission.id : null,
                };
             });
             setStudents(mappedStudents);
          }
        });

      // Realtime DB Listener for Live Mentor Updates
      const channel = supabase.channel(`mentor_realtime_${user.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'mentorships', filter: `mentor_id=eq.${user.id}` }, () => {
          fetchMentorStudents();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, () => {
          fetchMentorStudents();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'mentor_goals' }, () => {
          fetchMentorStudents();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  function fetchMentorStudents() {
    if (!user?.id) return;
    supabase
      .from('mentorships')
      .select(`
        id,
        student_id,
        student:users!mentorships_student_id_fkey(full_name, phone),
        student_profile:student_profiles!mentorships_student_id_fkey(college_name, year_of_study),
        submissions!submissions_student_id_fkey(id, work_link, business_rating, mentor_endorsed, project:projects(title, business_profile:business_profiles(company_name))),
        mentor_goals!mentor_goals_mentorship_id_fkey(*)
      `)
      .eq('mentor_id', user.id)
      .then(({ data }) => {
        if (data) {
           const mappedStudents = data.map(m => {
              const total = m.mentor_goals ? m.mentor_goals.length : 0;
              const done = m.mentor_goals ? m.mentor_goals.filter(g => g.status === 'done').length : 0;
              const latestSubmission = (m.submissions && m.submissions.length > 0) ? m.submissions[0] : null;

              return {
                 id: m.student_id,
                 mentorshipId: m.id,
                 full_name: m.student?.full_name || 'Unknown Student',
                 college: m.student_profile?.college_name || '',
                 track: 'Track Specialization',
                 phone: m.student?.phone || '',
                 year: m.student_profile?.year_of_study ? m.student_profile.year_of_study + ' Year' : '',
                 goalsTotal: total,
                 goalsDone: done,
                 activeProject: latestSubmission?.project?.title || 'No active submission',
                 projectClient: latestSubmission?.project?.business_profile?.company_name || 'N/A',
                 submittedWork: !!latestSubmission,
                 workLink: latestSubmission ? latestSubmission.work_link : null,
                 clientRating: latestSubmission ? latestSubmission.business_rating : null,
                 endorsed: latestSubmission ? latestSubmission.mentor_endorsed : false,
                 submission_id: latestSubmission ? latestSubmission.id : null,
              };
           });
           setStudents(mappedStudents);
        }
      });
  }

  async function endorseStudent(student_id) {
    const student = students.find(s => s.id === student_id);
    if (!student?.submission_id) return;
    const feedback = (endorseDrafts[student_id] || '').trim();
    try {
      await api.post(`/submissions/${student.submission_id}/endorse`, { feedback: feedback || null });
      setStudents(prev => prev.map(s => s.id === student_id ? { ...s, endorsed: true } : s));
      setEndorseDrafts(prev => ({ ...prev, [student_id]: '' }));
      flash('✅ You endorsed this student\'s work! Dual-verified badge automatically generated on their public portfolio.');
    } catch (err) {
      flash(`Endorsement failed: ${err.message}`);
    }
  }

  async function handleAddGoal(student) {
    const draft = goalDrafts[student.id] || {};
    const goal_text = (draft.text || '').trim();
    if (!goal_text || !student.mentorshipId) return;
    try {
      await api.post(`/mentorships/${student.mentorshipId}/goals`, {
        goal_text,
        due_date: draft.due || null,
      });
      setGoalDrafts(prev => ({ ...prev, [student.id]: { text: '', due: '' } }));
      fetchMentorStudents();
      flash(`✅ Task assigned to ${student.full_name}! It now shows on their dashboard.`);
    } catch (err) {
      flash(`Failed to assign task: ${err.message}`);
    }
  }

  function flash(msg) {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  }

  const needsEndorsement = students.filter(s => s.submittedWork && !s.endorsed);
  const endorsed         = students.filter(s => s.endorsed);

  const TABS = [
    { key: 'home',      label: '🏠 My Home',          icon: LayoutDashboard },
    { key: 'students',  label: '👨‍🎓 My Students',      icon: Users },
    { key: 'endorse',   label: `✍️ Sign Off Work${needsEndorsement.length > 0 ? ` (${needsEndorsement.length})` : ''}`, icon: CheckCircle2 },
    { key: 'activity',  label: '🔔 Activity Feed',     icon: Bell },
    { key: 'profile',   label: '👤 My Profile',        icon: UserCircle },
  ];

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-5xl">

          {/* Header */}
          <div className="mb-6 p-6 rounded-2xl bg-[#0F172A] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] text-[#10B981] font-semibold mb-0.5 uppercase tracking-wider">👋 Welcome back, Mentor</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Hi, {user?.full_name?.split(' ')[0] || 'Priya'}!
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                {user?.company || 'Industry Partner'} &nbsp;·&nbsp; {user?.designation || 'Verified Mentor'} &nbsp;·&nbsp; Guiding {students.length} students
              </p>
            </div>
            <div className="flex flex-col sm:items-end gap-1.5">
              <span className="text-xs font-bold text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/25 px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                Verified Industry Mentor
              </span>
              {needsEndorsement.length > 0 && (
                <p className="text-[11px] text-[#3B82F6] font-semibold">
                  📌 {needsEndorsement.length} student submission waiting for review
                </p>
              )}
            </div>
          </div>

          {/* Success flash */}
          {successMsg && (
            <div className="mb-5 p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 text-xs font-bold text-[#10B981] flex items-center gap-2 animate-fade-in">
              <CheckCircle2 size={16} /> {successMsg}
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-white/10 no-scrollbar">
            {TABS.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border
                    ${isActive
                      ? 'bg-[#3B82F6] text-white border-[#3B82F6] shadow-[0_2px_10px_rgba(59,130,246,0.3)]'
                      : 'bg-[#0F172A] text-slate-400 border-white/10 hover:border-white/20 hover:text-white'}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ── TAB: HOME ─────────────────────────────────────────────────────── */}
          {activeTab === 'home' && (
            <div className="space-y-6 animate-fade-in">

              {/* Tip of the day */}
              <div className="p-4 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-start gap-3">
                <BookOpen size={16} className="text-[#3B82F6] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-[#3B82F6] uppercase tracking-wider mb-0.5">Mentor Tip</p>
                  <p className="text-xs text-slate-300">{MENTOR_TIPS[tipIdx]}</p>
                </div>
              </div>

              {/* Stats */}
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-widest mb-3">📊 Your Impact So Far</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Students You Guide', value: students.length, sub: 'currently active', color: '#3B82F6' },
                    { label: 'Tasks Completed', value: students.reduce((a, s) => a + s.goalsDone, 0), sub: 'across all students', color: '#10B981' },
                    { label: 'Work Endorsed', value: endorsed.length, sub: 'projects signed off', color: '#3B82F6' },
                    { label: 'Pending Review', value: needsEndorsement.length, sub: 'needs your sign-off', color: needsEndorsement.length > 0 ? '#3B82F6' : '#10B981' },
                  ].map(card => (
                    <div key={card.label} className="bg-[#0F172A] rounded-2xl border border-white/[0.08] p-4 flex flex-col hover:border-white/20 transition-colors">
                      <span className="text-[11px] text-slate-400 mb-2">{card.label}</span>
                      <p className="text-2xl font-bold font-mono" style={{ color: card.color }}>{card.value}</p>
                      <span className="text-[10px] text-slate-500 mt-1">{card.sub}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Urgent: needs endorsement */}
              {needsEndorsement.length > 0 && (
                <div className="p-5 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/25 space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle size={17} className="text-[#3B82F6]" />
                    <h2 className="text-[15px] font-bold text-white tracking-tight">Action needed — Student work is waiting for your sign-off</h2>
                  </div>
                  <p className="text-xs text-slate-400 ml-6">The company has already rated this work. Now it needs your mentor endorsement to go on the student's portfolio.</p>
                  {needsEndorsement.map(s => (
                    <div key={s.id} className="p-4 rounded-xl bg-[#060911] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-[#10B981]">Student: {s.full_name}</p>
                        <p className="text-sm font-bold text-white mt-0.5">{s.activeProject}</p>
                        <p className="text-xs text-slate-400 mt-0.5">Company: {s.projectClient} · {s.clientRating != null ? `Rated ${s.clientRating} / 5 by the business` : 'Awaiting company rating'}</p>
                        {s.workLink && (
                          <a href={s.workLink} target="_blank" rel="noopener noreferrer" className="text-xs text-[#3B82F6] hover:underline mt-1 inline-flex items-center gap-1">
                            View submitted work →
                          </a>
                        )}
                      </div>
                      <Button variant="success" size="sm" onClick={() => endorseStudent(s.id)} icon={<CheckCircle2 size={14} />}>
                        Sign & Add to Portfolio
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Student quick overview */}
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Your Students — Quick Overview</h2>
                <p className="text-[11px] text-slate-400 mb-4">A snapshot of each student's progress this month.</p>
                <div className="space-y-3">
                  {students.map(s => {
                    const pct = s.goalsTotal ? Math.round((s.goalsDone / s.goalsTotal) * 100) : 0;
                    return (
                      <div key={s.id} className="p-4 rounded-[20px] bg-[#0C1220]/70 backdrop-blur-xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#00C49F]/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.full_name} size="md" />
                          <div>
                            <p className="text-sm font-bold text-white">{s.full_name}</p>
                            <p className="text-[11px] text-slate-400">{s.college} · {s.year}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="w-24 h-1.5 bg-[#060911] rounded-full overflow-hidden">
                                <div className="h-full bg-[#00C49F] rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-[10px] text-[#00C49F] font-bold">{s.goalsDone}/{s.goalsTotal} tasks</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {s.endorsed && <span className="text-[10px] font-bold text-[#00C49F] bg-[#00C49F]/10 px-2 py-0.5 rounded-full border border-[#00C49F]/30">✓ Endorsed</span>}
                          {s.submittedWork && !s.endorsed && <span className="text-[10px] font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 px-2 py-0.5 rounded-full border border-[#FF9F1C]/30 animate-pulse">⚡ Needs review</span>}
                          <a href={`https://wa.me/${s.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                            className="text-xs font-bold text-white bg-[#25D366]/20 border border-[#25D366]/30 px-3 py-1.5 rounded-full hover:bg-[#25D366]/30 transition-all flex items-center gap-1.5">
                            <MessageCircle size={12} /> WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: STUDENTS ─────────────────────────────────────────────────── */}
          {activeTab === 'students' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Your Students</h2>
                <p className="text-[11px] text-slate-400 mb-5">These are the students you are currently mentoring. You can message them, see their tasks, and review their work.</p>
              </div>
              {students.map(s => {
                const pct = s.goalsTotal ? Math.round((s.goalsDone / s.goalsTotal) * 100) : 0;
                return (
                  <Card key={s.id} className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/10 mb-5">
                      <div className="flex items-center gap-4">
                        <Avatar name={s.full_name} size="lg" />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base font-bold text-white">{s.full_name}</h3>
                            <TrackTag name={s.track} />
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{s.college} · {s.year}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Working on: <span className="text-slate-300 font-semibold">{s.activeProject}</span></p>
                        </div>
                      </div>
                      <a href={`https://wa.me/${s.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#25D366]/20 border border-[#25D366]/30 px-4 py-2 rounded-full hover:bg-[#25D366]/30 transition-all self-start">
                        <MessageCircle size={14} /> Message on WhatsApp
                      </a>
                    </div>

                    {/* Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-400 font-semibold">Monthly Tasks Progress</span>
                        <span className="text-[#00C49F] font-bold">{s.goalsDone}/{s.goalsTotal} done ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 bg-[#060911] rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#0052FF] to-[#00C49F] rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    {/* Assign a new task */}
                    <div className="mb-4 p-4 rounded-2xl bg-[#060911] border border-white/8">
                      <p className="text-xs font-bold text-white mb-2">Assign a new task</p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Complete the homepage wireframe"
                          value={(goalDrafts[s.id] || {}).text || ''}
                          onChange={e => setGoalDrafts(prev => ({ ...prev, [s.id]: { ...prev[s.id], text: e.target.value } }))}
                          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddGoal(s); } }}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-[#0C1220] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#00C49F]"
                        />
                        <input
                          type="date"
                          value={(goalDrafts[s.id] || {}).due || ''}
                          onChange={e => setGoalDrafts(prev => ({ ...prev, [s.id]: { ...prev[s.id], due: e.target.value } }))}
                          className="px-4 py-2.5 rounded-xl bg-[#0C1220] border border-white/10 text-white text-xs focus:outline-none focus:border-[#00C49F]"
                        />
                        <Button size="sm" onClick={() => handleAddGoal(s)} icon={<Plus size={14} />}>
                          Assign
                        </Button>
                      </div>
                    </div>

                    {/* Status badges */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {s.submittedWork && (
                        <span className="text-[11px] font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 px-3 py-1 rounded-full border border-[#FF9F1C]/30">
                          📤 Work Submitted — {s.endorsed ? 'You already endorsed' : 'Awaiting your sign-off'}
                        </span>
                      )}
                      {s.clientRating && (
                        <span className="text-[11px] font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 px-3 py-1 rounded-full border border-[#FF9F1C]/30">
                          ⭐ {s.clientRating} stars from {s.projectClient}
                        </span>
                      )}
                      {s.endorsed && (
                        <span className="text-[11px] font-bold text-[#00C49F] bg-[#00C49F]/10 px-3 py-1 rounded-full border border-[#00C49F]/30">
                          ✅ You endorsed — Added to their portfolio
                        </span>
                      )}
                    </div>

                    {/* Endorse button — only after the company has rated */}
                    {s.submittedWork && !s.endorsed && (
                      <div className="mt-4 pt-4 border-t border-white/10 flex justify-end">
                        {s.clientRating != null ? (
                          <Button variant="success" size="sm" onClick={() => endorseStudent(s.id)} icon={<CheckCircle2 size={14} />}>
                            Review & Endorse This Work
                          </Button>
                        ) : (
                          <p className="text-[11px] text-[#FF9F1C]">⏳ You can endorse once the company rates this work.</p>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}

          {/* ── TAB: SIGN OFF ─────────────────────────────────────────────────── */}
          {activeTab === 'endorse' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Sign Off on Student Work</h2>
                <p className="text-[11px] text-slate-400 mb-5">
                  When a student submits their finished project and the company rates it, you review the quality and add your mentor endorsement.
                  Your signature is what makes the credential official.
                </p>
              </div>

              {needsEndorsement.length === 0 ? (
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
                  <CheckCircle2 size={40} className="text-[#00C49F] mx-auto mb-3" />
                  <p className="text-white font-bold text-base">All caught up!</p>
                  <p className="text-slate-400 text-xs mt-1">No student submissions need your review right now.</p>
                </div>
              ) : (
                needsEndorsement.map(s => (
                  <div key={s.id} className="p-6 rounded-3xl bg-[#0C1220] border border-[#FF9F1C]/30 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-[#FF9F1C] uppercase tracking-wider mb-1">⚡ Needs your review</p>
                        <h3 className="text-base font-bold text-white">{s.activeProject}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Submitted by {s.full_name} · Company: {s.projectClient}</p>
                      </div>
                      <span className="text-xl font-bold text-[#FF9F1C]">{s.clientRating != null ? `${s.clientRating}⭐` : 'Not rated yet'}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#060911] border border-white/8 text-xs text-slate-300 leading-relaxed">
                      <p className="font-bold text-slate-200 mb-1">How to review:</p>
                      <ol className="list-decimal list-inside space-y-1 text-slate-400">
                        <li>Open the student's submitted work link below</li>
                        <li>Check that it meets the project requirements</li>
                        <li>Click "Sign & Add to Portfolio" to officially endorse it</li>
                      </ol>
                    </div>
                    {s.workLink && (
                      <a href={s.workLink} target="_blank" rel="noopener noreferrer"
                        className="block w-full text-center text-xs font-bold text-[#0052FF] border border-[#0052FF]/30 bg-[#0052FF]/10 py-2.5 rounded-2xl hover:bg-[#0052FF]/20 transition-all">
                        Open Submitted Work →
                      </a>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Endorsement note for their portfolio (optional)</label>
                      <textarea
                        rows={2}
                        value={endorseDrafts[s.id] || ''}
                        onChange={e => setEndorseDrafts(prev => ({ ...prev, [s.id]: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-xs focus:outline-none focus:border-[#00C49F] resize-none"
                        placeholder="What did the student do well? This shows on their verified portfolio."
                      />
                    </div>
                    {s.clientRating != null ? (
                      <Button variant="success" className="w-full" onClick={() => endorseStudent(s.id)} icon={<CheckCircle2 size={15} />}>
                        Sign & Officially Add to Student Portfolio
                      </Button>
                    ) : (
                      <p className="text-xs text-[#FF9F1C] text-center">⏳ Waiting for the company to rate this work — you can endorse after their rating lands.</p>
                    )}
                  </div>
                ))
              )}

              {endorsed.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-400 mb-3">Previously endorsed ({endorsed.length})</h3>
                  {endorsed.map(s => (
                    <div key={s.id} className="p-4 rounded-2xl bg-[#0C1220] border border-[#00C49F]/20 flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-bold text-white">{s.full_name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{s.activeProject}</p>
                      </div>
                      <span className="text-[11px] font-bold text-[#00C49F] bg-[#00C49F]/10 px-3 py-1 rounded-full border border-[#00C49F]/30">✓ Endorsed</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: ACTIVITY ─────────────────────────────────────────────────── */}
          {activeTab === 'activity' && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-[17px] font-bold text-white mb-1">Recent Activity</h2>
              <p className="text-[11px] text-slate-400 mb-5">Everything that happened across your mentoring workspace today.</p>
              {ACTIVITY_FEED.map(item => (
                <div key={item.id} className="flex items-start gap-4 p-4 rounded-2xl bg-[#0C1220] border border-white/10">
                  <span className="text-xl mt-0.5">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{item.text}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── TAB: PROFILE ─────────────────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-[17px] font-bold text-white mb-1">Your Mentor Profile</h2>
              <p className="text-[11px] text-slate-400 mb-5">This is how students and admins see you on the platform.</p>
              <div className="p-6 rounded-3xl bg-[#0C1220] border border-white/10 space-y-5">
                <div className="flex items-center gap-5">
                  <Avatar name={user?.full_name || 'Mentor'} size="xl" />
                  <div>
                    <h3 className="text-lg font-bold text-white">{user?.full_name || 'Verified Mentor'}</h3>
                    <p className="text-sm text-slate-400">{user?.designation || 'Industry Mentor'}{user?.company ? ` at ${user.company}` : ''}</p>
                    <span className="inline-block mt-2 text-[11px] font-bold text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/30 px-3 py-1 rounded-full">✓ Verified Industry Mentor</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Company', value: user?.company || 'Not set' },
                    { label: 'Role', value: user?.designation || 'Industry Mentor' },
                    { label: 'Students Mentored', value: students.length },
                    { label: 'Endorsements Given', value: endorsed.length },
                  ].map(item => (
                    <div key={item.label} className="p-3 rounded-2xl bg-[#060911] border border-white/8">
                      <p className="text-slate-500 mb-0.5">{item.label}</p>
                      <p className="font-bold text-white">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
