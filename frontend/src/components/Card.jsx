// Card — Modern curved glass panel container (NO HARSH BOXES, NO GRID LINES)
import React from 'react';

export default function Card({ children, className = '', onClick, padding = true, ariaLabel }) {
  const interactive = typeof onClick === 'function';
  return (
    <div
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? ariaLabel : undefined}
      onKeyDown={interactive ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e);
        }
      } : undefined}
      className={`
        relative bg-[#0C1220] rounded-2xl border border-white/[0.08]
        shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]
        transition-all duration-250 ease-out
        hover:border-[#2563EB]/35 hover:bg-[#111A2E] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_12px_32px_-12px_rgba(0,0,0,0.65)]
        ${onClick ? 'cursor-pointer hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]' : ''}
        ${padding ? 'p-6' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
