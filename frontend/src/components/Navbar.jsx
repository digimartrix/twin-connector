// Navbar — Clean enterprise header with polished user profile dropdown
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Settings, LayoutDashboard, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';
import logoImg from '../assets/logo.png';

const ROLE_STYLE = {
  student:  { color: '#3B82F6', bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.35)', label: 'Student' },
  mentor:   { color: '#10B981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.35)', label: 'Mentor' },
  business: { color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.35)', label: 'Business' },
  admin:    { color: '#A78BFA', bg: 'rgba(167,139,250,0.15)', border: 'rgba(167,139,250,0.35)', label: 'Admin' },
};

export default function Navbar({ notificationCount = 0 }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const role  = user?.role || 'student';
  const rs    = ROLE_STYLE[role] || ROLE_STYLE.student;
  const initials = user?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'TC';
  const firstName = user?.full_name?.split(' ')[0] || 'User';

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 lg:px-8"
      style={{ height: '64px', background: 'rgba(5,8,18,0.95)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* ── Logo ── */}
      <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
        <img
          src={logoImg}
          alt="Twin Connect"
          className="w-10 h-10 rounded-full object-contain transition-transform duration-200 group-hover:scale-105"
          style={{ filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.6))' }}
        />
        <span className="font-display font-black text-[19px] tracking-tight text-white hidden sm:block">
          TWIN<span style={{ color: '#10B981' }}>CONNECT</span>
        </span>
      </Link>

      {/* ── Right Actions ── */}
      {user ? (
        <div className="flex items-center gap-2">

          {/* Bell */}
          <Link
            to="/dashboard?tab=notifications"
            aria-label="Notifications"
            className="relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <Bell size={15} className="text-slate-400" />
            {notificationCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                style={{ background: '#EF4444' }}
              >
                {notificationCount}
              </span>
            )}
          </Link>

          {/* ── Avatar + Dropdown ── */}
          <div className="relative" ref={dropdownRef}>
            <button
              id="user-menu-trigger"
              onClick={() => setOpen(v => !v)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all cursor-pointer"
              style={{
                background: open ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${open ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)'}`,
              }}
            >
              {/* Avatar circle */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0 overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${rs.color}22, ${rs.color}10)`, border: `1.5px solid ${rs.border}` }}
              >
                {(user?.avatar_url || user?.profile?.avatar_url) ? (
                  <img src={user.avatar_url || user?.profile?.avatar_url} alt={user.full_name} className="w-full h-full object-cover rounded-full" />
                ) : (
                  <span style={{ color: rs.color }}>{initials}</span>
                )}
              </div>

              {/* Name + role */}
              <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
                <span className="text-[13px] font-semibold text-white leading-none">{firstName}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider leading-none" style={{ color: rs.color }}>
                  {rs.label}
                </span>
              </div>

              <ChevronDown
                size={12}
                className="text-slate-500 transition-transform duration-200 hidden sm:block"
                style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            {/* ── Dropdown Panel ── */}
            {open && (
              <div
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl overflow-hidden shadow-2xl animate-fade-in"
                style={{ background: '#0C1424', border: '1px solid rgba(255,255,255,0.08)', zIndex: 100 }}
              >
                {/* User Identity Block */}
                <div className="px-4 py-3.5" style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center gap-3">
                    {/* Large avatar */}
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-bold flex-shrink-0 overflow-hidden"
                      style={{ background: `linear-gradient(135deg, ${rs.color}25, ${rs.color}08)`, border: `2px solid ${rs.border}` }}
                    >
                      {(user?.avatar_url) ? (
                        <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover rounded-full" />
                      ) : (
                        <span style={{ color: rs.color }}>{initials}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-bold text-white truncate leading-snug">{user.full_name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>

                  {/* Role pill */}
                  <div className="mt-2.5">
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                      style={{ color: rs.color, background: rs.bg, border: `1px solid ${rs.border}` }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: rs.color }} />
                      {rs.label} Account
                    </span>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-1.5">
                  <MenuItem
                    icon={<LayoutDashboard size={14} />}
                    label="Dashboard"
                    to="/dashboard"
                    color={rs.color}
                    onClick={() => setOpen(false)}
                  />
                  <MenuItem
                    icon={<Settings size={14} />}
                    label="Profile & Settings"
                    to="/profile"
                    color={rs.color}
                    onClick={() => setOpen(false)}
                  />
                </div>

                {/* Divider + Sign Out */}
                <div className="p-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <button
                    onClick={() => { setOpen(false); signOut(); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-left text-[13px] font-semibold text-red-400 cursor-pointer group"
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <LogOut size={14} />
                    Sign out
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

/* ── Reusable menu item ── */
function MenuItem({ icon, label, to, color, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-[13px] font-medium"
      style={{
        color: hovered ? '#fff' : '#94A3B8',
        background: hovered ? 'rgba(255,255,255,0.05)' : 'transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={{ color: hovered ? color : '#475569' }}>{icon}</span>
      {label}
    </Link>
  );
}
