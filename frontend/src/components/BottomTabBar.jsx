// BottomTabBar — Mobile floating dark navigation bar
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, FileText, User, Users, Bell, Briefcase, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ROLE_TABS = {
  student: [
    { to: '/dashboard', icon: Home,     label: 'Home' },
    { to: '/projects',  icon: Search,   label: 'Browse' },
    { to: '/portfolio', icon: FileText, label: 'Portfolio' },
    { to: '/messages',  icon: MessageCircle, label: 'Messages' },
    { to: '/profile',   icon: User,     label: 'Profile' },
  ],
  mentor: [
    { to: '/dashboard', icon: Home,  label: 'Home' },
    { to: '/students',  icon: Users, label: 'Students' },
    { to: '/messages',  icon: MessageCircle, label: 'Messages' },
    { to: '/notifications', icon: Bell, label: 'Alerts' },
    { to: '/profile',   icon: User,  label: 'Profile' },
  ],
  business: [
    { to: '/dashboard',   icon: Home,      label: 'Home' },
    { to: '/my-projects', icon: Briefcase, label: 'Projects' },
    { to: '/notifications', icon: Bell,    label: 'Alerts' },
    { to: '/profile',     icon: User,      label: 'Profile' },
  ],
  admin: [
    { to: '/admin',         icon: Home,  label: 'Home' },
    { to: '/admin/matches', icon: Users, label: 'Matches' },
    { to: '/admin/verify',  icon: Bell,  label: 'Verify' },
    { to: '/profile',       icon: User,  label: 'Profile' },
  ],
};

export default function BottomTabBar() {
  const { user } = useAuth();
  const tabs = ROLE_TABS[user?.role] || [];

  if (!tabs.length) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-3 left-4 right-4 z-40 bg-[#0E1422]/90 backdrop-blur-2xl border border-white/15 rounded-full shadow-2xl p-1"
    >
      <div className="flex items-center justify-around">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex flex-col items-center gap-1 px-4 py-2 rounded-full transition-all duration-200
              ${isActive ? 'text-[#F5A623] bg-[#F5A623]/10 font-medium' : 'text-slate-400 hover:text-white'}
            `}
          >
            {({ isActive }) => (
              <>
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.5} />
                <span className="text-[11px]">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
