// Project Detail + Apply — Dark brief viewer with auto-mapping across Business & Mentor queues
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Building2, ExternalLink, ArrowLeft, CheckCircle2, Send, ShieldCheck, Code, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Button from '../components/Button';
import Modal from '../components/Modal';
import TrackTag from '../components/TrackTag';
import OfflineBanner from '../components/OfflineBanner';
import { autoMapProjectSubmission } from '../lib/autoDataMapper';

const DEMO_PROJECT_DETAILS = {
  'proj-1': {
    id: 'proj-1',
    title: 'Full-Stack Customer SaaS Analytics Portal',
    description: 'Build a real-time customer analytics portal with responsive dark layout, metric charts, and secure API endpoints for Nova Labs. Deliverables include a working React frontend dashboard, Express backend routes, and database schema.',
    skills_required: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'PostgreSQL'],
    deadline: '2026-08-30',
    status: 'open',
    track: { name: 'Tech / Web Development' },
    business_profile: { company_name: 'Nova Labs', website: 'https://novalabs.example.com', verified: true }
  },
  'proj-2': {
    id: 'proj-2',
    title: 'Spatial UI Kit & Modern Design System',
    description: 'Design a high-contrast dark theme design system with 25+ reusable UI components, color tokens, and interactive prototype flows in Figma.',
    skills_required: ['Figma', 'UI/UX Design', 'Design Systems', 'Prototyping'],
    deadline: '2026-09-05',
    status: 'open',
    track: { name: 'Design / UI-UX' },
    business_profile: { company_name: 'Nexus Digital', website: 'https://nexus.example.com', verified: true }
  },
  'proj-3': {
    id: 'proj-3',
    title: 'Real-Time Telemetry Analytics Engine',
    description: 'Engineered automated tracking pipelines and retention analytics dashboards for e-commerce performance monitoring.',
    skills_required: ['Python', 'PostgreSQL', 'Data Analytics', 'Dashboards'],
    deadline: '2026-09-12',
    status: 'open',
    track: { name: 'Data / Analytics' },
    business_profile: { company_name: 'GrowthMetrics Inc.', website: 'https://growthmetrics.example.com', verified: true }
  }
};

export default function ProjectDetail() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const [applyModal, setApplyModal] = useState(false);
  const [coverNote,  setCoverNote]  = useState('');
  const [workLink,   setWorkLink]   = useState('https://github.com/example/my-project-deliverable');
  const [applied,    setApplied]    = useState(false);

  const proj = DEMO_PROJECT_DETAILS[id] || DEMO_PROJECT_DETAILS['proj-1'];

  function handleApplySubmit(e) {
    e.preventDefault();

    // AUTO-MAP WORK SUBMISSION ACROSS ALL ROLES INSTANTLY
    autoMapProjectSubmission({
      student: {
        id: user?.id || 'demo-student-id',
        full_name: profile?.full_name || user?.full_name || 'Vikram Selvan',
        college_name: profile?.college_name || 'PSG College of Technology',
        track: profile?.track || { name: 'Tech / Web Development' },
      },
      project: proj,
      workLink: workLink || 'https://github.com/example/my-project-deliverable',
      coverNote,
    });

    setApplied(true);
    setApplyModal(false);
  }

  return (
    <div className="min-h-screen bg-[#070C18] bg-grid text-white font-ui">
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
            <div className="p-8 rounded-3xl bg-[#0E1626] border border-[#00C49F]/30 shadow-2xl space-y-4">
              <div className="flex items-center gap-2">
                <TrackTag name={proj.track.name} />
                <span className="text-xs font-mono font-bold text-[#00C49F] bg-[#00C49F]/10 px-3 py-1 rounded-full border border-[#00C49F]/20">
                  OPEN FOR CANDIDATES
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white">{proj.title}</h1>

              <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400 pt-2 border-t border-white/10">
                <span className="flex items-center gap-1.5"><Building2 size={15} className="text-[#0052FF]" /> Client: <strong className="text-white">{proj.business_profile.company_name}</strong></span>
                <span className="flex items-center gap-1.5"><Calendar size={15} className="text-[#FF9F1C]" /> Deadline: {proj.deadline}</span>
              </div>
            </div>

            {/* Brief Body */}
            <div className="p-8 rounded-3xl bg-[#0E1626] border border-white/10 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white mb-2">Project Overview & Deliverables</h2>
                <p className="text-xs text-slate-300 leading-relaxed">{proj.description}</p>
              </div>

              <div>
                <h2 className="text-base font-bold text-white mb-3">Required Tech Stack & Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {proj.skills_required.map(s => (
                    <span key={s} className="text-xs px-3.5 py-1.5 rounded-full bg-[#070C18] text-[#00C49F] border border-[#00C49F]/30 font-semibold">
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
                  <li><strong>Company Manager ({proj.business_profile.company_name})</strong> — for star rating & client review</li>
                  <li><strong>Your Industry Mentor (Priya Krishnan)</strong> — for code review & portfolio endorsement</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                {applied ? (
                  <div className="p-4 rounded-2xl bg-[#00C49F]/10 border border-[#00C49F]/30 text-xs text-[#00C49F] space-y-1">
                    <p className="font-bold flex items-center gap-2">
                      <CheckCircle2 size={16} /> Work Submitted & Auto-Mapped across Company & Mentor Queues!
                    </p>
                    <p className="text-slate-300 text-[11px]">
                      Check your mentor dashboard or business dashboard to see your submission waiting in real-time.
                    </p>
                  </div>
                ) : (
                  <Button size="lg" onClick={() => setApplyModal(true)} icon={<Send size={16} />}>
                    Submit Work to Company Brief
                  </Button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Cover Note Modal */}
      {applyModal && (
        <Modal title="Submit Project Deliverable" onClose={() => setApplyModal(false)}>
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <p className="text-xs text-slate-300">
              Submitting work for <strong className="text-white">{proj.title}</strong> at <strong className="text-[#00C49F]">{proj.business_profile.company_name}</strong>.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Deliverable Link (GitHub / Figma / Live URL) *</label>
              <input
                type="url"
                required
                value={workLink}
                onChange={e => setWorkLink(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                placeholder="https://github.com/your-username/project-repo"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Cover Note & Summary of Work *</label>
              <textarea
                rows={4}
                required
                value={coverNote}
                onChange={e => setCoverNote(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F] resize-none"
                placeholder="Describe your implementation, features completed, and key accomplishments..."
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setApplyModal(false)}>
                Cancel
              </Button>
              <Button type="submit" icon={<Send size={14} />}>
                Auto-Submit & Route to Business & Mentor
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <BottomTabBar />
    </div>
  );
}
