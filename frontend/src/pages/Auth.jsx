// Auth Page — Enterprise login & signup
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { ArrowRight, ShieldCheck, UserCheck, Building2, GraduationCap, Eye, EyeOff, Briefcase, Award } from 'lucide-react';
import logoImg from '../assets/logo.png';

const ROLE_OPTIONS = [
  { value: 'student',  label: 'Student',  icon: GraduationCap, desc: 'I want to work on real projects' },
  { value: 'mentor',   label: 'Mentor',   icon: UserCheck,     desc: 'I want to guide students' },
  { value: 'business', label: 'Company',  icon: Building2,     desc: 'I want to post projects' },
];

export default function Auth() {
  const [params]    = useSearchParams();
  const navigate    = useNavigate();
  const { user, profile, loading: authLoading, signIn, signInWithGoogle, registerAccount, resetPassword } = useAuth();

  const [mode,     setMode]     = useState(params.get('mode') === 'login' ? 'login' : 'signup');
  const [role,     setRole]     = useState(params.get('role') || 'student');
  const [fullName, setFullName] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [notice,   setNotice]   = useState('');
  const [consent,  setConsent]  = useState(false);

  useEffect(() => {
    const m = params.get('mode');
    if (m === 'login' || m === 'signup' || m === 'forgot') {
      setMode(m);
    }
    const r = params.get('role');
    if (r === 'student' || r === 'mentor' || r === 'business') {
      setRole(r);
    }
  }, [params]);

  useEffect(() => {
    if (user && !authLoading) {
      if (user.role === 'admin') navigate('/admin', { replace: true });
      else if (user.role === 'student' && !profile?.track_id && !(profile?.skills?.length)) {
        navigate('/onboarding/track', { replace: true });
      }
      else navigate('/dashboard', { replace: true });
    }
  }, [user, profile, authLoading, navigate]);

  async function handleGoogleAuth() {
    setError('');
    setNotice('');
    if (mode === 'signup' && !consent) {
      setError('Please accept the Terms & Conditions and Privacy Policy to continue.');
      return;
    }
    setLoading(true);
    try {
      await signInWithGoogle(role);
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'forgot') {
        await resetPassword(email);
        setNotice('Password reset link sent. Check your inbox.');
        setLoading(false);
        return;
      }
      let authedUser = null;
      if (mode === 'signup') {
        if (!fullName.trim() || !email.trim() || password.length < 6) {
          setError('Please enter your full name, email, and a password (min 6 characters).');
          setLoading(false);
          return;
        }
        if (!consent) {
          setError('Please accept the Terms & Conditions and Privacy Policy to continue.');
          setLoading(false);
          return;
        }
        const res = await registerAccount({ full_name: fullName, email, role, phone: '', password });
        if (res?.needsEmailConfirmation) {
          setNotice('Account created! Please check your email to verify your address before signing in.');
          setMode('login');
          setLoading(false);
          return;
        }
        authedUser = res?.user || res;
      } else {
        if (!email.trim() || !password) {
          setError('Please enter your email and password.');
          setLoading(false);
          return;
        }
        authedUser = await signIn({ email, password });
      }
      if (authedUser?.role === 'admin') navigate('/admin');
      else if (mode === 'signup' && authedUser?.role === 'student') navigate('/onboarding/track');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060911] flex flex-col lg:flex-row font-ui overflow-hidden">

      {/* ── LEFT PANEL (hero) ─────────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-[#060911] via-[#081226] to-[#060911] border-r border-white/8 relative overflow-hidden">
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
          <div>
            <span className="font-display font-black text-2xl tracking-tight leading-none text-white group-hover:text-[#10B981] transition-colors block">
              TWIN<span className="text-[#10B981]">CONNECT</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 tracking-wide block mt-1">
              Prove What You Can Actually Do
            </span>
          </div>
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
              { icon: Briefcase, text: 'Pick a real project from a company' },
              { icon: UserCheck, text: 'Work with an assigned industry mentor' },
              { icon: Award,     text: 'Get your work verified by both — it\'s on your portfolio' },
            ].map((item, i) => {
              const StepIcon = item.icon;
              return (
                <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                  <span className="w-7 h-7 rounded-lg bg-[#0C1220] border border-white/10 flex items-center justify-center text-[#3B82F6] flex-shrink-0">
                    <StepIcon size={14} />
                  </span>
                  {item.text}
                </div>
              );
            })}
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap gap-2 relative z-10">
          {['✓ Real projects', '✓ Industry mentors', '✓ Verified credentials', '✓ Free to join'].map(badge => (
            <span key={badge} className="text-[11px] text-slate-400 bg-[#0C1220] border border-white/10 px-3 py-1 rounded-full">{badge}</span>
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

          {/* ── GOOGLE OAUTH ────────────────────────────────────────── */}
          {mode !== 'forgot' && (
            <div className="mb-5">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full py-3 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-white text-sm font-semibold flex items-center justify-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] disabled:opacity-50 cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center justify-center my-5">
                <div className="border-t border-white/10 w-full" />
                <span className="bg-[#060911] px-3 text-[11px] font-mono text-slate-400 uppercase tracking-wider">or</span>
                <div className="border-t border-white/10 w-full" />
              </div>
            </div>
          )}

          {/* ── FORM ──────────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Role picker (signup only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">I am joining as a...</label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map(r => {
                    const RoleIcon = r.icon;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`p-3 rounded-xl text-left border transition-all cursor-pointer
                          ${role === r.value ? 'border-[#2563EB] bg-[#2563EB]/12 text-white' : 'border-white/10 bg-[#060911] text-slate-400 hover:border-white/25'}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <RoleIcon size={13} className={role === r.value ? 'text-[#3B82F6]' : 'text-slate-400'} />
                          <p className="text-xs font-bold text-white">{r.label}</p>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 leading-tight">{r.desc}</p>
                      </button>
                    );
                  })}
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
                  className="w-full px-4 py-3 rounded-2xl bg-[#0C1220] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#0052FF] text-sm transition-colors"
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
                className="w-full px-4 py-3 rounded-2xl bg-[#0C1220] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#0052FF] text-sm transition-colors"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Password *</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setMode('forgot'); setError(''); setNotice(''); }}
                      className="text-[11px] text-[#3B82F6] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 rounded-2xl bg-[#0C1220] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#2563EB] text-sm transition-colors"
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
            )}

            {mode === 'signup' && (
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-white/20 bg-[#0C1220] text-[#10B981] focus:ring-2 focus:ring-[#3B82F6]"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="text-[#10B981] underline hover:text-white">Terms & Conditions</Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-[#10B981] underline hover:text-white">Privacy Policy</Link>
                  , and consent to processing my profile and project submissions for verification.
                </span>
              </label>
            )}

            {notice && (
              <p className="text-xs text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/25 px-3 py-2.5 rounded-2xl">
                {notice}
              </p>
            )}

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-2xl">
                {error}
              </p>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg" icon={<ArrowRight size={16} />}>
              {mode === 'signup' ? 'Create Account & Enter' : mode === 'forgot' ? 'Send Reset Link' : 'Sign In'}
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
