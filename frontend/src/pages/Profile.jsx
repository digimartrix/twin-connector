// Profile.jsx — Enterprise-Grade Profile Center with Photo Upload & Full Responsive Layout
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  User, Mail, Phone, GraduationCap, Building2, Briefcase,
  ShieldCheck, Sparkles, Plus, X, Save, ArrowLeft, Camera,
  Globe, MapPin, Eye, EyeOff, CheckCircle2, Lock,
  GitBranch, ExternalLink, RotateCcw
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Button from '../components/Button';
import OfflineBanner from '../components/OfflineBanner';

/* ── Avatar Presets (Unsplash hi-res headshots) ──────────────────────── */
const AVATAR_PRESETS = [
  { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256', label: 'Male A' },
  { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256', label: 'Female A' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256', label: 'Male B' },
  { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256', label: 'Female B' },
];

/* ── Role colour accents ─────────────────────────────────────────────── */
const ROLE_META = {
  student:  { color: '#3B82F6', label: 'Student',  bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.30)' },
  mentor:   { color: '#10B981', label: 'Mentor',   bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.30)' },
  business: { color: '#2563EB', label: 'Business', bg: 'rgba(37,99,235,0.12)',  border: 'rgba(37,99,235,0.30)' },
  admin:    { color: '#0EA5E9', label: 'Admin',    bg: 'rgba(14,165,233,0.12)', border: 'rgba(14,165,233,0.30)' },
};

/* ── Reusable Field Components ───────────────────────────────────────── */
function FieldLabel({ children }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1.5">
      {children}
    </label>
  );
}

function Input({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-3 rounded-xl bg-[#0C1222] border border-white/10 text-white text-sm
        placeholder-slate-600 focus:outline-none focus:border-[#3B82F6]/60 focus:ring-1 focus:ring-[#3B82F6]/20
        disabled:opacity-40 disabled:cursor-not-allowed transition-all ${className}`}
    />
  );
}

function Select({ children, className = '', ...props }) {
  return (
    <select
      {...props}
      className={`w-full px-4 py-3 rounded-xl bg-[#0C1222] border border-white/10 text-white text-sm
        focus:outline-none focus:border-[#3B82F6]/60 focus:ring-1 focus:ring-[#3B82F6]/20 transition-all ${className}`}
    >
      {children}
    </select>
  );
}

function Textarea({ className = '', ...props }) {
  return (
    <textarea
      {...props}
      className={`w-full px-4 py-3 rounded-xl bg-[#0C1222] border border-white/10 text-white text-sm
        placeholder-slate-600 resize-none focus:outline-none focus:border-[#3B82F6]/60 focus:ring-1 focus:ring-[#3B82F6]/20 transition-all ${className}`}
    />
  );
}

function SectionCard({ icon, title, accent = '#3B82F6', children }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-[#0A101F] overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-white/8">
        <span style={{ color: accent }} className="flex-shrink-0">{icon}</span>
        <h2 className="text-sm font-bold text-white tracking-tight">{title}</h2>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  );
}

function Grid2({ children }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>;
}

/* ──────────────────────────────────────────────────────────────────────
   Main Component
─────────────────────────────────────────────────────────────────────── */
export default function Profile() {
  const { user, profile, updateProfile, signOut } = useAuth();
  const role = user?.role || 'student';
  const roleMeta = ROLE_META[role] || ROLE_META.student;
  const fileRef = useRef(null);

  /* ── State ── */
  const [avatarUrl, setAvatarUrl]     = useState(profile?.avatar_url || user?.avatar_url || '');
  const [fullName,  setFullName]      = useState(profile?.full_name || user?.full_name || '');
  const [email]                       = useState(profile?.email || user?.email || '');
  const [phone,     setPhone]         = useState(profile?.phone || user?.phone || '');
  const [location,  setLocation]      = useState(profile?.location || '');

  // Student
  const [college,   setCollege]       = useState(profile?.college_name || '');
  const [year,      setYear]          = useState(profile?.year_of_study || 1);
  const [bio,       setBio]           = useState(profile?.bio || '');
  const [skills,    setSkills]        = useState(profile?.skills || []);
  const [newSkill,  setNewSkill]      = useState('');
  const [github,    setGithub]        = useState(profile?.github_url || '');
  const [portfolio, setPortfolio]     = useState(profile?.portfolio_url || '');

  // Mentor
  const [company,      setCompany]      = useState(profile?.company || '');
  const [designation,  setDesignation]  = useState(profile?.designation || '');
  const [yearsExp,     setYearsExp]     = useState(profile?.years_experience || 0);
  const [linkedin,     setLinkedin]     = useState(profile?.linkedin_url || '');
  const [availability, setAvailability] = useState(profile?.availability_hours || '');
  const [maxStudents,  setMaxStudents]  = useState(profile?.max_students ?? 5);

  // Business
  const [companyName, setCompanyName]   = useState(profile?.company_name || '');
  const [industry,    setIndustry]      = useState(profile?.industry || '');
  const [companySize, setCompanySize]   = useState(profile?.company_size || '');
  const [website,     setWebsite]       = useState(profile?.website || '');
  const [gstin,       setGstin]         = useState(profile?.gstin || '');

  // Security
  const [oldPass,   setOldPass]         = useState('');
  const [newPass,   setNewPass]         = useState('');
  const [showPass,  setShowPass]        = useState(false);
  const [passSaved, setPassSaved]       = useState(false);
  const [passError, setPassError]       = useState('');

  const [saved,     setSaved]           = useState(false);
  const [saveError, setSaveError]       = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || user?.full_name || '');
      setPhone(profile.phone || user?.phone || '');
      setAvatarUrl(profile.avatar_url || user?.avatar_url || '');
      if (profile.college_name)  setCollege(profile.college_name);
      if (profile.bio)           setBio(profile.bio);
      if (profile.skills)        setSkills(profile.skills);
      if (profile.company)       setCompany(profile.company);
      if (profile.designation)   setDesignation(profile.designation);
      if (profile.company_name)  setCompanyName(profile.company_name);
      if (profile.industry)      setIndustry(profile.industry);
    }
  }, [profile, user]);

  /* ── Handlers ── */
  async function persistAvatar(url) {
    setAvatarUrl(url);
    setSaveError('');
    try {
      await updateProfile({ avatar_url: url });
      showSaved();
    } catch (err) {
      setSaveError(err.message || 'Could not save photo. Please try again.');
    }
  }

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      persistAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handlePreset(url) {
    persistAvatar(url);
  }

  function handleRemovePhoto() {
    persistAvatar('');
  }

  function handleAddSkill() {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) { setSkills([...skills, s]); setNewSkill(''); }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaveError('');
    let data = { full_name: fullName, phone, location, avatar_url: avatarUrl };
    if (role === 'student')  data = { ...data, college_name: college, year_of_study: +year, bio, skills, github_url: github, portfolio_url: portfolio };
    if (role === 'mentor')   data = { ...data, company, designation, years_experience: +yearsExp, linkedin_url: linkedin, availability_hours: availability, max_students: Math.max(1, Math.min(20, +maxStudents || 5)) };
    if (role === 'business') data = { ...data, company_name: companyName, industry, company_size: companySize, website, gstin };
    try {
      await updateProfile(data);
      showSaved();
    } catch (err) {
      setSaveError(err.message || 'Could not save profile. Please try again.');
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    setPassError('');
    if (!user?.email) {
      setPassError('You must be signed in to change your password.');
      return;
    }
    if (!oldPass) {
      setPassError('Enter your current password.');
      return;
    }
    if (!newPass || newPass.length < 8) {
      setPassError('New password must be at least 8 characters.');
      return;
    }
    try {
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: oldPass,
      });
      if (verifyError) {
        setPassError('Current password is incorrect.');
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password: newPass });
      if (updateError) throw updateError;
      setPassSaved(true);
      setOldPass(''); setNewPass('');
      setTimeout(() => setPassSaved(false), 3500);
    } catch (err) {
      setPassError(err.message || 'Could not update password. Please try again.');
    }
  }

  function showSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  /* ── Derived ── */
  const subtitle = role === 'student'  ? college
    : role === 'mentor'   ? `${designation} · ${company}`
    : role === 'business' ? companyName
    : 'Platform Administration';

  /* ══════════════════════════════════════════════════════════════════ */
  return (
    <div className="min-h-screen text-white font-ui" style={{ background: '#070A14' }}>
      <OfflineBanner />
      <Navbar />

      <div className="flex pt-16">
        <SidebarNav />

        {/* ── Page Content ── */}
        <main className="flex-1 lg:ml-64 min-h-screen">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-28 lg:pb-10 space-y-5">

            {/* ── Breadcrumb ── */}
            <div>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={13} /> Back to Dashboard
              </Link>
            </div>

            {/* ══ Profile Hero Card ══ */}
            <div
              className="rounded-2xl border overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #0D1526 0%, #0A101E 100%)', borderColor: 'rgba(255,255,255,0.08)' }}
            >
              {/* Colour strip */}
              <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${roleMeta.color}, transparent)` }} />

              <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start">

                {/* ── Avatar Upload Block ── */}
                <div className="flex flex-col items-center gap-3 flex-shrink-0">
                  {/* Avatar Circle */}
                  <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={fullName}
                        className="w-24 h-24 rounded-full object-cover ring-4"
                        style={{ ringColor: roleMeta.color + '40' }}
                      />
                    ) : (
                      <div
                        className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-extrabold select-none"
                        style={{
                          background: `linear-gradient(135deg, ${roleMeta.color}22, ${roleMeta.color}08)`,
                          border: `2px solid ${roleMeta.color}30`,
                          color: roleMeta.color,
                        }}
                      >
                        {fullName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'}
                      </div>
                    )}
                    {/* Hover overlay */}
                    <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                      <Camera size={18} className="text-white" />
                      <span className="text-[9px] font-bold text-white uppercase tracking-wider">Change</span>
                    </div>
                  </div>

                  {/* Upload / Remove actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-all cursor-pointer"
                      style={{ color: roleMeta.color, borderColor: roleMeta.border, background: roleMeta.bg }}
                    >
                      Upload Photo
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="text-[11px] font-medium text-slate-500 hover:text-red-400 px-2 py-1.5 rounded-lg border border-white/8 hover:border-red-400/30 transition-all cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />

                  {/* Preset row */}
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">Quick Presets</span>
                    <div className="flex gap-2">
                      {AVATAR_PRESETS.map((p, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handlePreset(p.url)}
                          title={p.label}
                          className="w-8 h-8 rounded-full overflow-hidden border-2 transition-all cursor-pointer hover:scale-110"
                          style={{ borderColor: avatarUrl === p.url ? roleMeta.color : 'rgba(255,255,255,0.12)' }}
                        >
                          <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ── Identity Info ── */}
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-wrap justify-center sm:justify-start">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none">
                      {fullName || 'Your Name'}
                    </h1>
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest self-center"
                      style={{ color: roleMeta.color, background: roleMeta.bg, border: `1px solid ${roleMeta.border}` }}
                    >
                      <ShieldCheck size={11} /> Verified {roleMeta.label}
                    </span>
                  </div>

                  <p className="text-sm text-slate-400 mt-1.5 font-medium truncate">{email}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>

                  <div className="flex flex-wrap gap-4 mt-4 justify-center sm:justify-start">
                    {phone && (
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Phone size={12} className="text-slate-500" /> {phone}
                      </span>
                    )}
                    {location && (
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin size={12} className="text-slate-500" /> {location}
                      </span>
                    )}
                    {role === 'student' && github && (
                      <a href={github} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
                        <GitBranch size={12} className="text-slate-500" /> GitHub
                      </a>
                    )}
                    {role === 'mentor' && linkedin && (
                      <a href={linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
                        <ExternalLink size={12} className="text-slate-500" /> LinkedIn
                      </a>
                    )}
                  </div>

                  {role === 'student' && (
                    <div className="mt-4 flex justify-center sm:justify-start">
                      <Link to={user?.id ? `/portfolio/${user.id}` : '/auth'} target="_blank">
                        <button
                          type="button"
                          className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
                          style={{ background: 'linear-gradient(135deg, #F59E0B, #EF4444)', color: '#fff' }}
                        >
                          <Sparkles size={13} /> View Verified Portfolio →
                        </button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ══ Settings Form ══ */}
            <form onSubmit={handleSave} className="space-y-5">

              {/* ── 1. Personal Contact ── */}
              <SectionCard icon={<User size={16} />} title="Personal & Contact Details" accent="#3B82F6">
                <Grid2>
                  <div>
                    <FieldLabel>Full Name *</FieldLabel>
                    <Input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" />
                  </div>
                  <div>
                    <FieldLabel>Email Address</FieldLabel>
                    <Input disabled value={email} />
                  </div>
                </Grid2>
                <Grid2>
                  <div>
                    <FieldLabel>WhatsApp / Phone</FieldLabel>
                    <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" />
                  </div>
                  <div>
                    <FieldLabel>City / Location</FieldLabel>
                    <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Your city, state" />
                  </div>
                </Grid2>
              </SectionCard>

              {/* ── 2a. Student: Academic + Skills + Links ── */}
              {role === 'student' && (
                <>
                  <SectionCard icon={<GraduationCap size={16} />} title="Academic & Institution Details" accent="#10B981">
                    <Grid2>
                      <div>
                        <FieldLabel>College / Institution</FieldLabel>
                        <Input value={college} onChange={e => setCollege(e.target.value)} placeholder="Your college name" />
                      </div>
                      <div>
                        <FieldLabel>Year of Study</FieldLabel>
                        <Select value={year} onChange={e => setYear(e.target.value)}>
                          <option value={1}>1st Year</option>
                          <option value={2}>2nd Year</option>
                          <option value={3}>3rd Year</option>
                          <option value={4}>4th Year</option>
                          <option value={5}>5th Year</option>
                          <option value={6}>6th Year (Integrated)</option>
                        </Select>
                      </div>
                    </Grid2>
                    <div>
                      <FieldLabel>Professional Bio</FieldLabel>
                      <Textarea rows={3} value={bio} onChange={e => setBio(e.target.value)} placeholder="Write a short professional summary about yourself..." />
                    </div>
                  </SectionCard>

                  <SectionCard icon={<Sparkles size={16} />} title="Technical Skills & Stack" accent="#F59E0B">
                    <div className="flex gap-2">
                      <Input
                        value={newSkill}
                        onChange={e => setNewSkill(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                        placeholder="Add skill (e.g. Next.js, Docker, Python)…"
                        className="flex-1"
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-4 py-3 rounded-xl border cursor-pointer transition-all hover:opacity-90"
                        style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B', borderColor: 'rgba(245,158,11,0.3)' }}
                      >
                        <Plus size={13} /> Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {skills.length === 0 && (
                        <span className="text-xs text-slate-600 italic">No skills added yet. Add your first skill above.</span>
                      )}
                      {skills.map(skill => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full border"
                          style={{ color: '#10B981', background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.25)' }}
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => setSkills(skills.filter(s => s !== skill))}
                            className="opacity-60 hover:opacity-100 hover:text-red-400 transition-all cursor-pointer"
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </SectionCard>

                  <SectionCard icon={<Globe size={16} />} title="Links & Online Presence" accent="#3B82F6">
                    <Grid2>
                      <div>
                        <FieldLabel>GitHub Profile URL</FieldLabel>
                        <Input type="url" value={github} onChange={e => setGithub(e.target.value)} placeholder="https://github.com/username" />
                      </div>
                      <div>
                        <FieldLabel>Personal Portfolio / Website</FieldLabel>
                        <Input type="url" value={portfolio} onChange={e => setPortfolio(e.target.value)} placeholder="https://yoursite.dev" />
                      </div>
                    </Grid2>
                  </SectionCard>
                </>
              )}

              {/* ── 2b. Mentor Fields ── */}
              {role === 'mentor' && (
                <SectionCard icon={<Briefcase size={16} />} title="Industry & Mentorship Profile" accent="#10B981">
                  <Grid2>
                    <div>
                      <FieldLabel>Current Company *</FieldLabel>
                      <Input required value={company} onChange={e => setCompany(e.target.value)} placeholder="Company name" />
                    </div>
                    <div>
                      <FieldLabel>Job Title / Designation *</FieldLabel>
                      <Input required value={designation} onChange={e => setDesignation(e.target.value)} placeholder="e.g. Staff Software Engineer" />
                    </div>
                  </Grid2>
                  <Grid2>
                    <div>
                      <FieldLabel>Years of Experience</FieldLabel>
                      <Input type="number" min={0} value={yearsExp} onChange={e => setYearsExp(e.target.value)} />
                    </div>
                    <div>
                      <FieldLabel>Availability per Week</FieldLabel>
                      <Input value={availability} onChange={e => setAvailability(e.target.value)} placeholder="e.g. 4 hours / week" />
                    </div>
                  </Grid2>
                  <Grid2>
                    <div>
                      <FieldLabel>Max Students (1–20)</FieldLabel>
                      <Input type="number" min={1} max={20} value={maxStudents} onChange={e => setMaxStudents(e.target.value)} />
                    </div>
                    <div>
                      <FieldLabel>LinkedIn Profile URL</FieldLabel>
                      <Input type="url" value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/yourprofile" />
                    </div>
                  </Grid2>
                </SectionCard>
              )}

              {/* ── 2c. Business Fields ── */}
              {role === 'business' && (
                <SectionCard icon={<Building2 size={16} />} title="Company & Commercial Entity" accent="#F59E0B">
                  <Grid2>
                    <div>
                      <FieldLabel>Company Name *</FieldLabel>
                      <Input required value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Your company name" />
                    </div>
                    <div>
                      <FieldLabel>Industry Sector</FieldLabel>
                      <Input value={industry} onChange={e => setIndustry(e.target.value)} placeholder="e.g. SaaS, FinTech, EdTech" />
                    </div>
                  </Grid2>
                  <Grid2>
                    <div>
                      <FieldLabel>Company Size</FieldLabel>
                      <Select value={companySize} onChange={e => setCompanySize(e.target.value)}>
                        <option value="">Select size</option>
                        <option>1–10 Employees</option>
                        <option>10–25 Employees</option>
                        <option>25–50 Employees</option>
                        <option>50–200 Employees</option>
                        <option>200+ Employees</option>
                      </Select>
                    </div>
                    <div>
                      <FieldLabel>GSTIN / Registration No.</FieldLabel>
                      <Input value={gstin} onChange={e => setGstin(e.target.value)} placeholder="e.g. 33AAAAA0000A1Z5" />
                    </div>
                  </Grid2>
                  <div>
                    <FieldLabel>Official Website URL</FieldLabel>
                    <Input type="url" value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://yourcompany.com" />
                  </div>
                </SectionCard>
              )}

              {/* ── 3. Account Security ── */}
              <SectionCard icon={<Lock size={16} />} title="Account Security" accent="#A78BFA">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <p className="text-xs text-slate-500">Manage your password. Authentication is handled securely via Supabase.</p>
                  <span className="text-[10px] font-mono text-slate-600 bg-white/5 px-2 py-1 rounded-lg border border-white/8">
                    🔐 Supabase Auth
                  </span>
                </div>
                <Grid2>
                  <div>
                    <FieldLabel>Current Password</FieldLabel>
                    <Input
                      type={showPass ? 'text' : 'password'}
                      value={oldPass}
                      onChange={e => setOldPass(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <FieldLabel>New Password</FieldLabel>
                    <div className="relative">
                      <Input
                        type={showPass ? 'text' : 'password'}
                        value={newPass}
                        onChange={e => setNewPass(e.target.value)}
                        placeholder="Min 8 characters"
                        className="pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                      >
                        {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </Grid2>

                {passError && (
                  <p className="text-[12px] text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg">
                    {passError}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1 flex-wrap gap-3">
                  {passSaved ? (
                    <span className="text-xs font-semibold text-green-400 flex items-center gap-1.5">
                      <CheckCircle2 size={13} /> Password updated successfully
                    </span>
                  ) : <div />}
                  <button
                    type="button"
                    onClick={handlePasswordChange}
                    className="text-xs font-semibold px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/8 text-slate-300 hover:text-white transition-all cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </SectionCard>

              {/* ── Save Bar ── */}
              <div
                className="sticky bottom-0 flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border border-white/10 backdrop-blur-xl z-10 flex-wrap"
                style={{ background: 'rgba(7,10,20,0.92)' }}
              >
                {saved ? (
                  <span className="text-xs font-semibold text-green-400 flex items-center gap-1.5 animate-fade-in">
                    <CheckCircle2 size={13} /> Profile saved successfully
                  </span>
                ) : saveError ? (
                  <span className="text-xs font-semibold text-red-400">{saveError}</span>
                ) : (
                  <span className="text-xs text-slate-600">Changes save to your profile instantly.</span>
                )}

                <div className="flex items-center gap-3 ml-auto">
                  <button
                    type="button"
                    onClick={signOut}
                    className="text-xs font-semibold text-slate-500 hover:text-red-400 px-3 py-2 rounded-xl hover:bg-red-400/8 transition-all cursor-pointer"
                  >
                    Sign Out
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl text-white transition-all cursor-pointer hover:opacity-90 active:scale-95"
                    style={{ background: `linear-gradient(135deg, ${roleMeta.color}, ${roleMeta.color}cc)`, boxShadow: `0 4px 20px ${roleMeta.color}30` }}
                  >
                    <Save size={14} /> Save Profile
                  </button>
                </div>
              </div>
            </form>
          </div>
        </main>
      </div>

      <BottomTabBar />
    </div>
  );
}
