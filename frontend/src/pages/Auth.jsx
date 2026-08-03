// Auth Page — Enterprise login & signup
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { ArrowRight, ShieldCheck, UserCheck, Building2, GraduationCap, Eye, EyeOff } from 'lucide-react';
import logoImg from '../assets/logo.png';

const ROLE_OPTIONS = [
  { value: 'student',  label: '🎓 Student',  desc: 'I want to work on real projects' },
  { value: 'mentor',   label: '🧑‍💼 Mentor',   desc: 'I want to guide students' },
  { value: 'business', label: '🏢 Company',   desc: 'I want to post projects' },
];

export default function Auth() {
  const [params]    = useSearchParams();
  const navigate    = useNavigate();
  const { user, loginAsRole, registerAccount } = useAuth();

  const [mode,     setMode]     = useState(params.get('mode') === 'login' ? 'login' : 'signup');
  const [role,     setRole]     = useState(params.get('role') || 'student');
  const [fullName, setFullName] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin', { replace: true });
      else navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (!fullName.trim() || !email.trim()) {
          setError('Please enter your full name and email address.');
          setLoading(false);
          return;
        }
        registerAccount({ full_name: fullName, email, role, phone: '', password });
      } else {
        loginAsRole({ role: role || 'student', email, name: fullName || email.split('@')[0] });
      }
      if (role === 'admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#050A18] flex flex-col lg:flex-row font-ui overflow-hidden">

      {/* ── LEFT PANEL (hero) ─────────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-[#050A18] via-[#081226] to-[#050A18] border-r border-white/8 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-[#0052FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 w-64 h-64 bg-[#00C49F]/8 rounded-full blur-3xl pointer-events-none" />

        {/* Prominent Circular Logo */}
        <div className="flex items-center gap-4 relative z-10 group cursor-pointer" onClick={() => navigate('/')}>
          <img
            src={logoImg}
            alt="Twin Connect"
            className="w-16 h-16 rounded-full object-contain group-hover:scale-105 transition-transform drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
          />
          <span className="font-display font-black text-2xl tracking-tight leading-none text-white group-hover:text-[#10B981] transition-colors">
            TWIN<span className="text-[#10B981]">CONNECT</span>
          </span>
        </div>

        {/* Main pitch */}
        <div className="relative z-10">
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Build real things.<br />
            <span className="text-[#0052FF]">Get verified.</span><br />
            Get hired.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            Twin Connect connects college students with real company projects, guided by industry professionals.
            Every project you complete gets signed by both the company and your mentor — a credential employers trust.
          </p>

          {/* 3-step process */}
          <div className="space-y-3">
            {[
              { icon: '📋', text: 'Pick a real project from a company' },
              { icon: '🧑‍💼', text: 'Work with an assigned industry mentor' },
              { icon: '🏅', text: 'Get your work verified by both — it\'s on your portfolio' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                <span className="w-7 h-7 rounded-full bg-[#0E1626] border border-white/10 flex items-center justify-center text-base flex-shrink-0">{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap gap-2 relative z-10">
          {['✓ Real projects', '✓ Industry mentors', '✓ Verified credentials', '✓ Free to join'].map(badge => (
            <span key={badge} className="text-[11px] text-slate-400 bg-[#0E1626] border border-white/10 px-3 py-1 rounded-full">{badge}</span>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL (form) ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center py-10 px-6 sm:px-10 lg:px-14 overflow-y-auto">
        {/* Mobile logo */}
        <div className="flex lg:hidden items-center justify-center gap-3 mb-8">
          <img src={logoImg} alt="Twin Connect" className="w-9 h-9 object-contain" />
          <span className="font-display font-bold text-xl">
            <span className="text-[#0052FF]">TWIN</span> <span className="text-[#00C49F]">CONNECT</span>
          </span>
        </div>

        <div className="max-w-md w-full mx-auto">
          <h2 className="text-2xl font-bold text-white mb-1">
            {mode === 'signup' ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="text-slate-400 text-sm mb-8">
            {mode === 'signup'
              ? 'Join Twin Connect and start building your verified professional portfolio.'
              : 'Sign in to continue your journey on Twin Connect.'}
          </p>

          {/* ── FORM ──────────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Role picker (signup only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">I am joining as a...</label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      className={`p-3 rounded-xl text-left border transition-all cursor-pointer
                        ${role === r.value ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-white' : 'border-white/10 bg-[#090D16] text-slate-400 hover:border-white/30'}`}
                    >
                      <p className="text-xs font-bold text-white">{r.label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{r.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Full name (signup only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Your full name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#0E1626] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#0052FF] text-sm transition-colors"
                  placeholder="e.g. Vikram Selvan"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#0E1626] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#0052FF] text-sm transition-colors"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password *</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 rounded-2xl bg-[#0E1626] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#0052FF] text-sm transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-2xl">
                {error}
              </p>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg" icon={<ArrowRight size={16} />}>
              {mode === 'signup' ? 'Create Account & Enter' : 'Sign In'}
            </Button>
          </form>

          {/* Toggle mode */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
              className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {mode === 'login'
                ? "Don't have an account? Sign up for free"
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
