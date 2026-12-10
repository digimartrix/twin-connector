// NotificationItem — Dark translucent notification item
import React from 'react';
import { MessageCircle } from 'lucide-react';

const TYPES = {
  mentor_requested:     { icon: '📥', label: 'Mentorship requested' },
  mentor_assigned:      { icon: '🎯', label: 'Mentor assigned' },
  application_received: { icon: '📨', label: 'New applicant' },
  application_accepted: { icon: '✅', label: 'Application accepted' },
  submission_received:  { icon: '📤', label: 'Work submitted' },
  submission_rated:     { icon: '⭐', label: 'Submission reviewed' },
  endorsement_ready:    { icon: '✍️', label: 'Ready for endorsement' },
  endorsed:             { icon: '🏅', label: 'Work endorsed' },
  goal_assigned:        { icon: '🎯', label: 'Goal assigned' },
  goal_completed:       { icon: '✔️', label: 'Goal completed' },
  message_received:     { icon: '💬', label: 'New message' },
  student_assigned:     { icon: '🧑‍🎓', label: 'Student assigned' },
  default:              { icon: '🔔', label: 'Notification' },
};

export default function NotificationItem({ notification, onSelect }) {
  const type = TYPES[notification.type] || TYPES.default;
  const timeStr = new Date(notification.created_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div
      onClick={onSelect ? () => onSelect(notification) : undefined}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={onSelect ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(notification);
        }
      } : undefined}
      className={`
        flex items-start gap-4 p-4 border-b border-white/10 last:border-0
        ${!notification.read ? 'bg-[#F5A623]/5' : ''}
        transition-colors hover:bg-white/5
        ${onSelect ? 'cursor-pointer focus-visible:outline-none focus-visible:bg-white/5' : ''}
      `}
    >
      <span aria-hidden="true" className="text-2xl flex-shrink-0 mt-0.5">{type.icon}</span>
      <div className="flex-1 min-w-0">
        {notification.title && (
          <p className="text-[13.5px] font-bold text-white leading-snug">{notification.title}</p>
        )}
        {notification.message && (
          <p className="text-[13px] text-slate-200 leading-snug mt-0.5">{notification.message}</p>
        )}
        <p className="font-mono text-[11px] text-slate-400 mt-1">{timeStr}</p>
      </div>
      {notification.whatsapp_link && (
        <a
          href={notification.whatsapp_link}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-full text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/20 hover:bg-[#10B981]/20 transition-colors flex-shrink-0"
          title="Open in WhatsApp"
        >
          <MessageCircle size={15} />
        </a>
      )}
    </div>
  );
}
