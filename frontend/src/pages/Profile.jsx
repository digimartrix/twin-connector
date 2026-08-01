// Dedicated Profile Page — Role-tailored data collection for Student, Mentor, Business & Admin
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, GraduationCap, Building2, Briefcase, ShieldCheck, Sparkles, Plus, X, Save, CheckCircle2, ArrowLeft, Link as LinkIcon, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import TrackTag from '../components/TrackTag';
import OfflineBanner from '../components/OfflineBanner';

export default function Profile() {
  const { user, profile, updateProfile, signOut } = useAuth();
  const role = user?.role || 'student';

  // Common Fields
  const [fullName, setFullName] = useState(user?.full_name || profile?.full_name || '');
  const [email,    setEmail]    = useState(user?.email || profile?.email || '');
  const [phone,    setPhone]    = useState(user?.phone || profile?.phone || '+91 98765 43210');

  // Student-specific Fields
  const [college,  setCollege]  = useState(profile?.college_name || 'PSG College of Technology');
  const [year,     setYear]     = useState(profile?.year_of_study || 3);
  const [bio,      setBio]      = useState(profile?.bio || '');
  const [skills,   setSkills]   = useState(profile?.skills || ['React', 'Node.js', 'TypeScript', 'Tailwind CSS']);
  const [newSkill, setNewSkill] = useState('');
  const [github,   setGithub]   = useState(profile?.github_url || '');

  // Mentor-specific Fields
  const [company,     setCompany]     = useState(profile?.company || 'Google');
  const [designation, setDesignation] = useState(profile?.designation || 'Staff Software Engineer');
  const [yearsExp,    setYearsExp]    = useState(profile?.years_experience || 8);
  const [linkedin,    setLinkedin]    = useState(profile?.linkedin_url || '');
  const [availability, setAvailability] = useState(profile?.availability_hours || '4 hours / week');

  // Business-specific Fields
  const [companyName, setCompanyName] = useState(profile?.company_name || 'Nova Labs');
  const [industry,    setIndustry]    = useState(profile?.industry || 'SaaS & Enterprise AI');
  const [companySize, setCompanySize] = useState(profile?.company_size || '25-50 Employees');
  const [website,     setWebsite]     = useState(profile?.website || 'https://novalabs.example.com');
  const [gstin,       setGstin]       = useState(profile?.gstin || '33AAAAA0000A1Z5');

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || user?.full_name || '');
      setEmail(profile.email || user?.email || '');
      setPhone(profile.phone || user?.phone || '');
      if (profile.college_name) setCollege(profile.college_name);
      if (profile.bio) setBio(profile.bio);
      if (profile.skills) setSkills(profile.skills);
      if (profile.company) setCompany(profile.company);
      if (profile.designation) setDesignation(profile.designation);
      if (profile.company_name) setCompanyName(profile.company_name);
      if (profile.industry) setIndustry(profile.industry);
    }
  }, [profile, user]);

  function handleAddSkill() {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setNewSkill('');
    }
  }

  function handleRemoveSkill(s) {
    setSkills(skills.filter(x => x !== s));
  }

  function handleSave(e) {
    e.preventDefault();
    let updatedData = { full_name: fullName, phone };

    if (role === 'student') {
      updatedData = {
        ...updatedData,
        college_name: college,
        year_of_study: parseInt(year),
        bio,
        skills,
        github_url: github,
      };
    } else if (role === 'mentor') {
      updatedData = {
        ...updatedData,
        company,
        designation,
        years_experience: parseInt(yearsExp),
        linkedin_url: linkedin,
        availability_hours: availability,
      };
    } else if (role === 'business') {
      updatedData = {
        ...updatedData,
        company_name: companyName,
        industry,
        company_size: companySize,
        website,
        gstin,
      };
    }

    updateProfile(updatedData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="min-h-screen bg-[#070C18] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />

      <div className="flex pt-16">
        <SidebarNav />

        <main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-4xl">
          <div className="animate-fade-in space-y-6">
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#00C49F] transition-colors">
              <ArrowLeft size={14} /> Back to dashboard
            </Link>

            {/* Profile Banner */}
            <div className="p-6 rounded-3xl bg-[#0E1626] border border-[#00C49F]/30 shadow-2xl relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <Avatar name={fullName} size="xl" />
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold text-white">{fullName}</h1>
                    <span className="text-[10px] font-mono font-bold px-3.5 py-1 rounded-full bg-[#FF9F1C]/20 text-[#FF9F1C] border border-[#FF9F1C]/40 uppercase tracking-wider">
                      VERIFIED {role}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 font-mono mt-1">{email} · {role === 'student' ? college : (role === 'mentor' ? company : companyName)}</p>
                </div>
              </div>

              {role === 'student' && (
                <Link to={`/portfolio/${user?.id || 'demo-student-id'}`} target="_blank">
                  <Button variant="gold" size="sm" icon={<Sparkles size={14} />}>
                    Public Portfolio →
                  </Button>
                </Link>
              )}
            </div>

            {/* Role-tailored Form */}
            <form onSubmit={handleSave} className="space-y-6">
              {/* Account & Contact */}
              <div className="bg-[#0E1626] rounded-3xl border border-white/10 p-6 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                  <User size={18} className="text-[#0052FF]" /> Personal Contact Information
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white focus:outline-none focus:border-[#00C49F] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={email}
                      className="w-full px-4 py-2.5 rounded-full bg-white/5 border border-white/10 text-slate-400 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">WhatsApp / Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white focus:outline-none focus:border-[#00C49F] text-sm"
                  />
                </div>
              </div>

              {/* ── ROLE TAILORED DATA FIELDS ────────────────── */}

              {/* 1. STUDENT TAILORED DATA */}
              {role === 'student' && (
                <>
                  <div className="bg-[#0E1626] rounded-3xl border border-white/10 p-6 space-y-4">
                    <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                      <GraduationCap size={18} className="text-[#00C49F]" /> Academic & College Details
                    </h2>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">College / Institution</label>
                        <input
                          type="text"
                          value={college}
                          onChange={e => setCollege(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">Year of Study</label>
                        <select
                          value={year}
                          onChange={e => setYear(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                        >
                          <option value={1}>1st Year</option>
                          <option value={2}>2nd Year</option>
                          <option value={3}>3rd Year</option>
                          <option value={4}>4th Year</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Professional Bio</label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={e => setBio(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#070C18] border border-white/10 text-white text-sm resize-none focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>
                  </div>

                  <div className="bg-[#0E1626] rounded-3xl border border-white/10 p-6 space-y-4">
                    <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                      <Sparkles size={18} className="text-[#FF9F1C]" /> Skills Tags
                    </h2>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newSkill}
                        onChange={e => setNewSkill(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                        className="flex-1 px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#00C49F]"
                        placeholder="Add a new skill..."
                      />
                      <Button type="button" size="sm" variant="secondary" onClick={handleAddSkill} icon={<Plus size={14} />}>
                        Add
                      </Button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {skills.map(skill => (
                        <span key={skill} className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1 rounded-full bg-[#00C49F]/15 text-[#00C49F] border border-[#00C49F]/30 font-bold">
                          {skill}
                          <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-red-400 cursor-pointer">
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* 2. MENTOR TAILORED DATA */}
              {role === 'mentor' && (
                <div className="bg-[#0E1626] rounded-3xl border border-white/10 p-6 space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                    <Briefcase size={18} className="text-[#FF9F1C]" /> Industry & Mentorship Credentials
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Company *</label>
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={e => setCompany(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Designation / Title *</label>
                      <input
                        type="text"
                        required
                        value={designation}
                        onChange={e => setDesignation(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Years of Experience</label>
                      <input
                        type="number"
                        value={yearsExp}
                        onChange={e => setYearsExp(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Mentorship Availability</label>
                      <input
                        type="text"
                        value={availability}
                        onChange={e => setAvailability(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                        placeholder="e.g. 4 hours / week"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. BUSINESS TAILORED DATA */}
              {role === 'business' && (
                <div className="bg-[#0E1626] rounded-3xl border border-white/10 p-6 space-y-4">
                  <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                    <Building2 size={18} className="text-[#00C49F]" /> Commercial Entity Details
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Name *</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={e => setCompanyName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Industry Sector</label>
                      <input
                        type="text"
                        value={industry}
                        onChange={e => setIndustry(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">Company Website URL</label>
                      <input
                        type="url"
                        value={website}
                        onChange={e => setWebsite(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">GSTIN / Registration Number</label>
                      <input
                        type="text"
                        value={gstin}
                        onChange={e => setGstin(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00C49F]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Toast & Save */}
              <div className="flex items-center justify-between pt-2">
                {saved ? (
                  <span className="text-xs font-bold text-[#00C49F] bg-[#00C49F]/10 border border-[#00C49F]/30 px-4 py-2 rounded-full">
                    ✓ {role.toUpperCase()} Profile saved successfully!
                  </span>
                ) : <div />}

                <div className="flex items-center gap-3">
                  <button type="button" onClick={signOut} className="text-xs text-red-400 hover:underline px-3 py-2 cursor-pointer">
                    Sign Out
                  </button>
                  <Button type="submit" icon={<Save size={15} />}>
                    Save {role.toUpperCase()} Details
                  </Button>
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
