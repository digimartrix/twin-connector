import React, { useState, useEffect } from 'react';
import { ShieldCheck, Code2, Building2, UserCheck, CheckCircle2, ArrowUpRight, Lock } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

const STAGES = [
  {
    id: 'brief',
    label: '01 · Brief Assigned',
    status: 'IN PROGRESS',
    statusColor: '#2563EB',
    title: 'Sample: SaaS Analytics Portal',
    org: 'Verified Business Partner · Commercial Brief',
    mentor: 'Assigned Industry Mentor',
    metricLabel: 'Deliverable Scope',
    metricValue: 'REST API + React Telemetry UI',
    progress: 38,
    logs: [
      'Mentor sets milestone: Auth & RBAC schema',
      'Commercial brief scoped by Business Partner',
    ],
  },
  {
    id: 'review',
    label: '02 · Dual Review',
    status: 'VERIFYING',
    statusColor: '#F59E0B',
    title: 'Sample: SaaS Analytics Portal',
    org: 'Verified Business Partner · QA & Code Audit',
    mentor: 'Assigned Industry Mentor',
    metricLabel: 'Audit Checks',
    metricValue: '2 / 2 Reviewers Active',
    progress: 76,
    logs: [
      'Business Partner checks functional acceptance',
      'Industry Mentor audits code quality & tests',
    ],
  },
  {
    id: 'verified',
    label: '03 · Dual-Signed',
    status: 'DUAL-VERIFIED',
    statusColor: '#10B981',
    title: 'Sample: SaaS Analytics Portal',
    org: 'Illustrative Workflow · Business + Mentor Signed',
    mentor: 'Assigned Industry Mentor · Endorsed',
    metricLabel: 'Verification Record',
    metricValue: '2 / 2 Sign-Offs Recorded',
    progress: 100,
    logs: [
      'Business Partner signs off on commercial delivery',
      'Industry Mentor signs off on technical standards',
    ],
  },
];

