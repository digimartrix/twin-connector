// SidebarNav — Sleek glass navigation for Twin Connect
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FolderSearch, Trophy, Bell,
  UserCircle, Users, Briefcase, ShieldCheck, ClipboardList,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ROLE_NAV = {
  student: [
    {
      to: '/dashboard?tab=overview',
      icon: LayoutDashboard,
      label: 'My Home',
      desc: 'Your progress & next steps',
    },
    {
      to: '/dashboard?tab=projects',
      icon: FolderSearch,
      label: 'Find Projects',
      desc: 'Real work from companies',
    },
    {
      to: '/dashboard?tab=portfolio',
      icon: Trophy,
      label: 'My Achievements',
      desc: 'Verified work you have done',
    },
    {
      to: '/dashboard?tab=notifications',
      icon: Bell,
      label: 'Messages & Alerts',
      desc: 'Updates from your mentor',
    },
    {
      to: '/dashboard?tab=profile',
      icon: UserCircle,
      label: 'My Profile',
      desc: 'Edit your info & skills',
    },
  ],
  mentor: [
    { to: '/dashboard',      icon: LayoutDashboard, label: 'My Home',         desc: 'Overview of your students' },
    { to: '/students',       icon: Users,           label: 'My Students',     desc: 'Students you are guiding' },
    { to: '/notifications',  icon: Bell,            label: 'Messages',        desc: 'Student updates & alerts' },
    { to: '/profile',        icon: UserCircle,      label: 'My Profile',      desc: 'Edit your mentor details' },
  ],
  business: [
    { to: '/dashboard',     icon: LayoutDashboard, label: 'My Home',       desc: 'Your active projects' },
    { to: '/my-projects',   icon: Briefcase,       label: 'My Projects',   desc: 'Projects you have posted' },
    { to: '/notifications', icon: MessageCircle,   label: 'Messages',      desc: 'Student submissions & updates' },
    { to: '/profile',       icon: UserCircle,      label: 'Company Info',  desc: 'Edit company details' },
  ],
  admin: [
    { to: '/admin',         icon: ShieldCheck,   label: 'Control Panel', desc: 'Platform overview' },
    { to: '/admin/matches', icon: Users,          label: 'User Matching', desc: 'Approve mentor-student matches' },
    { to: '/admin/verify',  icon: ClipboardList,  label: 'Verifications', desc: 'Review and approve mentors' },
    { to: '/profile',       icon: UserCircle,     label: 'Admin Profile', desc: 'Your admin account' },
  ],
};

const ROLE_LABELS = {
  student:  { label: 'Student Account',  desc: 'Learning & earning experience' },
  mentor:   { label: 'Industry Mentor', desc: 'Guiding assigned mentees' },
  business: { label: 'Company / Client', desc: 'Posting projects & hiring' },
  admin:    { label: 'Platform Admin',   desc: 'Managing Twin Connect' },
};

export default function SidebarNav() {
  const { user } = useAuth();
  const location = useLocation();
  const items    = ROLE_NAV[user?.role] || ROLE_NAV.student;
  const roleInfo = ROLE_LABELS[user?.role] || ROLE_LABELS.student;

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-20 bottom-0 w-64 bg-[#050A18]/80 backdrop-blur-2xl border-r border-white/[0.06] z-40 py-6 px-4">

      {/* Role Indicator Card */}
      <div className="mb-5 px-4 py-3.5 rounded-[20px] bg-[#0052FF]/10 border border-[#0052FF]/20 backdrop-blur-md">
        <p className="text-[10px] font-mono text-[#0052FF] uppercase tracking-widest font-bold mb-0.5">Logged in as</p>
        <p className="text-[13.5px] font-bold text-white">{roleInfo.label}</p>
        <p className="text-[10px] text-slate-400 mt-0.5">{roleInfo.desc}</p>
      </div>

      <nav aria-label="Main navigation" className="flex-1">
        <ul className="space-y-1.5">
          {items.map(({ to, icon: Icon, label, desc }) => {
            const isActive = location.pathname + location.search === to
              || (to === '/dashboard?tab=overview' && location.pathname === '/dashboard' && !location.search);
            return (
              <li key={to}>
                <NavLink
                  to={to}
                  className={`
                    flex items-center gap-3 px-3.5 py-3 rounded-[18px]
                    transition-all duration-200 group
                    ${isActive
                      ? 'bg-[#0052FF] text-white shadow-[0_4px_20px_rgba(0,82,255,0.35)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }
                  `}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold leading-none truncate">{label}</p>
                    {!isActive && <p className="text-[10px] text-slate-500 mt-0.5 truncate group-hover:text-slate-400">{desc}</p>}
                  </div>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Platform Status */}
      <div className="px-4 py-3.5 rounded-[20px] bg-[#0B1530]/60 border border-white/[0.06] mt-4">
        <p className="text-[10px] font-bold text-[#00C49F] mb-0.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00C49F] animate-pulse" />
          Dual-Verified System Active
        </p>
        <p className="text-[10px] text-slate-500 leading-relaxed">
          All work signed by both company clients and industry mentors.
        </p>
      </div>
    </aside>
  );
}
