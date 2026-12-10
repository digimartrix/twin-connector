// SubmissionStatusBadge — clear status at a glance
import React from 'react';
import { Clock, CheckCircle2, ShieldCheck } from 'lucide-react';

const STATUSES = {
  awaiting_business: {
    icon: <Clock size={13} />,
    label: 'Awaiting business rating',
    bg: 'bg-seal-gold/10',
    text: 'text-seal-gold-dark',
    border: 'border-seal-gold/30',
  },
  awaiting_mentor: {
    icon: <Clock size={13} />,
    label: 'Awaiting mentor endorsement',
    bg: 'bg-ink-navy/6',
    text: 'text-ink-navy',
    border: 'border-ink-navy/20',
  },
  verified: {
    icon: <ShieldCheck size={13} />,
    label: 'Verified',
    bg: 'bg-growth-teal/10',
    text: 'text-growth-teal',
    border: 'border-growth-teal/30',
  },
  submitted: {
    icon: <CheckCircle2 size={13} />,
    label: 'Submitted',
    bg: 'bg-canvas-grey',
    text: 'text-slate-300',
    border: 'border-ink-navy/10',
  },
};

export function getSubmissionStatus(submission) {
  if (!submission) return 'submitted';
  const rated    = submission.business_rating != null;
  const endorsed = submission.mentor_endorsed;
  if (rated && endorsed) return 'verified';
  if (rated && !endorsed) return 'awaiting_mentor';
  if (!rated) return 'awaiting_business';
  return 'submitted';
}

export default function SubmissionStatusBadge({ submission, status: statusKey }) {
  const key    = statusKey || getSubmissionStatus(submission);
  const status = STATUSES[key] || STATUSES.submitted;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 text-[12px] font-medium
        px-2.5 py-1 rounded-pill border
        ${status.bg} ${status.text} ${status.border}
      `}
      role="status"
    >
      {status.icon}
      {status.label}
    </span>
  );
}
