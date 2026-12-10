// BusinessDashboard — Premium company workspace for posting projects & reviewing student work
import React, { useState, useEffect } from 'react';
import {
  Plus, Star, CheckCircle2, FileText, Calendar, Users,
  Building2, ChevronRight, AlertCircle, ExternalLink,
  TrendingUp, Bell, UserCircle, LayoutDashboard, Briefcase,
  MessageCircle, Eye, Pencil, Trash2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Button from '../components/Button';
import Modal from '../components/Modal';
import TrackTag from '../components/TrackTag';
import Card from '../components/Card';
import OfflineBanner from '../components/OfflineBanner';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';



const TRACKS = ['Tech / Web Development', 'Design / UI-UX', 'Marketing / Business', 'Data / Analytics'];

export default function BusinessDashboard() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab]   = useState('home');

  const [projects, setProjects]       = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [endorsed, setEndorsed]       = useState([]);
  const [applications, setApplications] = useState([]);
  const [acceptingId, setAcceptingId]   = useState(null);
  const [appsError, setAppsError]       = useState('');

  const [showPostModal, setShowPostModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm]             = useState({ title: '', description: '', track: TRACKS[0], skills: '', deadline: '' });
  const [deletingId, setDeletingId]         = useState(null);
  const [rateForms, setRateForms]         = useState({});
  const [form, setForm]                   = useState({ title: '', description: '', track: TRACKS[0], skills: '', deadline: '' });
  const [successMsg, setSuccessMsg]       = useState('');

  useEffect(() => {
    if (!user?.id) return;

    async function loadBusinessData() {
      const { data: projData } = await supabase
        .from('projects')
        .select('*, track:tracks(name)')
        .eq('business_id', user.id)
        .order('created_at', { ascending: false });

      // Applicants come from the backend: strict RLS hides applicant
      // names from direct reads, and the API joins student details.
      const projectIds = (projData || []).map(p => p.id);
      const titleById = Object.fromEntries((projData || []).map(p => [p.id, p.title]));
      let appsData = [];
      if (projectIds.length > 0) {
        try {
          const perProject = await Promise.all(
            projectIds.map(pid => api.get(`/applications?project_id=${pid}`).catch(() => []))
          );
          appsData = perProject.flat().filter(Boolean);
          setAppsError('');
        } catch (err) {
          setAppsError('Could not load applicants — the API server may be down. Your posted projects are unaffected.');
        }
      }
      const mappedApps = appsData.map(a => ({
        id: a.id,
        projectId: a.project_id,
        projectTitle: a.project?.title || titleById[a.project_id] || 'Project',
        studentName: a.student?.full_name || 'Student',
        studentEmail: a.student?.email || '',
        coverNote: a.cover_note || '',
        status: a.status,
        appliedAt: a.created_at ? a.created_at.slice(0, 10) : 'Recent',
      }));
      setApplications(mappedApps);
      const countByProject = {};
      mappedApps.forEach(a => { countByProject[a.projectId] = (countByProject[a.projectId] || 0) + 1; });

      if (projData) {
        setProjects(projData.map(p => ({
          id: p.id,
          title: p.title,
          description: p.description,
          skills_required: p.skills_required || [],
          deadline: p.deadline,
          status: p.status,
          applicantsCount: countByProject[p.id] || 0,
          track: { name: p.track?.name || 'Tech / Web Development' },
          postedDate: p.created_at ? p.created_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
        })));
      }

      const { data: subData } = await supabase
        .from('submissions')
        .select(`
          id, work_link, created_at, business_rating, mentor_endorsed,
          project:projects!inner(business_id, title),
          student:users!submissions_student_id_fkey(full_name),
          student_profile:student_profiles!submissions_student_id_fkey(college_name)
        `)
        .eq('project.business_id', user.id);

      if (subData) {
        const mappedSubmissions = subData.map(s => ({
          id: s.id,
          studentName: s.student?.full_name || 'Student',
          studentCollege: s.student_profile?.college_name || '',
          projectTitle: s.project?.title,
          workLink: s.work_link,
          submittedAt: s.created_at ? s.created_at.slice(0, 10) : 'Recent',
          rated: s.business_rating !== null,
          rating: s.business_rating,
          endorsed: s.mentor_endorsed,
          mentor: 'Assigned Mentor',
          date: s.created_at ? s.created_at.slice(0, 10) : 'Recent',
        }));
        setSubmissions(mappedSubmissions);
        setEndorsed(mappedSubmissions.filter(s => s.endorsed));
      }
    }

    loadBusinessData();

    const channel = supabase
      .channel(`business_realtime_${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, () => {
        loadBusinessData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `business_id=eq.${user.id}` }, () => {
        loadBusinessData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, () => {
        loadBusinessData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  function flash(msg) { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 5000); }

  async function handlePostProject(e) {
    e.preventDefault();
    if (!user?.id) return;

    // Look up real track UUID from Supabase
    const { data: trackRow } = await supabase
      .from('tracks')
      .select('id, name')
      .ilike('name', `%${form.track.split('/')[0].trim()}%`)
      .limit(1)
      .maybeSingle();

    const { data, error } = await supabase.from('projects').insert([{
      business_id: user.id,
      track_id: trackRow?.id || null,
      title: form.title,
      description: form.description,
      skills_required: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      deadline: form.deadline || null,
      status: 'open',
    }]).select('*, track:tracks(name)');

    if (error) {
      flash(`Failed to post project: ${error.message}`);
      return;
    }

    if (data && data.length > 0) {
      const p = data[0];
      setProjects(prev => [{
        id: p.id,
        title: p.title,
        description: p.description,
        skills_required: p.skills_required || [],
        deadline: p.deadline,
        status: p.status,
        applicantsCount: 0,
        track: { name: p.track?.name || form.track },
        postedDate: new Date().toISOString().slice(0, 10),
      }, ...prev]);
    }

    setShowPostModal(false);
    setForm({ title: '', description: '', track: TRACKS[0], skills: '', deadline: '' });
    flash('Project posted! Students and their mentors can now see it.');
  }

  async function handleAccept(appId) {
    setAcceptingId(appId);
    try {
      const updated = await api.post(`/applications/${appId}/accept`, {});
      setApplications(prev => prev.map(a =>
        a.id === appId ? { ...a, status: updated.status || 'accepted' } : a
      ));
      // Backend flips the project to in_progress on accept — mirror it locally
      const app = applications.find(a => a.id === appId);
      if (app) {
        setProjects(prev => prev.map(p =>
          p.id === app.projectId ? { ...p, status: 'in_progress' } : p
        ));
      }
      flash('✅ Applicant accepted! They can now submit work on this project.');
    } catch (err) {
      flash(`Failed to accept applicant: ${err.message}`);
    } finally {
      setAcceptingId(null);
    }
  }

  function openEditModal(proj) {
    setEditingProject(proj);
    setEditForm({
      title: proj.title || '',
      description: proj.description || '',
      track: proj.track?.name || TRACKS[0],
      skills: (proj.skills_required || []).join(', '),
      deadline: proj.deadline || '',
    });
  }

  async function handleEditSave(e) {
    e.preventDefault();
    if (!editingProject) return;
    try {
      const { data: trackRow } = await supabase
        .from('tracks')
        .select('id, name')
        .ilike('name', `%${editForm.track.split('/')[0].trim()}%`)
        .limit(1)
        .maybeSingle();
      const updated = await api.put(`/projects/${editingProject.id}`, {
        title: editForm.title,
        description: editForm.description,
        track_id: trackRow?.id || null,
        skills_required: editForm.skills.split(',').map(s => s.trim()).filter(Boolean),
        deadline: editForm.deadline || null,
      });
      setProjects(prev => prev.map(p =>
        p.id === editingProject.id
          ? { ...p, title: updated.title, description: updated.description, skills_required: updated.skills_required || [], deadline: updated.deadline, track: { name: trackRow?.name || p.track.name } }
          : p
      ));
      setEditingProject(null);
      flash('✅ Project updated.');
    } catch (err) {
      flash(`Failed to update project: ${err.message}`);
    }
  }

  async function handleToggleStatus(proj) {
    const next = proj.status === 'open' ? 'closed' : 'open';
    try {
      await api.put(`/projects/${proj.id}`, { status: next });
      setProjects(prev => prev.map(p => p.id === proj.id ? { ...p, status: next } : p));
      flash(next === 'closed' ? 'Project closed to new applications.' : 'Project reopened for applications.');
    } catch (err) {
      flash(`Failed to update status: ${err.message}`);
    }
  }

  async function handleDelete(proj) {
    if (deletingId !== proj.id) {
      setDeletingId(proj.id);
      setTimeout(() => setDeletingId(current => (current === proj.id ? null : current)), 5000);
      return;
    }
    try {
      await api.delete(`/projects/${proj.id}`);
      setProjects(prev => prev.filter(p => p.id !== proj.id));
      setApplications(prev => prev.filter(a => a.projectId !== proj.id));
      setDeletingId(null);
      flash('Project deleted.');
    } catch (err) {
      setDeletingId(null);
      flash(`Cannot delete: ${err.message}`);
    }
  }

  const rateForm = (subId) => rateForms[subId] || { rating: 5, feedback: '' };

  async function handleRateSubmission(subId) {
    const { rating, feedback } = rateForm(subId);
    try {
      await api.post(`/submissions/${subId}/rate`, { rating, feedback: feedback.trim() || null });
      setSubmissions(prev => prev.map(s =>
        s.id === subId ? { ...s, rated: true, rating } : s
      ));
      setRateForms(prev => {
        const next = { ...prev };
        delete next[subId];
        return next;
      });
      flash(`✅ You gave ${rating}⭐ stars! Deliverable rating auto-mapped to the student's mentor for final endorsement.`);
    } catch (err) {
      flash(`Rating failed: ${err.message}`);
    }
  }

  const pendingReviews = submissions.filter(s => !s.rated);
  const pendingApplicants = applications.filter(a => a.status === 'applied');

  const TABS = [
    { key: 'home',       label: '🏠 My Home',            icon: LayoutDashboard },
    { key: 'projects',   label: '📋 My Projects',         icon: Briefcase },
    { key: 'applicants', label: `📥 Applicants${pendingApplicants.length > 0 ? ` (${pendingApplicants.length})` : ''}`, icon: Users },
    { key: 'review',     label: `⭐ Review Work${pendingReviews.length > 0 ? ` (${pendingReviews.length})` : ''}`, icon: Star },
    { key: 'talent',     label: '🎓 Verified Talent',     icon: Users },
    { key: 'profile',    label: '🏢 Company Profile',     icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-5xl">

          {/* Header */}
          <div className="mb-6 p-5 rounded-3xl bg-[#0C1220] border border-[#3B82F6]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] text-[#3B82F6] font-semibold mb-0.5">🏢 Company Account</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Hi, {profile?.company_name || user?.full_name?.split(' ')[0] || 'Partner'}!
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                Post real projects → Students apply → Get verified work back, for free (or low-cost).
              </p>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <Button onClick={() => setShowPostModal(true)} icon={<Plus size={15} />}>
                Post a New Project
              </Button>
              {pendingReviews.length > 0 && (
                <p className="text-[11px] text-[#3B82F6] font-semibold">
                  📌 {pendingReviews.length} student submission needs your rating
                </p>
              )}
            </div>
          </div>

          {/* Flash message */}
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
              {/* How it works (for businesses) */}
              <div className="p-5 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20">
                <p className="text-[11px] font-bold text-[#3B82F6] uppercase tracking-wider mb-3">How Twin Connect works for your company</p>
                <div className="grid sm:grid-cols-3 gap-3">
                  {[
                    { step: '1', icon: '📋', label: 'Post a project', desc: 'Describe what you need (website, data analysis, design, etc.) and what skills are required.' },
                    { step: '2', icon: '👨‍🎓', label: 'A student works on it', desc: 'A matched student and their industry mentor work together on your project.' },
                    { step: '3', icon: '✅', label: 'You rate the work', desc: 'When done, you review and rate the work. The student gets it as a verified credential.' },
                  ].map(s => (
                    <div key={s.step} className="p-3.5 rounded-xl bg-[#060911] border border-white/8 text-center">
                      <span className="text-2xl block mb-1">{s.icon}</span>
                      <p className="text-sm font-bold text-white mb-1">Step {s.step}: {s.label}</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-widest mb-3">📊 Your Activity</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Projects Posted', value: projects.length, sub: 'live on platform', color: '#3B82F6' },
                    { label: 'Student Applicants', value: projects.reduce((a, p) => a + p.applicantsCount, 0), sub: 'across all projects', color: '#10B981' },
                    { label: 'Pending Your Review', value: pendingReviews.length, sub: 'student submissions', color: pendingReviews.length > 0 ? '#3B82F6' : '#10B981' },
                    { label: 'Work Endorsed', value: endorsed.length + submissions.filter(s => s.rated).length, sub: 'verified credentials issued', color: '#3B82F6' },
                  ].map(card => (
                    <div key={card.label} className="bg-[#0F172A] rounded-2xl border border-white/[0.08] p-4 flex flex-col hover:border-white/20 transition-colors">
                      <span className="text-[11px] text-slate-400 mb-2">{card.label}</span>
                      <p className="text-2xl font-bold font-mono" style={{ color: card.color }}>{card.value}</p>
                      <span className="text-[10px] text-slate-500 mt-1">{card.sub}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pending reviews banner */}
              {pendingReviews.length > 0 && (
                <div className="p-5 rounded-[24px] bg-[#FF9F1C]/8 border border-[#FF9F1C]/30 backdrop-blur-md">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle size={17} className="text-[#FF9F1C]" />
                    <h2 className="text-[15px] font-bold text-white">Action needed — A student submitted their work</h2>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-4 ml-7">Review the work they submitted and give a star rating. This unlocks the verified credential for the student.</p>
                  {pendingReviews.slice(0, 1).map(sub => (
                    <div key={sub.id} className="p-4 rounded-[20px] bg-[#060911]/80 border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-[#00C49F]">Student: {sub.studentName} · {sub.studentCollege}</p>
                        <p className="text-sm font-bold text-white mt-0.5">{sub.projectTitle}</p>
                        <p className="text-xs text-slate-400 mt-0.5">Submitted {sub.submittedAt}</p>
                        <a href={sub.workLink} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-[#0052FF] hover:underline mt-1 inline-flex items-center gap-1">
                          View their work <ExternalLink size={11} />
                        </a>
                      </div>
                      <Button variant="gold" size="sm" onClick={() => setActiveTab('review')} icon={<Star size={14} />}>
                        Rate Their Work
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: MY PROJECTS ──────────────────────────────────────────────── */}
          {activeTab === 'projects' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[17px] font-bold text-white mb-1">Projects You Have Posted</h2>
                  <p className="text-[11px] text-slate-400">Students can see and apply to these. You can post as many as you need.</p>
                </div>
                <Button size="sm" onClick={() => setShowPostModal(true)} icon={<Plus size={14} />}>Post New</Button>
              </div>

              {projects.length === 0 ? (
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
                  <Briefcase size={40} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-white font-bold">No projects posted yet</p>
                  <p className="text-slate-400 text-xs mt-1 mb-4">Post your first project to start receiving student applications.</p>
                  <Button size="sm" onClick={() => setShowPostModal(true)} icon={<Plus size={14} />}>Post a Project</Button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-5">
                  {projects.map(proj => (
                    <Card key={proj.id} className="p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <TrackTag name={proj.track.name} />
                          {proj.status === 'open' ? (
                            <span className="text-[10px] font-bold text-[#00C49F] bg-[#00C49F]/10 border border-[#00C49F]/20 px-2.5 py-1 rounded-full">
                              🟢 Open for applications
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-[#3B82F6] bg-[#3B82F6]/10 border border-[#3B82F6]/20 px-2.5 py-1 rounded-full">
                              🔵 {(proj.status || '').replace('_', ' ')}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-white mb-2">{proj.title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed mb-4">{proj.description}</p>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {proj.skills_required.map(s => (
                            <span key={s} className="text-[11px] px-2.5 py-1 rounded-full bg-[#0C1220] text-slate-300 border border-white/10">{s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-white/10">
                        <span className="flex items-center gap-1"><Calendar size={12} className="text-[#FF9F1C]" /> Deadline: {proj.deadline}</span>
                        <span className="text-white font-bold">{proj.applicantsCount} student{proj.applicantsCount !== 1 ? 's' : ''} applied</span>
                      </div>
                      <div className="flex items-center gap-2 pt-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(proj)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        {(proj.status === 'open' || proj.status === 'closed') && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(proj)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                          >
                            {proj.status === 'open' ? 'Close' : 'Reopen'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(proj)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ml-auto
                            ${deletingId === proj.id
                              ? 'text-white bg-red-500/25 border-red-500/50'
                              : 'text-slate-500 hover:text-red-400 border-transparent hover:border-red-400/30'}`}
                        >
                          <Trash2 size={12} /> {deletingId === proj.id ? 'Confirm delete?' : 'Delete'}
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: APPLICANTS ───────────────────────────────────────────────── */}
          {activeTab === 'applicants' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Student Applicants</h2>
                <p className="text-[11px] text-slate-400 mb-5">Students who applied to your projects. Accept one to let them start submitting work.</p>
              </div>

              {appsError && (
                <div className="p-4 rounded-xl bg-[#FF5A5A]/10 border border-[#FF5A5A]/30 text-xs text-[#FF8A8A]">
                  {appsError}
                </div>
              )}

              {applications.length === 0 && !appsError ? (
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
                  <Users size={40} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-white font-bold">No applicants yet</p>
                  <p className="text-slate-400 text-xs mt-1">Share your projects — student applications will appear here.</p>
                </div>
              ) : (
                applications.map(app => (
                  <div key={app.id} className="p-5 rounded-3xl bg-[#0C1220] border border-white/10 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-white">{app.studentName}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Applied for: {app.projectTitle}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{app.studentEmail} · {app.appliedAt}</p>
                      </div>
                      {app.status === 'accepted' ? (
                        <span className="text-[10px] font-bold text-[#00C49F] bg-[#00C49F]/10 px-2.5 py-1 rounded-full border border-[#00C49F]/30 whitespace-nowrap">✓ Accepted</span>
                      ) : app.status === 'rejected' ? (
                        <span className="text-[10px] font-bold text-slate-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10 whitespace-nowrap">Rejected</span>
                      ) : (
                        <span className="text-[10px] font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 px-2.5 py-1 rounded-full border border-[#FF9F1C]/30 whitespace-nowrap">● Awaiting decision</span>
                      )}
                    </div>
                    {app.coverNote && (
                      <p className="text-xs text-slate-300 leading-relaxed p-3 rounded-2xl bg-[#060911] border border-white/8">
                        “{app.coverNote}”
                      </p>
                    )}
                    {app.status === 'applied' && (
                      <Button
                        size="sm"
                        onClick={() => handleAccept(app.id)}
                        disabled={acceptingId === app.id}
                        icon={<CheckCircle2 size={14} />}
                      >
                        {acceptingId === app.id ? 'Accepting…' : 'Accept Applicant'}
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── TAB: REVIEW WORK ──────────────────────────────────────────────── */}
          {activeTab === 'review' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Review Student Submissions</h2>
                <p className="text-[11px] text-slate-400 mb-5">Students have submitted their finished work. Open it, review it, and give a star rating.</p>
              </div>

              {pendingReviews.length === 0 ? (
                <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
                  <CheckCircle2 size={40} className="text-[#00C49F] mx-auto mb-3" />
                  <p className="text-white font-bold">All submissions reviewed!</p>
                  <p className="text-slate-400 text-xs mt-1">No student work is waiting for your feedback right now.</p>
                </div>
              ) : (
                pendingReviews.map(sub => (
                  <div key={sub.id} className="p-6 rounded-3xl bg-[#0C1220] border border-[#FF9F1C]/30 space-y-4">
                    <div>
                      <p className="text-[10px] font-bold text-[#FF9F1C] uppercase tracking-wider mb-1">⚡ Needs your review</p>
                      <h3 className="text-base font-bold text-white">{sub.projectTitle}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Submitted by {sub.studentName} · {sub.studentCollege} · {sub.submittedAt}</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#060911] border border-white/8 text-xs text-slate-300">
                      <p className="font-bold text-slate-200 mb-1">Steps to review:</p>
                      <ol className="list-decimal list-inside space-y-1 text-slate-400">
                        <li>Click "Open Work" to see what the student built</li>
                        <li>Check if it meets what you asked for</li>
                        <li>Give a 1–5 star rating</li>
                      </ol>
                    </div>
                    <a href={sub.workLink} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-[#0052FF]/30 bg-[#0052FF]/10 text-[#0052FF] text-xs font-bold hover:bg-[#0052FF]/20 transition-all">
                      <ExternalLink size={14} /> Open Submitted Work
                    </a>
                    {/* Star Rating Picker */}
                    <div>
                      <p className="text-xs font-bold text-white mb-2">Give a rating:</p>
                      <div className="flex gap-2 mb-4">
                        {[1, 2, 3, 4, 5].map(n => (
                          <button
                            key={n}
                            onClick={() => setRateForms(prev => ({ ...prev, [sub.id]: { ...rateForm(sub.id), rating: n } }))}
                            className={`text-2xl transition-all cursor-pointer ${n <= rateForm(sub.id).rating ? 'text-[#FF9F1C]' : 'text-slate-600'}`}
                          >★</button>
                        ))}
                        <span className="text-sm text-white ml-2 font-bold self-center">{rateForm(sub.id).rating}/5</span>
                      </div>
                      <div className="mb-4">
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Feedback for the student (optional)</label>
                        <textarea
                          rows={2}
                          value={rateForm(sub.id).feedback}
                          onChange={e => setRateForms(prev => ({ ...prev, [sub.id]: { ...rateForm(sub.id), feedback: e.target.value } }))}
                          className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF9F1C] resize-none"
                          placeholder="What did they do well? What could improve?"
                        />
                      </div>
                      <Button variant="gold" className="w-full" onClick={() => handleRateSubmission(sub.id)} icon={<Star size={15} />}>
                        Submit {rateForm(sub.id).rating}★ Rating
                      </Button>
                    </div>
                  </div>
                ))
              )}

              {/* Already reviewed */}
              {submissions.filter(s => s.rated).length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-400 mb-3">Already reviewed</h3>
                  {submissions.filter(s => s.rated).map(sub => (
                    <div key={sub.id} className="p-4 rounded-2xl bg-[#0C1220] border border-[#00C49F]/20 flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm font-bold text-white">{sub.studentName}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{sub.projectTitle}</p>
                      </div>
                      <span className="text-sm font-bold text-[#FF9F1C]">{sub.rating}⭐ Given</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB: VERIFIED TALENT ──────────────────────────────────────────── */}
          {activeTab === 'talent' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-[17px] font-bold text-white mb-1">Verified Student Talent</h2>
                <p className="text-[11px] text-slate-400 mb-5">These students completed work for your company and got endorsed by their industry mentor. Their credentials are now permanently verified.</p>
              </div>
              {endorsed.map(e => (
                <div key={e.id} className="p-5 rounded-3xl bg-[#0C1220] border border-[#00C49F]/20">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-white">{e.studentName}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Project: {e.projectTitle}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Endorsed by: {e.mentor}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Completed: {e.date}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-lg font-bold text-[#FF9F1C]">{e.rating}⭐</span>
                      <span className="text-[10px] font-bold text-[#00C49F] bg-[#00C49F]/10 px-2.5 py-1 rounded-full border border-[#00C49F]/30">✓ Dual-Verified</span>
                    </div>
                  </div>
                </div>
              ))}
              {submissions.filter(s => s.rated && !s.endorsed).map(s => (
                <div key={s.id} className="p-5 rounded-3xl bg-[#0C1220] border border-[#00C49F]/20">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-white">{s.studentName}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Project: {s.projectTitle}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Submitted {s.submittedAt} · Awaiting mentor endorsement</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-lg font-bold text-[#FF9F1C]">{s.rating}⭐</span>
                      <span className="text-[10px] font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 px-2.5 py-1 rounded-full border border-[#FF9F1C]/30">Mentor signing...</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── TAB: COMPANY PROFILE ─────────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-[17px] font-bold text-white mb-1">Your Company Profile</h2>
              <p className="text-[11px] text-slate-400 mb-5">This is what students see when they browse your projects.</p>
              <div className="p-6 rounded-3xl bg-[#0C1220] border border-white/10 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#FF9F1C]/20 border border-[#FF9F1C]/30 flex items-center justify-center">
                    <Building2 size={28} className="text-[#FF9F1C]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{profile?.company_name || user?.full_name || 'Company Partner'}</h3>
                    <p className="text-sm text-slate-400">{profile?.industry || 'Enterprise SaaS'} · {profile?.location || 'Chennai, India'}</p>
                    <span className="inline-block mt-2 text-[11px] font-bold text-[#FF9F1C] bg-[#FF9F1C]/10 border border-[#FF9F1C]/30 px-3 py-1 rounded-full">✓ Verified Company</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Projects Posted', value: projects.length },
                    { label: 'Total Applicants', value: projects.reduce((a, p) => a + p.applicantsCount, 0) },
                    { label: 'Talent Verified', value: endorsed.length },
                    { label: 'Contact Email', value: user?.email || 'ravi@novalabs.in' },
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

      {/* ── POST PROJECT MODAL ──────────────────────────────────────────────── */}
      {showPostModal && (
        <Modal title="Post a New Project" onClose={() => setShowPostModal(false)}>
          <form onSubmit={handlePostProject} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">What do you need done? *</label>
              <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]"
                placeholder="e.g. Build a landing page for our product" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Which category does this fall under? *</label>
              <select value={form.track} onChange={e => setForm({ ...form, track: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]">
                {TRACKS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Describe the work (what you want, what tools to use) *</label>
              <textarea rows={3} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C] resize-none"
                placeholder="Describe what the student should build or deliver..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Skills needed (comma-separated)</label>
              <input type="text" value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]"
                placeholder="e.g. React, Figma, Python" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Deadline (when do you need it by?)</label>
              <input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowPostModal(false)}>Cancel</Button>
              <Button type="submit" className="flex-1" icon={<Plus size={14} />}>Publish Project</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── EDIT PROJECT MODAL ──────────────────────────────────────────────── */}
      {editingProject && (
        <Modal title="Edit Project" onClose={() => setEditingProject(null)}>
          <form onSubmit={handleEditSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">What do you need done? *</label>
              <input type="text" required value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]"
                placeholder="e.g. Build a landing page for our product" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Which category does this fall under? *</label>
              <select value={editForm.track} onChange={e => setEditForm({ ...editForm, track: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]">
                {TRACKS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Describe the work (what you want, what tools to use) *</label>
              <textarea rows={3} required value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C] resize-none"
                placeholder="Describe what the student should build or deliver..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Skills needed (comma-separated)</label>
              <input type="text" value={editForm.skills} onChange={e => setEditForm({ ...editForm, skills: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]"
                placeholder="e.g. React, Figma, Python" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Deadline (when do you need it by?)</label>
              <input type="date" value={editForm.deadline} onChange={e => setEditForm({ ...editForm, deadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF9F1C]" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="ghost" className="flex-1" onClick={() => setEditingProject(null)}>Cancel</Button>
              <Button type="submit" className="flex-1" icon={<Pencil size={14} />}>Save Changes</Button>
            </div>
          </form>
        </Modal>
      )}

      <BottomTabBar />
    </div>
  );
}
