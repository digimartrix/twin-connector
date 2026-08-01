// Card — Modern curved glass panel container (NO HARSH BOXES, NO GRID LINES)
import React from 'react';

export default function Card({ children, className = '', onClick, padding = true }) {
  return (
    <div
      onClick={onClick}
      className={`
        relative bg-[#0B1530]/70 backdrop-blur-xl rounded-[24px] border border-white/[0.08]
        transition-all duration-300 ease-out
        hover:border-[#0052FF]/35 hover:bg-[#0F1C3E]/80 hover:shadow-[0_12px_36px_rgba(0,82,255,0.12)]
        ${onClick ? 'cursor-pointer hover:-translate-y-1' : ''}
        ${padding ? 'p-6' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
