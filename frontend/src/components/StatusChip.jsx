// StatusChip — Glowing dark status pills
import React from 'react';

const PRESETS = {
  open:        'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
  in_progress: 'bg-[#F5A623]/15 text-[#F5A623] border-[#F5A623]/30 shadow-[0_0_10px_rgba(245,166,35,0.2)]',
  completed:   'bg-white/10 text-white border-white/20',
  closed:      'bg-slate-800 text-slate-400 border-slate-700',
  active:      'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
  pending:     'bg-[#F5A623]/15 text-[#F5A623] border-[#F5A623]/30',
  accepted:    'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
  rejected:    'bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30',
  verified:    'bg-[#F5A623]/20 text-[#F5A623] border-[#F5A623]/40 shadow-[0_0_12px_rgba(245,166,35,0.3)]',
};

const LABELS = {
  open: 'Open', in_progress: 'In Progress', completed: 'Completed',
  closed: 'Closed', active: 'Active', pending: 'Pending',
  accepted: 'Accepted', rejected: 'Rejected', verified: 'Verified',
};

export default function StatusChip({ status, label, className = '' }) {
  const style = PRESETS[status] || 'bg-white/10 text-slate-300 border-white/10';
  const displayLabel = label || LABELS[status] || status;

  return (
    <span
      className={`
        inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5
        rounded-pill border uppercase tracking-wider ${style} ${className}
      `}
    >
      {displayLabel}
    </span>
  );
}
