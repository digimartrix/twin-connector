// Project Detail + Apply — Dark brief viewer with Apply → Accept → Submit gate
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Building2, ExternalLink, ArrowLeft, CheckCircle2, Send, ShieldCheck, Code, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Button from '../components/Button';
import Modal from '../components/Modal';
import TrackTag from '../components/TrackTag';
import OfflineBanner from '../components/OfflineBanner';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';



export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [applyModal,  setApplyModal]  = useState(false);
  const [submitModal, setSubmitModal] = useState(false);
  const [coverNote,   setCoverNote]   = useState('');
  const [workLink,    setWorkLink]    = useState('');
  const [actionError, setActionError] = useState('');

  const [proj, setProj] = useState(null);
  const [application, setApplication] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProject() {
      if (!id) return;
      try {
        const { data, error } = await supabase.from('projects').select(`
          id, title, description, skills_required, deadline, status,
          track:tracks(name),
          business_profile:business_profiles!business_id(company_name, website, verified)
        `).eq('id', id).single();

        if (data) setProj(data);

        // Load this student's application + submission state for the gate
        if (user?.id && user?.role === 'student') {
          const { data: appData } = await supabase.from('applications')
            .select('id, status, created_at')
            .eq('project_id', id).eq('student_id', user.id).maybeSingle();
          if (appData) setApplication(appData);
          const { data: subData } = await supabase.from('submissions')
            .select('id, work_link, created_at')
            .eq('project_id', id).eq('student_id', user.id).maybeSingle();
          if (subData) setSubmission(subData);
        }
      } catch (err) {
        console.error('Failed to load project details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProject();
  }, [id, user?.id, user?.role]);

  // Step 1: student applies with a cover note (backend checks duplicates + open status)
  async function handleApply(e) {
    e.preventDefault();
    setActionError('');
    if (!user?.id || !proj?.id) return;
    try {
      const app = await api.post(`/projects/${proj.id}/apply`, { cover_note: coverNote });
      setApplication(app);
      setApplyModal(false);
      setCoverNote('');
    } catch (err) {
      // Already applied (e.g. from another device) — sync state instead of erroring
      if (/already applied/i.test(err.message)) {
        setApplyModal(false);
        const { data } = await supabase.from('applications')
          .select('id, status, created_at')
          .eq('project_id', proj.id).eq('student_id', user.id).maybeSingle();
        if (data) setApplication(data);
        return;
      }
      setActionError(err.message);
    }
  }

  // Step 2: accepted student submits work (backend requires accepted application)
  async function handleSubmitWork(e) {
    e.preventDefault();
    setActionError('');
    if (!user?.id || !proj?.id) return;
    try {
      const sub = await api.post(`/projects/${proj.id}/submit`, { work_link: workLink });
      setSubmission(sub);
      setSubmitModal(false);
      setWorkLink('');
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-[#060911] flex items-center justify-center"><div className="w-10 h-10 border-2 border-[#00C49F] border-t-transparent rounded-full animate-spin" /></div>;
  }
  
  if (!proj) {
    return <div className="min-h-screen bg-[#060911] flex flex-col items-center justify-center text-white p-8 text-center"><h1 className="text-2xl font-bold mb-4">Project Not Found</h1><Link to="/dashboard" className="text-[#00C49F]">Go to Dashboard</Link></div>;
  }

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />

      <div className="flex pt-16">
        <SidebarNav />

        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-4xl">
          <Link to="/dashboard?tab=projects" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#00C49F] transition-colors mb-6">
            <ArrowLeft size={14} /> Back to all projects
          </Link>

          <div className="space-y-6">
            {/* Header Card */}
            <div className="p-8 rounded-3xl bg-[#0C1220] border border-[#00C49F]/30 shadow-2xl space-y-4">
              <div className="flex items-center gap-2">
                <TrackTag name={proj.track?.name || 'General'} />
                <span className="text-xs font-mono font-bold text-[#00C49F] bg-[#00C49F]/10 px-3 py-1 rounded-full border border-[#00C49F]/20">
                  {proj.status === 'open' ? 'OPEN FOR CANDIDATES' : (proj.status || 'open').replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white">{proj.title}</h1>

              <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400 pt-2 border-t border-white/10">
                <span className="flex items-center gap-1.5"><Building2 size={15} className="text-[#0052FF]" /> Client: <strong className="text-white">{proj.business_profile?.company_name || 'Company'}</strong></span>
                <span className="flex items-center gap-1.5"><Calendar size={15} className="text-[#FF9F1C]" /> Deadline: {proj.deadline || 'Flexible'}</span>
              </div>
            </div>

            {/* Brief Body */}
            <div className="p-8 rounded-3xl bg-[#0C1220] border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-2">Project Overview & Deliverables</h2>
                <p className="text-xs text-slate-300 leading-relaxed">{proj.description}</p>
              </div>

              <div>
                <h2 className="text-base font-bold text-white mb-3">Required Tech Stack & Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {(proj.skills_required || []).map(s => (
                    <span key={s} className="text-xs px-3.5 py-1.5 rounded-full bg-[#060911] text-[#00C49F] border border-[#00C49F]/30 font-semibold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Automatic Workflow Explainer */}
              <div className="p-4 rounded-2xl bg-[#0052FF]/10 border border-[#0052FF]/25 space-y-1.5 text-xs text-slate-300">
                <p className="font-bold text-[#0052FF] flex items-center gap-1.5">
                  ⚡ Auto-Mapped Dual-Verification Workflow
                </p>
                <p className="text-[11px] text-slate-400">
                  When you submit work here, Twin Connect automatically routes your deliverable to:
                </p>
                <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5 ml-1">
                  <li><strong>Company Manager ({proj.business_profile?.company_name})</strong> — for star rating & client review</li>
                  <li><strong>Your Assigned Mentor</strong> — for code review & portfolio endorsement</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10">
                {actionError && (
                  <div className="mb-4 p-3 rounded-xl bg-[#FF5A5A]/10 border border-[#FF5A5A]/30 text-xs text-[#FF8A8A]">
                    {actionError}
                  </div>
                )}
                {!user?.id ? (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <Button size="lg" onClick={() => navigate('/auth')} icon={<Send size={16} />}>
                      Log in to Apply
                    </Button>
                    <p className="text-[11px] text-slate-400">You need a student account to apply to this brief.</p>
                  </div>
                ) : user?.role !== 'student' ? (
                  <p className="text-xs text-slate-400">Only student accounts can apply to project briefs.</p>
                ) : submission ? (
                  <div className="p-4 rounded-2xl bg-[#00C49F]/10 border border-[#00C49F]/30 text-xs text-[#00C49F] space-y-1">
                    <p className="font-bold flex items-center gap-2">
                      <CheckCircle2 size={16} /> Work Submitted! Waiting for company rating & mentor endorsement.
                    </p>
                    <p className="text-slate-300 text-[11px]">
                      Your deliverable is now in the company and mentor review queues.
                    </p>
                  </div>
                ) : application?.status === 'accepted' ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-[#0052FF]/10 border border-[#0052FF]/30 text-xs space-y-1">
                      <p className="font-bold flex items-center gap-2 text-[#6B9BFF]">
                        <CheckCircle2 size={16} /> Application Accepted! You can now submit your work.
                      </p>
                      <p className="text-slate-300 text-[11px]">
                        {proj.business_profile?.company_name || 'The company'} approved your application. Build the deliverable and submit the link below.
                      </p>
                    </div>
                    <Button size="lg" onClick={() => setSubmitModal(true)} icon={<Send size={16} />}>
                      Submit Work
                    </Button>
                  </div>
                ) : application ? (
                  <div className="p-4 rounded-2xl bg-[#FF9F1C]/10 border border-[#FF9F1C]/30 text-xs space-y-1">
                    <p className="font-bold flex items-center gap-2 text-[#FF9F1C]">
                      <CheckCircle2 size={16} /> Application Sent — Waiting for company approval
                    </p>
                    <p className="text-slate-300 text-[11px]">
                      {proj.business_profile?.company_name || 'The company'} will review your cover note. You'll be able to submit work once accepted.
                    </p>
                  </div>
                ) : proj.status !== 'open' ? (
                  <p className="text-xs text-slate-400">This project is no longer accepting applications.</p>
                ) : (
                  <Button size="lg" onClick={() => setApplyModal(true)} icon={<Send size={16} />}>
                    Apply to this Brief
                  </Button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Apply Modal — cover note only; work comes after acceptance */}
      {applyModal && (
        <Modal title="Apply to this Brief" onClose={() => setApplyModal(false)}>
          <form onSubmit={handleApply} className="space-y-4">
            <p className="text-xs text-slate-300">
              Applying for <strong className="text-white">{proj.title}</strong> at <strong className="text-[#00C49F]">{proj.business_profile?.company_name || 'Company'}</strong>.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Cover Note — why are you a good fit? *</label>
              <textarea
                rows={4}
                required
                value={coverNote}
                onChange={e => setCoverNote(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F] resize-none"
                placeholder="Tell the company about your skills and why you want this project..."
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setApplyModal(false)}>
                Cancel
              </Button>
              <Button type="submit" icon={<Send size={14} />}>
                Send Application
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Submit Modal — deliverable link, only after acceptance */}
      {submitModal && (
        <Modal title="Submit Project Deliverable" onClose={() => setSubmitModal(false)}>
          <form onSubmit={handleSubmitWork} className="space-y-4">
            <p className="text-xs text-slate-300">
              Submitting work for <strong className="text-white">{proj.title}</strong> at <strong className="text-[#00C49F]">{proj.business_profile?.company_name || 'Company'}</strong>.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Deliverable Link (GitHub / Figma / Live URL) *</label>
              <input
                type="url"
                required
                value={workLink}
                onChange={e => setWorkLink(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#060911] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                placeholder="https://github.com/your-username/project-repo"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setSubmitModal(false)}>
                Cancel
              </Button>
              <Button type="submit" icon={<Send size={14} />}>
                Submit Work for Review
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <BottomTabBar />
    </div>
  );
}
