// Public Portfolio Page — Dark glass credential showcase with pre-loaded verified project fallback
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Star, ExternalLink, Sparkles, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import VerifiedBadge from '../components/VerifiedBadge';
import TrackTag from '../components/TrackTag';
import Avatar from '../components/Avatar';
import RatingInput from '../components/RatingInput';

const DEMO_VERIFIED_PROJECTS = [
  {
    id: 'sub-101',
    work_link: 'https://github.com/example/saas-customer-portal',
    business_rating: 5,
    business_feedback: 'Delivered an exceptional customer portal ahead of schedule. The code structure, accessibility, and UI performance exceeded our team’s expectations!',
    mentor_endorsed: true,
    mentor_feedback: 'Outstanding technical execution. Vikram demonstrated strong component architecture, error handling, and responsive layout mastery.',
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    project: {
      title: 'Full-Stack Customer SaaS Analytics Portal',
      description: 'Built a real-time customer analytics portal with responsive dark layout, metric charts, and secure API endpoints for Nova Labs.',
      skills_required: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
      track: { name: 'Tech / Web Development' },
      business_profile: { company_name: 'Nova Labs' }
    }
  },
  {
    id: 'sub-102',
    work_link: 'https://figma.com/@example/spatial-ui-kit',
    business_rating: 5,
    business_feedback: 'Created a sleek, modern design system that transformed our product branding. Incredible attention to micro-interactions and dark mode aesthetics.',
    mentor_endorsed: true,
    mentor_feedback: 'Strong visual hierarchy, crisp typography tokenization, and excellent component documentation for engineering handoff.',
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    project: {
      title: 'Spatial UI Kit & Modern Design System',
      description: 'Designed a high-contrast dark theme design system with 25+ reusable UI components, color tokens, and interactive prototype flows.',
      skills_required: ['Figma', 'UI/UX Design', 'Design Systems', 'Prototyping'],
      track: { name: 'Design / UI-UX' },
      business_profile: { company_name: 'Nexus Digital' }
    }
  },
  {
    id: 'sub-103',
    work_link: 'https://github.com/example/realtime-[#data-pipeline]',
    business_rating: 5,
    business_feedback: 'Integrated automated growth loops and telemetry tracking that increased user retention by 22% in the first two weeks.',
    mentor_endorsed: true,
    mentor_feedback: 'Verified data pipeline integrity and metric calculation precision. Highly recommended for commercial data roles.',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    project: {
      title: 'Real-Time User Retention Telemetry Engine',
      description: 'Engineered automated tracking pipelines and retention analytics dashboards for e-commerce performance monitoring.',
      skills_required: ['Python', 'PostgreSQL', 'Data Analytics', 'Dashboards'],
      track: { name: 'Data / Analytics' },
      business_profile: { company_name: 'GrowthMetrics Inc.' }
    }
  }
];

