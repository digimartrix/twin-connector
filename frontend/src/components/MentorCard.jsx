import React from 'react';
import { MessageCircle, Building2, Briefcase, Mail } from 'lucide-react';
import Avatar from './Avatar';
import Button from './Button';

export default function MentorCard({ mentor, mentorProfile, compact = false }) {
  if (!mentor) return null;

  const waLink = mentor.phone
    ? `https://wa.me/${mentor.phone.replace(/\D/g, '')}?text=${encodeURIComponent("Hi, I'm your mentee on Twin Connect!")}`
    : null;

  if (compact) {
    return (
      <div className="flex items-center gap-3 py-3 border-b border-white/[0.08] last:border-0">
        <Avatar name={mentor.full_name} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-bold text-white truncate">{mentor.full_name}</p>
          <p className="text-[12px] text-slate-400 truncate">
            {mentorProfile?.designation || 'Industry Mentor'}
            {mentorProfile?.company ? ` · ${mentorProfile.company}` : ''}
          </p>
        </div>
        {waLink && (
          <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="Message on WhatsApp">
            <span className="p-2 rounded-lg bg-[#10B981]/10 text-[#10B981] hover:bg-[#10B981]/20 transition-colors flex items-center border border-[#10B981]/25">
              <MessageCircle size={14} />
            </span>
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#0C1220] border border-white/[0.08] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
      <div className="flex items-center gap-4">
        <Avatar name={mentor.full_name} size="lg" />
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base font-bold text-white">{mentor.full_name}</h3>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25 uppercase tracking-wider">
              Verified Mentor
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Briefcase size={13} className="text-slate-400" />
              {mentorProfile?.designation || 'Industry Practitioner'}
            </span>
            {mentorProfile?.company && (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Building2 size={13} className="text-slate-400" />
                {mentorProfile.company}
              </span>
            )}
            {mentor.email && (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Mail size={13} className="text-slate-400" />
                {mentor.email}
              </span>
            )}
          </div>
        </div>
      </div>

      {waLink && (
        <Button
          variant="success"
          size="sm"
          icon={<MessageCircle size={14} />}
          as="a"
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp Chat
        </Button>
      )}
    </div>
  );
}
