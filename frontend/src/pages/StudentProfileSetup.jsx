// Student Profile Setup — Sleek dark form
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', '6th Year (Integrated)'];

export default function StudentProfileSetup() {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();

  const [college,  setCollege]  = useState('');
  const [year,     setYear]     = useState('');
  const [bio,      setBio]      = useState('');
  const [skills,   setSkills]   = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  function addSkill() {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s]);
      setSkillInput('');
    }
  }

  function removeSkill(s) {
    setSkills(prev => prev.filter(x => x !== s));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Single write path: persists to Supabase AND refreshes local auth state
      await updateProfile({
        college_name:  college,
        year_of_study: YEARS.indexOf(year) + 1,
        bio,
        skills,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070A11] bg-grid flex flex-col items-center justify-center px-4 py-12 text-white">
      <div className="w-full max-w-lg animate-fade-in">
        <div className="text-center mb-8">
          <span className="text-[11px] font-mono font-semibold text-[#F5A623] bg-[#F5A623]/10 border border-[#F5A623]/30 px-3 py-1 rounded-full uppercase tracking-wider">
            STEP 2 OF 2
          </span>
          <h1 className="text-2xl font-bold text-white mt-3 mb-1">Complete Student Profile</h1>
          <p className="text-slate-400 text-sm">Takes less than 60 seconds to personalize your portfolio.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#0E1422] rounded-card border border-white/15 p-8 space-y-5 shadow-2xl">
          {/* College */}
          <div>
            <label htmlFor="setup-college" className="text-[13px] font-medium text-slate-300 block mb-1.5">
              College / University *
            </label>
            <input
              id="setup-college"
              type="text"
              required
              value={college}
              onChange={e => setCollege(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623] text-[14px]"
              placeholder="PSG College of Technology"
            />
          </div>

          {/* Year */}
          <div>
            <label htmlFor="setup-year" className="text-[13px] font-medium text-slate-300 block mb-1.5">
              Year of Study *
            </label>
            <select
              id="setup-year"
              required
              value={year}
              onChange={e => setYear(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-[#0E1422] border border-white/10 text-white focus:outline-none focus:border-[#F5A623] text-[14px]"
            >
              <option value="">Select year</option>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Skills */}
          <div>
            <label htmlFor="setup-skill" className="text-[13px] font-medium text-slate-300 block mb-1.5">
              Skills & Tech Stack
            </label>
            <div className="flex gap-2 mb-2">
              <input
                id="setup-skill"
                type="text"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#F5A623] text-[14px]"
                placeholder="React, Figma, Python..."
              />
              <Button type="button" size="sm" variant="secondary" onClick={addSkill} icon={<Plus size={14} />}>
                Add
              </Button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 text-[12px] px-3 py-1 rounded-full bg-[#F5A623]/10 text-[#F5A623] border border-[#F5A623]/30 font-medium"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove skill ${skill}`}
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Bio */}
          <div>
            <label htmlFor="setup-bio" className="text-[13px] font-medium text-slate-300 block mb-1.5">
              Short Professional Bio
            </label>
            <textarea
              id="setup-bio"
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              maxLength={300}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 resize-none focus:outline-none focus:border-[#F5A623] text-[14px]"
              placeholder="What are you building toward?"
            />
          </div>

          {error && (
            <p className="text-[12px] text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" loading={loading} size="lg">
            Complete Setup & Launch Dashboard →
          </Button>
          <button
            type="button"
            onClick={() => navigate('/onboarding/track')}
            className="w-full text-center text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            ← Back to track selection
          </button>
        </form>
      </div>
    </div>
  );
}
