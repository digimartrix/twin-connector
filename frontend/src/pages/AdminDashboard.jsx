// AdminDashboard — Platform control center with Intelligent Mentor-Student Matching Engine
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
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
import AnalyticsPanel from '../components/AnalyticsPanel';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import {
  batchAutoMatch,
  getConfidenceColor,
  getConfidenceLabel,
} from '../lib/mentorMatchingEngine';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';



// Live stats are fetched from Supabase inside AdminDashboard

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
      <div className="w-full h-1.5 bg-[#0C1220] rounded-full overflow-hidden mb-1">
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
          <div className="flex-1 p-3.5 rounded-2xl bg-[#060911] border border-white/8">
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
          <div className="flex-1 p-3.5 rounded-2xl bg-[#060911] border border-[#00C49F]/20">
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
          <div className="p-4 rounded-2xl bg-[#060911] border border-white/8 space-y-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Score Breakdown — How the algorithm decided</p>
            <ScoreBar label="Track Alignment"    weight="35%" score={breakdown.trackAlignment.score}    reason={breakdown.trackAlignment.reason}    color="#3B82F6" />
            <ScoreBar label="Skill Overlap"      weight="25%" score={breakdown.skillOverlap.score}      reason={breakdown.skillOverlap.reason}      color="#10B981" />
            <ScoreBar label="Mentor Availability" weight="20%" score={breakdown.mentorLoad.score}       reason={breakdown.mentorLoad.reason}        color="#3B82F6" />
            <ScoreBar label="Industry Prestige"  weight="10%" score={breakdown.industryPrestige.score}  reason={breakdown.industryPrestige.reason}  color="#10B981" />
            <ScoreBar label="Mentor Track Record" weight="10%" score={breakdown.successRate.score}      reason={breakdown.successRate.reason}       color="#10B981" />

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
  const { section } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  // Deep links: /admin/matches -> matches tab, /admin/verify -> verify tabs
  useEffect(() => {
    if (section === 'matches') setActiveTab('matches');
    else if (section === 'verify') setActiveTab('mentors');
    else if (!section) setActiveTab('overview');
  }, [section]);

  const [unmatchedStudents, setUnmatchedStudents] = useState([]);
  const [matchResults, setMatchResults] = useState([]);
  const [approvedMatches, setApprovedMatches] = useState([]);
  const [pendingMentors, setPendingMentors] = useState([]);
  const [pendingBiz, setPendingBiz] = useState([]);
  const [mentorPool, setMentorPool] = useState([]);
  const [liveStats, setLiveStats] = useState({ students: 0, mentors: 0, companies: 0, projects: 0, credentials: 0, activeMentorships: 0 });
  const [analytics, setAnalytics] = useState(null);

  const [isRunning, setIsRunning]   = useState(false);
  const [ranAt, setRanAt]           = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch real data on load & subscribe to real-time updates
  useEffect(() => {
    async function fetchData() {
      // 1. Mentors — verified only, since only verified mentors can be assigned
      const { data: tracksData } = await supabase.from('tracks').select('id, name');
      const trackNameById = Object.fromEntries((tracksData || []).map(t => [t.id, t.name]));

      const { data: mentorsData } = await supabase.from('users').select(`
        id, full_name, role, status,
        mentor_profiles(*)
      `).eq('role', 'mentor').eq('status', 'active');

      const { data: activeMships } = await supabase.from('mentorships').select('student_id, mentor_id').eq('status', 'active');
      const loadByMentor = {};
      (activeMships || []).forEach(m => {
        if (m.mentor_id) loadByMentor[m.mentor_id] = (loadByMentor[m.mentor_id] || 0) + 1;
      });

      if (mentorsData) {
        setMentorPool(mentorsData
          .filter(m => m.mentor_profiles?.[0]?.verified)
          .map(m => {
            const prof = m.mentor_profiles?.[0] || {};
            // Real inputs only: resolved track name, no invented skills
            // (the engine scores missing data neutrally instead of faking it).
            const trackName = prof.track_id ? trackNameById[prof.track_id] : null;
            return {
              id: m.id,
              full_name: m.full_name,
              company: prof.company || 'Unknown',
              designation: prof.designation || 'Mentor',
              tracks: trackName ? [trackName] : [],
              skills: [],
              currentStudentCount: loadByMentor[m.id] || 0,
              maxStudents: prof.max_students ?? 5,
              verified: true
            };
          }));
      }

      // 2. Pending mentorship requests — the real matching queue (via backend,
      // which joins student + track regardless of RLS)
      let pending = [];
      try {
        pending = await api.get('/mentorships/pending');
      } catch (err) {
        flash(`Could not load pending requests: ${err.message}`);
      }
      // Best-effort enrichment for display + skill matching
      const pendingStudentIds = [...new Set((pending || []).map(p => p.student_id))];
      let profById = {};
      if (pendingStudentIds.length > 0) {
        const { data: profs } = await supabase.from('student_profiles')
          .select('user_id, college_name, year_of_study, skills')
          .in('user_id', pendingStudentIds);
        (profs || []).forEach(p => { profById[p.user_id] = p; });
      }
      setUnmatchedStudents((pending || []).map(p => {
        const prof = profById[p.student_id] || {};
        return {
          mentorshipId: p.id,
          id: p.student_id,
          full_name: p.student?.full_name || 'Student',
          email: p.student?.email || '',
          college: prof.college_name || '',
          track: p.track?.name || 'General',
          track_id: p.track_id || null,
          skills: prof.skills || [],
          year: prof.year_of_study ? prof.year_of_study + ' Year' : '',
          appliedDate: p.created_at ? p.created_at.slice(0, 10) : 'Recent'
        };
      }));

      // 2b. Approved (active) matches — persisted, survives reload
      try {
        const all = await api.get('/mentorships');
        const companyById = {};
        const designationById = {};
        (mentorsData || []).forEach(m => {
          const prof = m.mentor_profiles?.[0] || {};
          companyById[m.id] = prof.company || '';
          designationById[m.id] = prof.designation || 'Mentor';
        });
        setApprovedMatches((all || [])
          .filter(m => m.status === 'active' && m.mentor_id)
          .map(m => ({
            id: m.id,
            studentName: m.student?.full_name || 'Student',
            studentCollege: (profById[m.student_id] || {}).college_name || '',
            studentTrack: m.track?.name || '',
            mentorName: m.mentor?.full_name || 'Mentor',
            mentorCompany: companyById[m.mentor_id] || '',
            mentorDesignation: designationById[m.mentor_id] || 'Mentor',
            confidenceScore: null,
            approvedAt: m.started_at || m.created_at,
          })));
      } catch (err) {
        // Approved list stays local-only if the API is unreachable
      }

      // 2c. Verification queues — unverified profiles awaiting admin review
      const { data: mentorUsers } = await supabase.from('users').select(`
        id, full_name, email, status, created_at,
        mentor_profiles(*)
      `).eq('role', 'mentor').eq('status', 'active');
      setPendingMentors((mentorUsers || [])
        .filter(u => !u.mentor_profiles?.[0]?.verified)
        .map(u => {
          const prof = u.mentor_profiles?.[0] || {};
          return {
            id: u.id,
            full_name: u.full_name || 'Mentor',
            email: u.email || '',
            designation: prof.designation || 'Mentor',
            company: prof.company || '',
            appliedDate: u.created_at ? u.created_at.slice(0, 10) : 'Recent',
            linkedin: null,
            skills: null,
          };
        }));

      const { data: bizUsers } = await supabase.from('users').select(`
        id, full_name, email, status, created_at,
        business_profiles(*)
      `).eq('role', 'business').eq('status', 'active');
      setPendingBiz((bizUsers || [])
        .filter(u => !u.business_profiles?.[0]?.verified)
        .map(u => {
          const prof = u.business_profiles?.[0] || {};
          return {
            id: u.id,
            company_name: prof.company_name || u.full_name || 'Company',
            industry: prof.industry || '',
            location: null,
            contact: u.email || '',
            website: prof.website || null,
            appliedDate: u.created_at ? u.created_at.slice(0, 10) : 'Recent',
          };
        }));

      // 2d. Platform analytics (backend aggregates; works under any RLS)
      try {
        const stats = await api.get('/admin/stats');
        setAnalytics(stats);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      }

      // 3. Live Platform Counts
      const [
        { count: studentCount },
        { count: bizCount },
        { count: projCount },
        { count: credCount },
        { count: activeMCount },
      ] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'business'),
        supabase.from('projects').select('*', { count: 'exact', head: true }),
        supabase.from('submissions').select('*', { count: 'exact', head: true }).eq('mentor_endorsed', true),
        supabase.from('mentorships').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      ]);

      setLiveStats({
        students: studentCount || 0,
        mentors: mentorsData?.length || 0,
        companies: bizCount || 0,
        projects: projCount || 0,
        credentials: credCount || 0,
        activeMentorships: activeMCount || 0,
      });
    }
    fetchData();

    const channel = supabase
      .channel('admin_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mentorships' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mentor_profiles' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'business_profiles' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
      const results = batchAutoMatch(unmatchedStudents, mentorPool);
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

  // ── Approve a match — assigns the mentor to the pending request via backend ──
  // (backend enforces verified mentor + capacity before activating)
  async function handleApprove(result) {
    const { student, bestMatch } = result;
    const { mentor } = bestMatch;

    if (!student.mentorshipId) {
      flash('Cannot approve: this student has no pending mentorship request.');
      return;
    }
    try {
      await api.post(`/mentorships/${student.mentorshipId}/assign`, { mentor_id: mentor.id });
      const newApproval = {
        id: student.mentorshipId,
        studentName: student.full_name,
        studentCollege: student.college,
        studentTrack: student.track,
        mentorName: mentor.full_name,
        mentorCompany: mentor.company,
        mentorDesignation: mentor.designation,
        confidenceScore: bestMatch.confidenceScore,
        approvedAt: new Date().toISOString(),
      };
      setApprovedMatches(prev => [newApproval, ...prev]);
      setUnmatchedStudents(prev => prev.filter(s => s.id !== student.id));
      setMatchResults(prev => prev.filter(r => r.student.id !== student.id));
      flash(`✅ Match approved! ${student.full_name} is now connected to ${mentor.full_name} at ${mentor.company}.`);
    } catch (err) {
      flash(`Approval failed: ${err.message}`);
    }
  }

  // ── Skip a match ────────────────────────────────────────────────────────────
  function handleSkip(studentId) {
    setMatchResults(prev => prev.filter(r => r.student.id !== studentId));
    flash('Match skipped. The student remains in the queue for next run.');
  }

  async function approveMentor(id) {
    const { error } = await supabase.from('mentor_profiles').update({ verified: true }).eq('user_id', id);
    if (error) {
      flash(`Verify failed: ${error.message}`);
      return;
    }
    setPendingMentors(prev => prev.filter(m => m.id !== id));
    flash('✅ Mentor verified and approved. They can now be assigned to students.');
  }
  async function rejectMentor(id) {
    const { error } = await supabase.from('users').update({ status: 'suspended' }).eq('id', id);
    if (error) {
      flash(`Reject failed: ${error.message}`);
      return;
    }
    setPendingMentors(prev => prev.filter(m => m.id !== id));
    flash('❌ Mentor application rejected.');
  }
  async function approveBiz(id) {
    const { error } = await supabase.from('business_profiles').update({ verified: true }).eq('user_id', id);
    if (error) {
      flash(`Verify failed: ${error.message}`);
      return;
    }
    setPendingBiz(prev => prev.filter(b => b.id !== id));
    flash('✅ Company approved. They can now post projects.');
  }
  async function rejectBiz(id) {
    const { error } = await supabase.from('users').update({ status: 'suspended' }).eq('id', id);
    if (error) {
      flash(`Reject failed: ${error.message}`);
      return;
    }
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
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-5xl">

          {/* Header */}
          <div className="mb-6 p-5 rounded-3xl bg-[#0C1220] border border-[#8B5CF6]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                    ${isActive ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'bg-[#0C1220] text-slate-300 border-white/10 hover:border-[#8B5CF6]/40 hover:text-white'}`}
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
                    <div key={f.label} className="p-2.5 rounded-2xl bg-[#060911] border border-white/8 text-center">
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
                  {[
                    { label: 'Total Students', value: liveStats.students, color: '#3B82F6' },
                    { label: 'Active Mentors', value: liveStats.mentors, color: '#10B981' },
                    { label: 'Companies', value: liveStats.companies, color: '#F59E0B' },
                    { label: 'Total Projects', value: liveStats.projects, color: '#3B82F6' },
                    { label: 'Credentials Issued', value: liveStats.credentials, color: '#10B981' },
                    { label: 'Active Mentorships', value: liveStats.activeMentorships, color: '#10B981' },
                  ].map(stat => (
                    <div key={stat.label} className="bg-[#0C1220] rounded-2xl border border-white/[0.08] p-4 hover:border-[#2563EB]/40 transition-colors">
                      <p className="text-2xl font-bold font-mono" style={{ color: stat.color }}>{stat.value}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trends & funnel */}
              {analytics && (
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-widest mb-3">📈 Trends & Funnel</p>
                  <AnalyticsPanel stats={analytics} />
                </div>
              )}

              {/* Quick action links */}
              <div className="grid sm:grid-cols-3 gap-3">
                <button onClick={() => { setActiveTab('matches'); runAlgorithm(); }}
                  className="p-4.5 rounded-[22px] bg-[#0C1220]/70 backdrop-blur-xl border border-[#8B5CF6]/30 hover:border-[#8B5CF6]/60 hover:bg-[#0F1C3E]/80 transition-all text-left cursor-pointer">
                  <p className="text-sm font-bold text-white mb-1">🤝 Auto Match Students</p>
                  <p className="text-[11px] text-slate-400">{unmatchedStudents.length} students waiting</p>
                  <p className="text-[10px] text-[#8B5CF6] mt-2 font-semibold">Run algorithm →</p>
                </button>
                <button onClick={() => setActiveTab('mentors')}
                  className="p-4.5 rounded-[22px] bg-[#0C1220]/70 backdrop-blur-xl border border-[#00C49F]/30 hover:border-[#00C49F]/60 hover:bg-[#0F1C3E]/80 transition-all text-left cursor-pointer">
                  <p className="text-sm font-bold text-white mb-1">✅ Verify Mentors</p>
                  <p className="text-[11px] text-slate-400">{pendingMentors.length} applications</p>
                  <p className="text-[10px] text-[#00C49F] mt-2 font-semibold">Review →</p>
                </button>
                <button onClick={() => setActiveTab('business')}
                  className="p-4.5 rounded-[22px] bg-[#0C1220]/70 backdrop-blur-xl border border-[#FF9F1C]/30 hover:border-[#FF9F1C]/60 hover:bg-[#0F1C3E]/80 transition-all text-left cursor-pointer">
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
                <div className="p-6 rounded-3xl bg-[#0C1220] border border-[#8B5CF6]/30 text-center space-y-3">
                  <div className="flex justify-center">
                    <div className="w-10 h-10 rounded-full border-2 border-[#8B5CF6] border-t-transparent animate-spin" />
                  </div>
                  <p className="text-sm font-bold text-white">Running matching algorithm…</p>
                  <p className="text-[11px] text-slate-400">Scoring {unmatchedStudents.length} students against {mentorPool.length} mentors across 5 factors</p>
                </div>
              )}

              {!isRunning && matchResults.length === 0 && unmatchedStudents.length > 0 && (
                <div className="p-8 text-center bg-[#0C1220] rounded-3xl border border-white/10">
                  <Cpu size={36} className="text-[#8B5CF6] mx-auto mb-3" />
                  <p className="text-white font-bold mb-2">Algorithm ready to run</p>
                  <p className="text-slate-400 text-xs mb-4">{unmatchedStudents.length} students need mentor assignments.</p>
                  <Button onClick={runAlgorithm} icon={<Zap size={14} />} style={{ background: '#8B5CF6', borderColor: '#8B5CF6' }}>
                    Run Matching Engine Now
                  </Button>
                </div>
              )}

              {!isRunning && matchResults.length === 0 && unmatchedStudents.length === 0 && (
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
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
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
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
                        <p className="text-xs text-slate-400">{m.designation}{m.company ? ` at ${m.company}` : ''}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{m.email} · Applied {m.appliedDate}</p>
                        {m.linkedin && (
                          <a href={`https://${m.linkedin}`} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-[#0052FF] hover:underline mt-1 inline-block">
                            View LinkedIn →
                          </a>
                        )}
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
                      <Button variant="success" size="sm" className="flex-1" onClick={() => approveMentor(m.id)} icon={<ShieldCheck size={14} />}>Verify & Approve</Button>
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
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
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
                        <p className="text-xs text-slate-400">{b.industry}{b.location ? ` · ${b.location}` : ''}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{b.contact} · Applied {b.appliedDate}</p>
                        {b.website && (
                          <a href={`https://${b.website}`} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-[#0052FF] hover:underline mt-1 inline-block">
                            Visit Website →
                          </a>
                        )}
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
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
                  <Users size={40} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-white font-bold">No approved matches yet</p>
                  <p className="text-slate-400 text-xs mt-1">Run the algorithm and approve matches to see them here.</p>
                </div>
              ) : (
                approvedMatches.map(m => (
                  <div key={m.id} className="p-4 rounded-2xl bg-[#0C1220] border border-[#00C49F]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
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
                      {m.confidenceScore != null && (
                        <span className="text-[11px] font-bold font-mono" style={{ color: getConfidenceColor(m.confidenceScore) }}>
                          {m.confidenceScore}/100
                        </span>
                      )}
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