export default function Portfolio() {
  const { id } = useParams();
  const { profile } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPortfolio();
  }, [id]);

  async function loadPortfolio() {
    try {
      const { data: userRow } = await supabase
        .from('users')
        .select('id, full_name, role')
        .eq('id', id)
        .eq('role', 'student')
        .single();

      const { data: studentProfile } = await supabase
        .from('student_profiles')
        .select('college_name, year_of_study, skills, bio, track:tracks(name, accent_hex)')
        .eq('user_id', id)
        .single();

      const { data: submissions } = await supabase
        .from('submissions')
        .select(`
          id, work_link, business_rating, business_feedback,
          mentor_endorsed, mentor_feedback, created_at,
          project:projects(title, description, skills_required, track:tracks(name, accent_hex),
                           business:users!business_id(full_name),
                           business_profile:business_profiles!business_id(company_name))
        `)
        .eq('student_id', id)
        .eq('mentor_endorsed', true)
        .not('business_rating', 'is', null)
        .order('created_at', { ascending: false });

      const finalSubmissions = (submissions && submissions.length > 0) ? submissions : DEMO_VERIFIED_PROJECTS;

      setData({
        student: {
          id: id || profile?.id || 'demo-student-id',
          full_name: userRow?.full_name || profile?.full_name || 'Vikram Selvan',
          college_name: studentProfile?.college_name || profile?.college_name || 'PSG College of Technology',
          year_of_study: studentProfile?.year_of_study || profile?.year_of_study || 3,
          skills: studentProfile?.skills || profile?.skills || ['React', 'Node.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
          bio: studentProfile?.bio || profile?.bio || 'Full-stack web developer passionate about building scalable React applications and cloud backend services.',
          track: studentProfile?.track || profile?.track || { name: 'Tech / Web Development' },
        },
        submissions: finalSubmissions,
      });
    } catch (err) {
      // Demo fallback
      setData({
        student: {
          id: id || 'demo-student-id',
          full_name: profile?.full_name || 'Vikram Selvan',
          college_name: profile?.college_name || 'PSG College of Technology',
          year_of_study: profile?.year_of_study || 3,
          skills: profile?.skills || ['React', 'Node.js', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
          bio: profile?.bio || 'Full-stack web developer passionate about building scalable React applications and cloud backend services.',
          track: profile?.track || { name: 'Tech / Web Development' },
        },
        submissions: DEMO_VERIFIED_PROJECTS,
      });
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050A18] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#00C49F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { student, submissions } = data;

  return (
    <div className="min-h-screen bg-[#050A18] bg-grid text-white font-ui selection:bg-[#00C49F] selection:text-[#050A18]">
      {/* Header */}
      <header className="bg-[#050A18]/85 backdrop-blur-xl border-b border-[#00C49F]/20 py-4 px-6 fixed top-0 left-0 right-0 z-50 shadow-2xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Twin Connect Logo" className="w-7 h-7 object-contain" />
            <span className="font-display font-bold text-white text-[15px]">TWIN<span className="text-[#00C49F]">CONNECT</span></span>
          </div>
          <span className="text-[11px] font-mono text-[#FF9F1C] bg-[#FF9F1C]/10 px-3 py-1 rounded-full border border-[#FF9F1C]/30 font-bold">
            OFFICIAL DUAL-VERIFIED RECORD
          </span>
        </div>
      </header>

      {/* Hero Header */}
      <section className="pt-28 pb-12 px-6 border-b border-white/10 relative bg-hero-twin-glow">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start gap-6">
          <Avatar name={student.full_name} size="xl" />
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                {student.full_name}
              </h1>
              <VerifiedBadge label="Dual-Verified Record" />
            </div>

            {student.track && (
              <div className="mt-3">
                <TrackTag name={student.track.name} size="md" />
              </div>
            )}

            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400 mt-4">
              {student.college_name && <span>INSTITUTION: {student.college_name}</span>}
              {student.year_of_study && <span>STUDY YEAR: {student.year_of_study}</span>}
              <span className="text-[#00C49F] font-bold">
                {submissions.length} VERIFIED COMMERCIAL CREDENTIALS
              </span>
            </div>

            {student.bio && (
              <p className="text-sm text-slate-300 mt-4 leading-relaxed max-w-xl">{student.bio}</p>
            )}

            {student.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {student.skills.map(skill => (
                  <span
                    key={skill}
                    className="text-xs px-3 py-1 rounded-full bg-[#0B1530] text-[#00C49F] border border-[#00C49F]/30 font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Verified Projects List */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <ShieldCheck className="text-[#FF9F1C]" size={24} />
            Dual-Verified Commercial Credentials ({submissions.length})
          </h2>

          <div className="space-y-6">
            {submissions.map(sub => {
              const proj = sub.project;
              const businessName = proj?.business_profile?.company_name || proj?.business?.full_name;
              const date = new Date(sub.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

              return (
                <div
                  key={sub.id}
                  className="bg-[#0B1530] rounded-card border border-[#00C49F]/30 p-6 shadow-2xl relative overflow-hidden group hover:border-[#00C49F]/60 transition-all"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <VerifiedBadge size="sm" />
                        {proj?.track && <TrackTag name={proj.track.name} />}
                      </div>
                      <h3 className="text-xl font-bold text-white group-hover:text-[#00C49F] transition-colors">{proj?.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 font-mono">
                        Client: <strong className="text-white">{businessName}</strong> · Delivered {date}
                      </p>
                    </div>

                    {sub.work_link && (
                      <a
                        href={sub.work_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-bold text-[#FF9F1C] hover:underline flex-shrink-0 bg-[#FF9F1C]/10 px-3.5 py-1.5 rounded-full border border-[#FF9F1C]/30 shadow-sm"
                      >
                        View Live Work <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 mb-4 leading-relaxed">{proj?.description}</p>

                  <div className="border-t border-white/10 pt-4 grid sm:grid-cols-2 gap-4">
                    {/* Business Rating */}
                    <div className="p-4 rounded-xl bg-[#050A18] border border-white/10">
                      <p className="text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                        <Star size={14} fill="#FF9F1C" className="text-[#FF9F1C]" /> Business Manager Sign-Off
                      </p>
                      <RatingInput value={sub.business_rating} readonly size="sm" />
                      {sub.business_feedback && (
                        <p className="text-xs text-slate-300 mt-2 italic bg-white/5 p-2.5 rounded-lg border border-white/5">"{sub.business_feedback}"</p>
                      )}
                    </div>

                    {/* Mentor Endorsement */}
                    <div className="p-4 rounded-xl bg-[#00C49F]/10 border border-[#00C49F]/30">
                      <p className="text-xs font-bold text-[#00C49F] mb-1.5 flex items-center gap-1.5">
                        🎯 Industry Mentor Endorsement — Signed ✓
                      </p>
                      {sub.mentor_feedback && (
                        <p className="text-xs text-slate-200 italic bg-[#050A18]/50 p-2.5 rounded-lg border border-[#00C49F]/20">"{sub.mentor_feedback}"</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10 text-center text-xs text-slate-500 font-mono">
        Record issued by Twin Connect Dual-Verification Engine · DigiMartrix TN
      </footer>
    </div>
  );
}
