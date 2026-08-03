// OnboardingSurveyModal — Enterprise MNC skill assessment survey (Clean corporate styling, 0 AI-pattern glows)
import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, ChevronLeft, BookOpen, Target, GraduationCap, Code2, Layers } from 'lucide-react';
import Button from './Button';

const TRACK_OPTIONS = [
  { id: 'tech', name: 'Tech / Web Development', icon: Code2, desc: 'Frontend, backend, APIs, system architecture & web apps', accent: '#3B82F6' },
  { id: 'design', name: 'Design / UI-UX', icon: Layers, desc: 'Figma, UI systems, user research, wireframing & prototyping', accent: '#10B981' },
  { id: 'data', name: 'Data / Analytics', icon: BookOpen, desc: 'SQL, Python, data pipelines, analytics & telemetry dashboards', accent: '#2563EB' },
  { id: 'product', name: 'Product & Business Management', icon: Target, desc: 'Roadmaps, feature specs, metric tracking & agile delivery', accent: '#0EA5E9' },
];

const COMMON_SKILLS = [
  'React', 'Node.js', 'JavaScript', 'TypeScript', 'Python', 'Figma',
  'HTML/CSS', 'Tailwind CSS', 'SQL', 'PostgreSQL', 'Git & GitHub',
  'REST APIs', 'UI/UX Design', 'Data Analytics', 'C++', 'Java'
];

const TARGET_SKILLS = [
  'System Design', 'Cloud Deployments (AWS/Vercel)', 'Microservices Architecture',
  'Advanced React & Performance', 'Design Systems Tokenization',
  'Machine Learning Data Pipelines', 'API Security & OAuth', 'Agile Product Delivery'
];

