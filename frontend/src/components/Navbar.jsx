// Navbar — High-precision enterprise header with segmented role switcher
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, User, GraduationCap, UserCheck, Building2, ShieldCheck, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';
import logoImg from '../assets/logo.png';

const ROLES = [
  { role: 'student',  label: 'Student',  icon: GraduationCap, color: '#3B82F6' },
  { role: 'mentor',   label: 'Mentor',   icon: UserCheck,     color: '#10B981' },
  { role: 'business', label: 'Business', icon: Building2,     color: '#F59E0B' },
  { role: 'admin',    label: 'Admin',    icon: ShieldCheck,   color: '#8B5CF6' },
];

export default function Navbar({ notificationCount = 0 }) {
  const { user, loginAsRole, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleRoleSwitch(r) {
    loginAsRole(r);
    if (r === 'admin') navigate('/admin');
    else navigate('/dashboard');
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-20 bg-[#070A14]/90 backdrop-blur-xl z-50 border-b border-white/[0.08] flex items-center px-4 lg:px-8 justify-between">

      {/* Left: Brand Emblem */}
      <Link to="/" className="flex items-center gap-3.5 flex-shrink-0 group">
        <img
          src={logoImg}
          alt="Twin Connect"
          className="w-14 h-14 rounded-full object-contain group-hover:scale-105 transition-transform drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
        />
        <span className="font-display font-black text-[22px] tracking-tight leading-none text-white group-hover:text-[#10B981] transition-colors">
          TWIN<span className="text-[#10B981]">CONNECT</span>
        </span>
      </Link>

      {/* Center: Segmented Role Switcher */}
      <div className="hidden md:flex items-center gap-1 bg-[#0F1629] p-1 rounded-full border border-white/[0.08] shadow-inner">
        <span className="text-[10px] font-mono font-bold text-slate-500 px-2.5 uppercase tracking-wider">ROLE:</span>
        {ROLES.map(r => {
          const Icon = r.icon;
          const isActive = user?.role === r.role;
          return (
            <button
              key={r.role}
              onClick={() => handleRoleSwitch(r.role)}
              className={`
                flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border
                ${isActive
                  ? 'bg-[#18233C] text-white border-white/20 shadow-md scale-[1.02]'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-white hover:bg-white/[0.04]'
                }
              `}
            >
              <Icon size={13} style={{ color: r.color }} />
              {r.label}
            </button>
          );
        })}
      </div>

      {/* Right: Actions & User Avatar */}
      {user ? (
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard?tab=notifications"
            className="relative p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors border border-white/[0.08]"
            aria-label="Notifications"
          >
            <Bell size={16} className="text-[#10B981]" />
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#0F1629] border border-white/[0.08] hover:border-white/20 transition-all cursor-pointer"
            >
              <Avatar name={user.full_name} size="sm" />
              <span className="text-white text-[13px] font-semibold hidden sm:block">
                {user.full_name?.split(' ')[0]}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#3B82F6]/15 text-[#3B82F6] font-bold border border-[#3B82F6]/30 uppercase tracking-wider">
                {user.role}
              </span>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-[#0F1629] border border-white/[0.1] rounded-2xl p-2 shadow-2xl z-50 animate-fade-in">
                <div className="px-3 py-2.5 border-b border-white/[0.08] mb-1">
                  <p className="text-[13px] font-bold text-white truncate">{user.full_name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                </div>

                <Link
                  to="/profile"
                  className="flex items-center gap-2.5 px-3 py-2 text-[13px] text-slate-300 hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  <User size={14} className="text-[#3B82F6]" />
                  Account Settings
                </Link>

                <button
                  onClick={() => { signOut(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-left mt-1 cursor-pointer font-semibold"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Link to="/auth?mode=login">
            <span className="text-slate-300 hover:text-white text-[13.5px] font-medium px-4 py-2 transition-colors">Sign in</span>
          </Link>
          <Link to="/auth">
            <span className="bg-[#3B82F6] text-white text-[13.5px] font-semibold px-4 py-2 rounded-full hover:bg-blue-600 transition-colors inline-block shadow-md">
              Get Started
            </span>
          </Link>
        </div>
      )}
    </header>
  );
}
