// Submission Review — Dark dual sign-off review portal
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ExternalLink, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Button from '../components/Button';
import RatingInput from '../components/RatingInput';
import SubmissionStatusBadge, { getSubmissionStatus } from '../components/SubmissionStatusBadge';
import Avatar from '../components/Avatar';
import OfflineBanner from '../components/OfflineBanner';

export default function SubmissionReview() {
  const { id } = useParams();
  const { user } = useAuth();

  const [submission, setSubmission] = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [rating,     setRating]     = useState(0);
  const [feedback,   setFeedback]   = useState('');
  const [endorsed,   setEndorsed]   = useState(false);
  const [endorseFeedback, setEndorseFeedback] = useState('');
  const [saving,     setSaving]     = useState(false);
  const [saved,      setSaved]      = useState(false);
  const [error,      setError]      = useState('');

  useEffect(() => {
    loadSubmission();
  }, [id]);

  async function loadSubmission() {
    setLoading(true);
    const { data } = await supabase
      .from('submissions')
      .select(`
        *,
        project:projects(id, title, description, skills_required, business_id,
                         track:tracks(name, accent_hex),
                         business:users!business_id(full_name),
                         business_profile:business_profiles!business_id(company_name)),
        student:users!student_id(id, full_name)
      `)
      .eq('id', id)
      .single();
    setSubmission(data);
    if (data) {
      setRating(data.business_rating || 0);
      setFeedback(data.business_feedback || '');
      setEndorsed(data.mentor_endorsed);
      setEndorseFeedback(data.mentor_feedback || '');
    }
    setLoading(false);
  }

  async function handleRate() {
    setError('');
    setSaving(true);
    try {
      await api.post(`/submissions/${id}/rate`, { rating, feedback });
      setSaved(true);
      await loadSubmission();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleEndorse() {
    setError('');
    setSaving(true);
    try {
      await api.post(`/submissions/${id}/endorse`, { feedback: endorseFeedback });
      setSaved(true);
      await loadSubmission();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A11]">
        <Navbar />
        <div className="flex pt-16"><SidebarNav />
          <main className="flex-1 lg:ml-60 px-6 py-8">
            <div className="max-w-2xl space-y-4">
              <div className="h-8 bg-[#0E1422] rounded-card animate-pulse w-2/3" />
              <div className="h-48 bg-[#0E1422] rounded-card animate-pulse" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!submission) return null;

  const isBusiness = user?.role === 'business';
  const isMentor   = user?.role === 'mentor';

  return (
    <div className="min-h-screen bg-[#070A11] bg-grid text-white">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-3xl">
          <div className="animate-fade-in">
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-6">
              <ArrowLeft size={14} /> Back to dashboard
            </Link>

            <div className="mb-6">
              <SubmissionStatusBadge submission={submission} />
            </div>

            <div className="bg-[#0E1422] rounded-card border border-white/10 p-6 mb-6">
              <h1 className="text-2xl font-bold text-white mb-2">{submission.project?.title}</h1>
              <p className="text-xs font-mono text-slate-400 mb-6">
                CLIENT: {submission.project?.business_profile?.company_name || submission.project?.business?.full_name}
              </p>

              {/* Student */}
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/10">
                <Avatar name={submission.student?.full_name} size="md" />
                <div>
                  <p className="text-sm font-bold text-white">{submission.student?.full_name}</p>
                  <Link
                    to={`/portfolio/${submission.student?.id}`}
                    target="_blank"
                    className="text-xs text-[#3B82F6] hover:underline"
                  >
                    View Public Portfolio Record →
                  </Link>
                </div>
              </div>

              {/* Work link */}
              {submission.work_link && (
                <div>
                  <p className="text-xs font-mono text-slate-400 mb-2">SUBMITTED WORK DELIVERABLE LINK</p>
                  <a
                    href={submission.work_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-[#F5A623] hover:underline bg-[#F5A623]/10 px-4 py-2 rounded-lg border border-[#F5A623]/30"
                  >
                    <ExternalLink size={15} />
                    {submission.work_link}
                  </a>
                </div>
              )}
            </div>

            {/* Business Rating Panel */}
            {isBusiness && (
              <div className="bg-[#0E1422] rounded-card border border-white/10 p-6 mb-6">
                <h2 className="text-lg font-bold text-white mb-4">Business Quality Rating</h2>

                {submission.business_rating ? (
                  <div>
                    <RatingInput value={submission.business_rating} readonly />
                    {submission.business_feedback && (
                      <p className="text-sm text-slate-300 mt-3 italic bg-white/5 p-3 rounded-lg">"{submission.business_feedback}"</p>
                    )}
                    <p className="text-xs text-[#10B981] mt-3 font-semibold">✓ Business Sign-Off Recorded.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-slate-400 mb-3">Rate the quality of the delivered work (1–5 stars):</p>
                      <RatingInput value={rating} onChange={setRating} />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1.5">Feedback Note</label>
                      <textarea
                        value={feedback}
                        onChange={e => setFeedback(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623] text-sm"
                        placeholder="Feedback on quality, communication, and execution..."
                      />
                    </div>
                    {error && <p className="text-xs text-red-400">{error}</p>}
                    <Button onClick={handleRate} loading={saving} disabled={!rating}>
                      Submit Official Business Sign-Off
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Mentor Endorse Panel */}
            {isMentor && (
              <div className="bg-[#0E1422] rounded-card border border-white/10 p-6">
                <h2 className="text-lg font-bold text-white mb-4">Mentor Verification Endorsement</h2>

                {!submission.business_rating && (
                  <div className="bg-white/5 rounded-lg p-4 mb-4 text-xs text-slate-400">
                    ⏳ Awaiting business quality rating sign-off first before mentor endorsement.
                  </div>
                )}

                {submission.mentor_endorsed ? (
                  <div>
                    <p className="text-sm text-[#10B981] font-bold mb-2">✓ Mentor Endorsement Signed.</p>
                    {submission.mentor_feedback && (
                      <p className="text-sm text-slate-300 italic bg-white/5 p-3 rounded-lg">"{submission.mentor_feedback}"</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1.5">
                        Endorsement Note (Appears on Student's Public Verified Record)
                      </label>
                      <textarea
                        value={endorseFeedback}
                        onChange={e => setEndorseFeedback(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623] text-sm"
                        placeholder="In 1–2 sentences, endorse this deliverable for the student's portfolio..."
                      />
                    </div>
                    {error && <p className="text-xs text-red-400">{error}</p>}
                    {saved && <p className="text-xs text-[#10B981]">✓ Endorsed! Added to student's dual-verified portfolio.</p>}
                    <Button
                      onClick={handleEndorse}
                      loading={saving}
                      disabled={!submission.business_rating}
                      variant="teal"
                    >
                      Endorse & Publish to Portfolio
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
