// MentorCard — High-precision mentor profile card for Twin Connect
import React from 'react';
import { MessageCircle, Building2, Briefcase, ShieldCheck } from 'lucide-react';
import Avatar from './Avatar';
import Button from './Button';

export default function MentorCard({ mentor, mentorProfile, compact = false }) {
  if (!mentor) return null;

  const waLink = mentor.phone
    ? `https://wa.me/${mentor.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hi, I\'m your mentee on Twin Connect!')}`
    : null;

  if (compact) {
    return (
      <div className="flex items-center gap-3 py-3 border-b border-white/[0.08] last:border-0">
        <Avatar name={mentor.full_name} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-bold text-white truncate">{mentor.full_name}</p>
          {mentorProfile?.company && (
            <p className="text-[12px] text-slate-400 truncate">{mentorProfile.designation} · {mentorProfile.company}</p>
          )}
        </div>
        {waLink && (
          <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="Message on WhatsApp">
            <span className="p-2 rounded-full bg-[#10B981]/15 text-[#10B981] hover:bg-[#10B981]/25 transition-colors flex items-center border border-[#10B981]/30">
              <MessageCircle size={14} />
            </span>
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border-white/[0.1] shadow-2xl">
      <div className="flex items-center gap-4">
        <Avatar name={mentor.full_name} size="xl" />
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-[18px] font-bold text-white">{mentor.full_name}</h3>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck size={12} /> VERIFIED MENTOR
            </span>
          </div>

          {mentorProfile?.designation && (
            <div className="flex items-center gap-2 text-[13px] text-slate-300">
              <Briefcase size={14} className="text-[#F59E0B]" />
              <span>{mentorProfile.designation}</span>
            </div>
          )}
          {mentorProfile?.company && (
            <div className="flex items-center gap-2 text-[13px] text-slate-400 mt-0.5">
              <Building2 size={14} className="text-[#3B82F6]" />
              <span>{mentorProfile.company}</span>
            </div>
          )}
        </div>
      </div>

      {waLink && (
        <Button
          variant="teal"
          size="sm"
          icon={<MessageCircle size={15} />}
          as="a"
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          Direct WhatsApp Chat
        </Button>
      )}
    </div>
  );
}
