// TrackTag — Soft pill tag with flat solid colors
import React from 'react';

const TRACK_STYLES = {
  'Tech / Web Development':  { bg: 'rgba(0, 82, 255, 0.15)',  border: 'rgba(0, 82, 255, 0.35)',  text: '#60A5FA', dot: '#0052FF' },
  'Design / UI-UX':          { bg: 'rgba(0, 196, 159, 0.15)', border: 'rgba(0, 196, 159, 0.35)', text: '#2DD4BF', dot: '#00C49F' },
  'Marketing / Business':    { bg: 'rgba(255, 159, 28, 0.15)', border: 'rgba(255, 159, 28, 0.35)', text: '#FBBF24', dot: '#FF9F1C' },
  'Data / Analytics':        { bg: 'rgba(147, 51, 234, 0.15)', border: 'rgba(147, 51, 234, 0.35)', text: '#C084FC', dot: '#A855F7' },
};

export default function TrackTag({ name, size = 'sm' }) {
  const style = TRACK_STYLES[name] || {
    bg: 'rgba(0, 196, 159, 0.15)',
    border: 'rgba(0, 196, 159, 0.3)',
    text: '#2DD4BF',
    dot: '#00C49F'
  };

  const sizeClass = size === 'sm'
    ? 'text-[11px] px-3 py-0.5 gap-1.5'
    : 'text-[12.5px] px-3.5 py-1 gap-2';

  return (
    <span
      className={`inline-flex items-center font-ui font-bold rounded-full border ${sizeClass}`}
      style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: style.dot }}
      />
      {name}
    </span>
  );
}