export default function OnboardingSurveyModal({ isOpen, onComplete, initialName = '' }) {
  if (!isOpen) return null;

  const [step, setStep] = useState(1);
  const [selectedTrack, setSelectedTrack] = useState('Tech / Web Development');
  const [currentSkills, setCurrentSkills] = useState(['React', 'JavaScript']);
  const [skillsToImprove, setSkillsToImprove] = useState(['System Design', 'Cloud Deployments (AWS/Vercel)']);
  const [customCurrentSkill, setCustomCurrentSkill] = useState('');
  const [customTargetSkill, setCustomTargetSkill] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('3rd Year');
  const [bio, setBio] = useState('');

  const toggleSkill = (skill, list, setList) => {
    if (list.includes(skill)) {
      setList(list.filter(s => s !== skill));
    } else {
      setList([...list, skill]);
    }
  };

  const addCustomSkill = (val, setVal, list, setList) => {
    if (!val.trim()) return;
    if (!list.includes(val.trim())) {
      setList([...list, val.trim()]);
    }
    setVal('');
  };

  const handleFinish = () => {
    const surveyData = {
      track: { name: selectedTrack },
      skills: currentSkills,
      skills_to_improve: skillsToImprove,
      college_name: collegeName || 'University / Institution',
      year_of_study: yearOfStudy,
      bio: bio || 'Motivated talent building dual-verified commercial project portfolio.',
      has_completed_onboarding: true,
    };
    onComplete(surveyData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-ui">
      <div className="relative w-full max-w-2xl bg-[#090D16] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Modal Header — Corporate MNC styling */}
        <div className="p-6 bg-[#0F172A] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
              <Target size={18} />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold text-[#3B82F6] uppercase tracking-widest">ONBOARDING SURVEY · STEP {step} OF 4</p>
              <h2 className="text-base font-bold text-white tracking-tight">Setup Talent Skill Profile</h2>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-slate-300 bg-white/5 px-3 py-1 rounded-full border border-white/10">
            {step === 1 && '1. Primary Track'}
            {step === 2 && '2. Current Skills'}
            {step === 3 && '3. Learning Goals'}
            {step === 4 && '4. Background'}
          </span>
        </div>

        {/* Solid Corporate Progress Bar */}
        <div className="w-full bg-white/5 h-1">
          <div
            className="bg-[#3B82F6] h-1 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* ── STEP 1: TRACK SELECTION ── */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-base font-bold text-white mb-1">What is your primary field of focus?</h3>
                <p className="text-xs text-slate-400">Select your specialization track for real company projects & mentor matching.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TRACK_OPTIONS.map(tr => {
                  const Icon = tr.icon;
                  const isSelected = selectedTrack === tr.name;
                  return (
                    <div
                      key={tr.id}
                      onClick={() => setSelectedTrack(tr.name)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between
                        ${isSelected
                          ? 'bg-[#0F172A] border-[#3B82F6] shadow-md'
                          : 'bg-[#0F172A]/60 border-white/10 hover:border-white/20'}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white border border-white/5">
                          <Icon size={17} style={{ color: tr.accent }} />
                        </span>
                        {isSelected && <CheckCircle2 size={18} className="text-[#3B82F6]" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white mb-1">{tr.name}</p>
                        <p className="text-[11px] text-slate-400 leading-snug">{tr.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── STEP 2: WHAT YOU KNOW (CURRENT SKILLS) ── */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-base font-bold text-white mb-1">What skills do you currently possess?</h3>
                <p className="text-xs text-slate-400">Select what you know to help companies evaluate your project readiness.</p>
              </div>

              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
                {COMMON_SKILLS.map(sk => {
                  const active = currentSkills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleSkill(sk, currentSkills, setCurrentSkills)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border flex items-center gap-1.5
                        ${active
                          ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40'
                          : 'bg-[#0F172A] text-slate-400 border-white/10 hover:border-white/20'}`}
                    >
                      {active && <CheckCircle2 size={13} />}
                      {sk}
                    </button>
                  );
                })}
              </div>

              {/* Add custom skill */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Type another skill (e.g. Next.js, Docker)..."
                  value={customCurrentSkill}
                  onChange={e => setCustomCurrentSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill(customCurrentSkill, setCustomCurrentSkill, currentSkills, setCurrentSkills))}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-[#0F172A] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addCustomSkill(customCurrentSkill, setCustomCurrentSkill, currentSkills, setCurrentSkills)}
                >
                  + Add
                </Button>
              </div>

              <div className="pt-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Selected Skills ({currentSkills.length}):</p>
                <div className="flex flex-wrap gap-1.5">
                  {currentSkills.map(sk => (
                    <span key={sk} className="text-[11px] text-white bg-[#3B82F6]/15 border border-[#3B82F6]/30 px-2.5 py-1 rounded-md flex items-center gap-1">
                      {sk}
                      <button type="button" onClick={() => toggleSkill(sk, currentSkills, setCurrentSkills)} className="text-slate-400 hover:text-white ml-0.5">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 3: WHAT TO IMPROVE (TARGET SKILLS) ── */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-base font-bold text-white mb-1">What skills do you want to learn & improve?</h3>
                <p className="text-xs text-slate-400">Our engine matches projects and mentors based on your targeted learning areas.</p>
              </div>

              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
                {TARGET_SKILLS.map(sk => {
                  const active = skillsToImprove.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleSkill(sk, skillsToImprove, setSkillsToImprove)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border flex items-center gap-1.5
                        ${active
                          ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/40'
                          : 'bg-[#0F172A] text-slate-400 border-white/10 hover:border-white/20'}`}
                    >
                      {active && <CheckCircle2 size={13} />}
                      {sk}
                    </button>
                  );
                })}
              </div>

              {/* Add custom target skill */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add target skill (e.g. GraphQL, Kubernetes)..."
                  value={customTargetSkill}
                  onChange={e => setCustomTargetSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSkill(customTargetSkill, setCustomTargetSkill, skillsToImprove, setSkillsToImprove))}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-[#0F172A] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addCustomSkill(customTargetSkill, setCustomTargetSkill, skillsToImprove, setSkillsToImprove)}
                >
                  + Add
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP 4: BACKGROUND & BIO ── */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-base font-bold text-white mb-1">Tell us about your background</h3>
                <p className="text-xs text-slate-400">Companies and industry mentors view this on your verified talent profile.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">College / University Name</label>
                  <input
                    type="text"
                    placeholder="e.g. PSG College of Technology, Anna University..."
                    value={collegeName}
                    onChange={e => setCollegeName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#0F172A] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Year of Study / Status</label>
                  <select
                    value={yearOfStudy}
                    onChange={e => setYearOfStudy(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#0F172A] border border-white/10 text-white text-xs focus:outline-none focus:border-[#3B82F6]"
                  >
                    <option value="1st Year">1st Year Undergraduate</option>
                    <option value="2nd Year">2nd Year Undergraduate</option>
                    <option value="3rd Year">3rd Year Undergraduate</option>
                    <option value="4th Year">4th Year / Final Year</option>
                    <option value="Postgraduate">Postgraduate / Master's</option>
                    <option value="Recent Graduate">Recent Graduate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Short Professional Bio</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your career goals and what projects you want to build..."
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#0F172A] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="p-5 bg-[#0F172A] border-t border-white/10 flex items-center justify-between">
          {step > 1 ? (
            <Button variant="ghost" size="sm" onClick={() => setStep(s => s - 1)} icon={<ChevronLeft size={16} />}>
              Back
            </Button>
          ) : <div />}

          {step < 4 ? (
            <Button variant="primary" size="sm" onClick={() => setStep(s => s + 1)} icon={<ChevronRight size={16} />}>
              Next Step →
            </Button>
          ) : (
            <Button variant="success" size="sm" onClick={handleFinish} icon={<CheckCircle2 size={16} />}>
              Complete & Save Profile
            </Button>
          )}
        </div>

      </div>
    </div>
  );
}
