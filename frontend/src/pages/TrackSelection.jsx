// Track Selection — Modern dark card track selector with demo fallbacks
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { Code, Palette, TrendingUp, BarChart3, Check } from 'lucide-react';

const DEMO_TRACKS = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'Tech / Web Development', desc: 'Build production web applications, micro-services, and cloud backend APIs.', icon: Code, accent: '#0052FF' },
  { id: '22222222-2222-2222-2222-222222222222', name: 'Design / UI-UX', desc: 'Craft modern spatial user experiences, design systems, and prototypes.', icon: Palette, accent: '#00C49F' },
  { id: '33333333-3333-3333-3333-333333333333', name: 'Marketing / Business', desc: 'Scale real startups through performance campaigns and growth loops.', icon: TrendingUp, accent: '#FF9F1C' },
  { id: '44444444-4444-4444-4444-444444444444', name: 'Data / Analytics', desc: 'Extract quantitative insights, real-time dashboards, and metric models.', icon: BarChart3, accent: '#8B5CF6' },
];

export default function TrackSelection() {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(DEMO_TRACKS[0].id);

  function handleContinue() {
    const trk = DEMO_TRACKS.find(t => t.id === selected) || DEMO_TRACKS[0];
    updateProfile({
      track_id: trk.id,
      track: { name: trk.name, accent_hex: trk.accent },
    });
    navigate('/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#070C18] bg-grid flex flex-col items-center justify-center px-4 py-12 text-white font-ui">
      <div className="w-full max-w-2xl animate-fade-in">
        <div className="text-center mb-10">
          <span className="text-[11px] font-mono font-bold text-[#00C49F] bg-[#00C49F]/10 border border-[#00C49F]/30 px-4 py-1.5 rounded-full uppercase tracking-wider">
            STEP 1 OF 2 · ONBOARDING
          </span>
          <h1 className="text-3xl font-bold text-white mt-3 mb-2">Select Your Specialization Track</h1>
          <p className="text-slate-400 text-xs max-w-md mx-auto">
            This aligns your assigned industry mentor and recommended commercial project briefs.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {DEMO_TRACKS.map(track => {
            const Icon = track.icon;
            const isSel = selected === track.id;
            return (
              <div
                key={track.id}
                onClick={() => setSelected(track.id)}
                className={`
                  p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between
                  ${isSel
                    ? 'bg-[#0E1626] border-[#00C49F] shadow-[0_0_25px_rgba(0,196,159,0.25)]'
                    : 'bg-[#0E1626]/60 border-white/10 hover:border-white/20'
                  }
                `}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${track.accent}20`, color: track.accent }}>
                      <Icon size={20} />
                    </div>
                    {isSel && (
                      <span className="w-6 h-6 rounded-full bg-[#00C49F] text-[#070C18] flex items-center justify-center font-bold">
                        <Check size={14} />
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white mb-1.5">{track.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{track.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <Button size="lg" onClick={handleContinue}>
            Confirm Specialization & Enter Workspace →
          </Button>
        </div>
      </div>
    </div>
  );
}
