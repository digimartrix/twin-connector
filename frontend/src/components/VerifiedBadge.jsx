// VerifiedBadge — Solid amber pill badge
import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function VerifiedBadge({ label = 'Dual-Verified', size = 'md' }) {
  const sizeClasses = {
    sm: 'text-[11px] px-3 py-0.5 gap-1',
    md: 'text-[12px] px-3.5 py-1 gap-1.5',
  };

  return (
    <span
      className={`
        inline-flex items-center font-ui font-bold rounded-full
        border border-[#FF9F1C]/40 text-[#FF9F1C] bg-[#FF9F1C]/10
        ${sizeClasses[size] || sizeClasses.md}
      `}
      role="img"
      aria-label="Dual-verified project"
    >
      <ShieldCheck size={size === 'sm' ? 12 : 14} className="text-[#FF9F1C]" />
      {label}
    </span>
  );
}
