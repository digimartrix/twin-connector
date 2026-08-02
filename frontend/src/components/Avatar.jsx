// Avatar — Enterprise avatar component with custom image upload support & initials fallback
import React from 'react';
import { useAuth } from '../contexts/AuthContext';

function getInitials(name = '') {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const sizes = {
  sm:  'w-8 h-8 text-[11px]',
  md:  'w-10 h-10 text-[13px]',
  lg:  'w-14 h-14 text-[17px]',
  xl:  'w-20 h-20 text-[22px]',
};

export default function Avatar({ name = '', src, size = 'md', className = '' }) {
  const { user, profile } = useAuth() || {};
  const activeSrc = src || profile?.avatar_url || user?.avatar_url;
  const displayName = name || profile?.full_name || user?.full_name || 'User';

  if (activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={displayName}
        className={`rounded-full object-cover border border-[#10B981]/40 shadow-lg ${sizes[size]} ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={displayName}
      className={`
        rounded-full flex items-center justify-center font-ui font-semibold
        bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#18233C] text-[#10B981]
        border border-[#10B981]/30 shadow-[0_0_12px_rgba(16,185,129,0.2)] select-none
        ${sizes[size]} ${className}
      `}
    >
      {getInitials(displayName) || '?'}
    </div>
  );
}
