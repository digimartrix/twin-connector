// ProgressBar — Flat solid progress fill with rounded pill container (NO GRADIENTS)
import React from 'react';

export default function ProgressBar({ value = 0, max = 100, label, showPercent = true, color = 'teal' }) {
  const pct = Math.min(100, Math.round((value / max) * 100));

  const solidFills = {
    teal: '#00C49F',
    blue: '#0052FF',
    gold: '#FF9F1C',
  };

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex justify-between items-center mb-2 text-[12.5px]">
          {label && <span className="text-slate-400 font-medium">{label}</span>}
          {showPercent && (
            <span className="font-mono text-[#00C49F] font-bold">{pct}%</span>
          )}
        </div>
      )}
      <div
        className="w-full h-2.5 rounded-full overflow-hidden bg-[#060911] p-0.5 border border-white/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={label || 'Progress'}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            backgroundColor: solidFills[color] || solidFills.teal,
          }}
        />
      </div>
    </div>
  );
}
