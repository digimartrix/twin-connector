// Public Portfolio Page — Dark glass credential showcase with pre-loaded verified project fallback
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Star, ExternalLink, Sparkles, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import VerifiedBadge from '../components/VerifiedBadge';
import TrackTag from '../components/TrackTag';
import Avatar from '../components/Avatar';
import RatingInput from '../components/RatingInput';



export default function Portfolio() {
  const { id } = useParams();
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

      const finalSubmissions = (submissions && submissions.length > 0) ? submissions : [];

      // Never mix the viewer's own profile into someone else's portfolio URL
      setData({
        student: {
          id: id,
          full_name: userRow?.full_name || 'Unknown Student',
          college_name: studentProfile?.college_name || 'Unknown College',
          year_of_study: studentProfile?.year_of_study || '',
          skills: studentProfile?.skills || [],
          bio: studentProfile?.bio || '',
          track: studentProfile?.track || { name: 'Unassigned Track' },
        },
        submissions: finalSubmissions,
      });
    } catch (err) {
      console.error('Failed to load portfolio:', err);
      // Removed demo fallback
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060911] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#00C49F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#060911] flex flex-col items-center justify-center text-white p-8 text-center">
        <h1 className="text-2xl font-bold mb-2">Portfolio Not Found</h1>
        <p className="text-sm text-slate-400">This record doesn't exist or couldn't be loaded.</p>
      </div>
    );
  }

  const { student, submissions } = data;
  const hasCredentials = submissions.length > 0;

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui selection:bg-[#00C49F] selection:text-[#060911]">
      {/* Header */}
      <header className="bg-[#060911]/85 backdrop-blur-xl border-b border-[#00C49F]/20 py-4 px-6 fixed top-0 left-0 right-0 z-50 shadow-2xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Twin Connect Logo" className="w-7 h-7 object-contain" />
            <span className="font-display font-bold text-white text-[15px]">TWIN<span className="text-[#00C49F]">CONNECT</span></span>
          </div>
          {hasCredentials && (
            <span className="text-[11px] font-mono text-[#FF9F1C] bg-[#FF9F1C]/10 px-3 py-1 rounded-full border border-[#FF9F1C]/30 font-bold">
              OFFICIAL DUAL-VERIFIED RECORD
            </span>
          )}
        </div>
      </header>

      {/* Hero Header */}
      <section className="pt-28 pb-12 px-6 border-b border-white/10 relative bg-radial-spotlight">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start gap-6">
          <Avatar name={student.full_name} size="xl" />
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                {student.full_name}
              </h1>
              {hasCredentials && <VerifiedBadge label="Dual-Verified Record" />}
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
                    className="text-xs px-3 py-1 rounded-full bg-[#0C1220] text-[#00C49F] border border-[#00C49F]/30 font-semibold"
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

          {!hasCredentials && (
            <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
              <ShieldCheck size={40} className="text-slate-600 mx-auto mb-3" />
              <p className="text-white font-bold">No verified credentials yet</p>
              <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto leading-relaxed">
                This student hasn't completed the dual-verification journey: get matched with a mentor,
                deliver a real company project, earn the business rating and the mentor endorsement.
              </p>
            </div>
          )}

          <div className="space-y-6">
            {submissions.map(sub => {
              const proj = sub.project;
              const businessName = proj?.business_profile?.company_name || proj?.business?.full_name;
              const date = new Date(sub.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

              return (
                <div
                  key={sub.id}
                  className="bg-[#0C1220] rounded-card border border-[#00C49F]/30 p-6 shadow-2xl relative overflow-hidden group hover:border-[#00C49F]/60 transition-all"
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
                    <div className="p-4 rounded-xl bg-[#060911] border border-white/10">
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
                        <p className="text-xs text-slate-200 italic bg-[#060911]/50 p-2.5 rounded-lg border border-[#00C49F]/20">"{sub.mentor_feedback}"</p>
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
