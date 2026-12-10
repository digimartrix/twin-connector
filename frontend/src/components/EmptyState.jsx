// EmptyState — High tech sleek empty state display
import React from 'react';

const PRESETS = {
  matching: {
    icon: '⚡',
    title: 'Mentor Matching in Progress',
    description: 'We\'re assigning a verified mentor in your track. You\'ll be notified as soon as your match is finalized.',
  },
  'no-projects': {
    icon: '📂',
    title: 'No Projects Available',
    description: 'Projects in your track will appear here soon.',
  },
  'no-students': {
    icon: '👥',
    title: 'No Active Mentees',
    description: 'Students matched to your guidance will appear here.',
  },
  'no-submissions': {
    icon: '📑',
    title: 'No Submissions Pending',
    description: 'Deliverables from students will appear here for verification.',
  },
  'no-notifications': {
    icon: '🔔',
    title: 'All Caught Up',
    description: 'Your notifications will appear here.',
  },
  'pending-verification': {
    icon: '🛡️',
    title: 'Account Verification Pending',
    description: 'Your business profile is under review by admin before you can post projects.',
  },
};

export default function EmptyState({ preset, icon, title, description, action, className = '' }) {
  const p = preset ? PRESETS[preset] : {};

  const displayIcon  = icon  || p.icon  || '✨';
  const displayTitle = title || p.title || 'Nothing here yet';
  const displayDesc  = description || p.description || '';

  return (
    <div
      className={`
        flex flex-col items-center justify-center text-center
        py-16 px-6 animate-fade-in bg-white/[0.02] border border-white/10 rounded-card
        ${className}
      `}
      role="status"
    >
      <div aria-hidden="true" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl mb-4 shadow-[0_0_20px_rgba(255,255,255,0.05)]">
        {displayIcon}
      </div>
      <h3 className="text-[18px] font-bold text-white mb-2">{displayTitle}</h3>
      <p className="text-[14px] text-slate-400 max-w-sm">{displayDesc}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
