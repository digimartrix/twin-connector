// Track Selection — Modern dark card track selector with demo fallbacks
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { Code, Palette, TrendingUp, BarChart3, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function TrackSelection() {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();
  const [tracks, setTracks] = useState([]);
  const [selected, setSelected] = useState(null);

  React.useEffect(() => {
    supabase.from('tracks').select('*').then(({ data }) => {
      if (data && data.length > 0) {
        setTracks(data);
        setSelected(data[0].id);
      }
    });
  }, []);

  function handleContinue() {
    if (!selected) return;
    const trk = tracks.find(t => t.id === selected) || tracks[0];
    updateProfile({
      track_id: trk.id,
      track: { name: trk.name, accent_hex: trk.accent_hex },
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
          {tracks.map((track, i) => {
            const icons = [Code, Palette, TrendingUp, BarChart3];
            const Icon = icons[i % icons.length];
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
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${track.accent_hex}20`, color: track.accent_hex }}>
                      <Icon size={20} />
                    </div>
                    {isSel && (
                      <span className="w-6 h-6 rounded-full bg-[#00C49F] text-[#070C18] flex items-center justify-center font-bold">
                        <Check size={14} />
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white mb-1.5">{track.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{track.description}</p>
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