export default function VerificationGraph() {
  const [activeIdx, setActiveIdx] = useState(2);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STAGES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const stage = STAGES[activeIdx];

  return (
    <div className="relative bg-[#0C1220] border border-white/[0.09] rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_28px_64px_-24px_rgba(0,0,0,0.85)] overflow-hidden">
      {/* Subtle architectural corner glow */}
      <div
        className="absolute -top-24 -right-24 w-56 h-56 rounded-full pointer-events-none transition-colors duration-700 blur-3xl opacity-20"
        style={{ backgroundColor: stage.statusColor }}
      />

      {/* Top Interactive Stage Switcher */}
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.08] relative z-10">
        <div className="flex items-center gap-1.5 flex-wrap">
          {STAGES.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveIdx(idx);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white/[0.1] text-white border border-white/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <span
          className="text-[11px] font-mono font-bold px-2 py-0.5 rounded border transition-colors duration-300"
          style={{
            color: stage.statusColor,
            borderColor: `${stage.statusColor}40`,
            backgroundColor: `${stage.statusColor}14`,
          }}
        >
          {stage.status}
        </span>
      </div>

      {/* Animated SVG Dual-Signature Circuit */}
      <div className="relative py-5 z-10">
        <svg
          viewBox="0 -14 420 158"
          className="w-full h-auto overflow-visible"
          aria-label="Dual verification workflow diagram"
        >
          {/* Connection Paths */}
          <path
            d="M 68 64 C 125 64, 130 28, 185 28"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
          <path
            d="M 68 64 C 125 64, 130 100, 185 100"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
          <path
            d="M 235 28 C 290 28, 295 64, 352 64"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
          <path
            d="M 235 100 C 290 100, 295 64, 352 64"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />

          {/* Animated Signal Flow */}
          <path
            d="M 68 64 C 125 64, 130 28, 185 28"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2"
            className="animate-dash-flow"
            opacity={activeIdx >= 0 ? 0.9 : 0.2}
          />
          <path
            d="M 68 64 C 125 64, 130 100, 185 100"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2"
            className="animate-dash-flow"
            opacity={activeIdx >= 0 ? 0.9 : 0.2}
          />
          <path
            d="M 235 28 C 290 28, 295 64, 352 64"
            fill="none"
            stroke={activeIdx === 2 ? '#10B981' : '#F59E0B'}
            strokeWidth="2"
            className={activeIdx >= 1 ? 'animate-dash-flow' : ''}
            opacity={activeIdx >= 1 ? 0.95 : 0.15}
          />
          <path
            d="M 235 100 C 290 100, 295 64, 352 64"
            fill="none"
            stroke={activeIdx === 2 ? '#10B981' : '#F59E0B'}
            strokeWidth="2"
            className={activeIdx >= 1 ? 'animate-dash-flow' : ''}
            opacity={activeIdx >= 1 ? 0.95 : 0.15}
          />

          {/* Node 1: Student Build */}
          <g transform="translate(20, 40)">
            <rect
              width="48"
              height="48"
              rx="14"
              fill="#111A2E"
              stroke="#2563EB"
              strokeOpacity="0.6"
              strokeWidth="1.5"
            />
            <foreignObject x="0" y="0" width="48" height="48">
              <div className="w-full h-full flex items-center justify-center">
                <Code2 size={18} className="text-[#3B82F6]" />
              </div>
            </foreignObject>
            <text x="24" y="64" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              STUDENT
            </text>
          </g>

          {/* Node 2A: Business Sign-off */}
          <g transform="translate(185, 4)">
            <rect
              width="48"
              height="48"
              rx="14"
              fill="#111A2E"
              stroke={activeIdx >= 1 ? '#F59E0B' : 'rgba(255,255,255,0.15)'}
              strokeWidth="1.5"
            />
            <foreignObject x="0" y="0" width="48" height="48">
              <div className="w-full h-full flex items-center justify-center">
                <Building2 size={18} className="text-[#F59E0B]" />
              </div>
            </foreignObject>
            <text x="24" y="-6" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">
              BUSINESS
            </text>
          </g>

          {/* Node 2B: Mentor Audit */}
          <g transform="translate(185, 76)">
            <rect
              width="48"
              height="48"
              rx="14"
              fill="#111A2E"
              stroke={activeIdx >= 1 ? '#2563EB' : 'rgba(255,255,255,0.15)'}
              strokeWidth="1.5"
            />
            <foreignObject x="0" y="0" width="48" height="48">
              <div className="w-full h-full flex items-center justify-center">
                <UserCheck size={18} className="text-[#3B82F6]" />
              </div>
            </foreignObject>
            <text x="24" y="64" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">
              MENTOR
            </text>
          </g>

          {/* Node 3: Verified Record */}
          <g transform="translate(352, 40)">
            {activeIdx === 2 && (
              <circle
                cx="24"
                cy="24"
                r="26"
                fill="none"
                stroke="#10B981"
                strokeWidth="1.5"
                className="animate-pulse-ring"
              />
            )}
            <rect
              width="48"
              height="48"
              rx="14"
              fill={activeIdx === 2 ? 'rgba(16,185,129,0.14)' : '#111A2E'}
              stroke={activeIdx === 2 ? '#10B981' : 'rgba(255,255,255,0.15)'}
              strokeWidth="1.5"
            />
            <foreignObject x="0" y="0" width="48" height="48">
              <div className="w-full h-full flex items-center justify-center">
                <ShieldCheck
                  size={20}
                  className={`transition-colors duration-300 ${
                    activeIdx === 2 ? 'text-[#10B981]' : 'text-slate-400'
                  }`}
                />
              </div>
            </foreignObject>
            <text x="24" y="64" textAnchor="middle" fill={activeIdx === 2 ? '#10B981' : '#94A3B8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              VERIFIED
            </text>
          </g>
        </svg>
      </div>

      {/* Live Credential Record Card */}
      <div className="bg-[#060911] rounded-xl p-4 border border-white/[0.07] space-y-3 relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-bold text-white">{stage.title}</p>
            <p className="text-[11px] font-mono text-slate-400">{stage.org}</p>
          </div>
          {activeIdx === 2 && <VerifiedBadge size="sm" />}
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400">{stage.metricLabel}</span>
            <span className="text-slate-200 font-semibold">{stage.metricValue}</span>
          </div>
          <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${stage.progress}%`, backgroundColor: stage.statusColor }}
            />
          </div>
        </div>

        {/* Verification Telemetry Logs */}
        <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
          {stage.logs.map((log, i) => (
            <div key={i} className="flex items-center gap-2 text-[11.5px] text-slate-300">
              <CheckCircle2
                size={13}
                className="flex-shrink-0"
                style={{ color: stage.statusColor }}
              />
              <span>{log}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

