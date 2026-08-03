// Navbar — MNC enterprise header with interactive quotes ticker and polished user dropdown
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Settings, ChevronDown, Sparkles, HelpCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import logoImg from '../assets/logo.png';

const HERO_QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Do real work. Build verified proof. Stand out.", author: "Twin Connect" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "Skills are earned through building real projects.", author: "Satya Nadella" },
  { text: "Your portfolio is your real resume.", author: "Sundar Pichai" },
];

const ROLE_STYLE = {
  student:  { color: '#3B82F6', bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.35)', label: 'Student Talent' },
  mentor:   { color: '#10B981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.35)', label: 'Verified Mentor' },
  business: { color: '#2563EB', bg: 'rgba(37,99,235,0.15)',  border: 'rgba(37,99,235,0.35)',  label: 'Company Partner' },
  admin:    { color: '#0EA5E9', bg: 'rgba(14,165,233,0.15)', border: 'rgba(14,165,233,0.35)', label: 'System Admin' },
};

export default function Navbar({ notificationCount = 0 }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quoteFading, setQuoteFading] = useState(false);
  const dropdownRef = useRef(null);

  const role  = user?.role || 'student';
  const rs    = ROLE_STYLE[role] || ROLE_STYLE.student;
  const initials = user?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'TC';
  const firstName = user?.full_name?.split(' ')[0] || 'User';

  // Rotate quote automatically every 7s
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteFading(true);
      setTimeout(() => {
        setQuoteIdx(prev => (prev + 1) % HERO_QUOTES.length);
        setQuoteFading(false);
      }, 300);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const currentQuote = HERO_QUOTES[quoteIdx];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 lg:px-8"
      style={{ height: '64px', background: 'rgba(5,8,18,0.95)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* ── Left: Logo ── */}
      <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
        <img
          src={logoImg}
          alt="Twin Connect"
          className="w-9 h-9 rounded-full object-contain transition-transform duration-200 group-hover:scale-105"
          style={{ filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.6))' }}
        />
        <span className="font-display font-black text-[18px] tracking-tight text-white hidden sm:block">
          TWIN<span style={{ color: '#10B981' }}>CONNECT</span>
        </span>
      </Link>

      {/* ── Center: Interactive Quotes Ticker ── */}
      <div
        onClick={() => {
          setQuoteFading(true);
          setTimeout(() => {
            setQuoteIdx(prev => (prev + 1) % HERO_QUOTES.length);
            setQuoteFading(false);
          }, 200);
        }}
        className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.07] hover:border-[#3B82F6]/40 transition-all cursor-pointer select-none max-w-md"
        title="Click to cycle quote"
      >
        <Sparkles size={13} className="text-[#3B82F6] flex-shrink-0 animate-pulse" />
        <div className={`text-[11px] text-slate-300 truncate transition-opacity duration-300 ${quoteFading ? 'opacity-0' : 'opacity-100'}`}>
          <span className="font-semibold text-white">"{currentQuote.text}"</span>
          <span className="text-slate-500 ml-1.5">— {currentQuote.author}</span>
        </div>
      </div>

      {/* ── Right Actions ── */}
      {user ? (
        <div className="flex items-center gap-2.5">

          {/* Bell */}
          <Link
            to="/dashboard?tab=notifications"
            aria-label="Notifications"
            className="relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors hover:bg-white/[0.08]"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <Bell size={15} className="text-slate-400" />
            {notificationCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                style={{ background: '#3B82F6' }}
              >
                {notificationCount}
              </span>
            )}
          </Link>

          {/* ── MNC User Menu Dropdown Trigger ── */}
          <div className="relative" ref={dropdownRef}>
            <button
              id="user-menu-trigger"
              onClick={() => setOpen(v => !v)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
              style={{
                background: open ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${open ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              {/* Avatar circle */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0 overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${rs.color}25, ${rs.color}10)`, border: `1.5px solid ${rs.border}` }}
              >
                {(user?.avatar_url || user?.profile?.avatar_url) ? (
                  <img src={user.avatar_url || user?.profile?.avatar_url} alt={user.full_name} className="w-full h-full object-cover rounded-full" />
                ) : (
                  <span style={{ color: rs.color }}>{initials}</span>
                )}
              </div>

              {/* Name + role */}
              <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
                <span className="text-[13px] font-bold text-white leading-none">{firstName}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider leading-none" style={{ color: rs.color }}>
                  {rs.label}
                </span>
              </div>

              <ChevronDown
                size={13}
                className="text-slate-400 transition-transform duration-200"
                style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            {/* ── Top MNC Styled Dropdown Panel ── */}
            {open && (
              <div
                className="absolute right-0 top-full mt-2 w-72 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] animate-fade-in"
                style={{ background: '#090D16', border: '1px solid rgba(255,255,255,0.1)', zIndex: 100 }}
              >
                {/* User Identity Header */}
                <div className="p-4" style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-bold flex-shrink-0 overflow-hidden"
                      style={{ background: `linear-gradient(135deg, ${rs.color}30, ${rs.color}10)`, border: `2px solid ${rs.border}` }}
                    >
                      {(user?.avatar_url) ? (
                        <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover rounded-full" />
                      ) : (
                        <span style={{ color: rs.color }}>{initials}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-bold text-white truncate leading-snug">{user.full_name}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{user.email}</p>
                    </div>
                  </div>

                  {/* Role pill badge */}
                  <div className="mt-3">
                    <span
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                      style={{ color: rs.color, background: rs.bg, border: `1px solid ${rs.border}` }}
                    >
                      <ShieldCheck size={12} style={{ color: rs.color }} />
                      {rs.label}
                    </span>
                  </div>
                </div>

                {/* Account Actions */}
                <div className="p-2 space-y-1">
                  <MenuItem
                    icon={<Settings size={15} />}
                    label="Profile & Account Settings"
                    to="/profile"
                    color={rs.color}
                    onClick={() => setOpen(false)}
                  />
                  <MenuItem
                    icon={<HelpCircle size={15} />}
                    label="Help & Documentation"
                    to="/dashboard?tab=overview"
                    color={rs.color}
                    onClick={() => setOpen(false)}
                  />
                </div>

                {/* Sign Out Section */}
                <div className="p-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button
                    onClick={() => { setOpen(false); signOut(); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-left text-[13px] font-semibold text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    <LogOut size={15} />
                    Sign Out Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ── Guest buttons ── */
        <div className="flex items-center gap-2.5">
          <Link to="/auth?mode=login">
            <span className="text-[13px] font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-xl border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] transition-all">
              Sign in
            </span>
          </Link>
          <Link to="/auth">
            <span
              className="text-white text-[13px] font-bold px-4.5 py-2 rounded-xl transition-all hover:brightness-110 active:scale-95 inline-block"
              style={{ background: 'linear-gradient(135deg, #2563EB, #4F46E5)', boxShadow: '0 4px 16px rgba(37,99,235,0.35)' }}
            >
              Get Started →
            </span>
          </Link>
        </div>
      )}
    </header>
  );
}

/* ── Reusable Menu Item Component ── */
function MenuItem({ icon, label, to, color, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-[13px] font-medium"
      style={{
        color: hovered ? '#fff' : '#CBD5E1',
        background: hovered ? 'rgba(255,255,255,0.06)' : 'transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={{ color: hovered ? color : '#64748B' }}>{icon}</span>
      {label}
    </Link>
  );
}
