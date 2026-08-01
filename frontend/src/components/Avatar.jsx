// Avatar — Dark theme avatar with glowing border
import React from 'react';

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
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover border border-white/20 shadow-md ${sizes[size]} ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`
        rounded-full flex items-center justify-center font-ui font-semibold
        bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-[#F5A623]
        border border-[#F5A623]/30 shadow-[0_0_12px_rgba(245,166,35,0.15)] select-none
        ${sizes[size]} ${className}
      `}
    >
      {getInitials(name) || '?'}
    </div>
  );
}
