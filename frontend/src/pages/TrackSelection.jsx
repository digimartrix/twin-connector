// Track Selection — Modern dark card track selector with demo fallbacks
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { Code, Palette, TrendingUp, BarChart3, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function iconForTrack(name = '') {
  const n = name.toLowerCase();
  if (/(design|ui|ux|art)/.test(n)) return Palette;
  if (/(market|business|sales|growth)/.test(n)) return TrendingUp;
  if (/(data|analy|ml|ai|machine)/.test(n)) return BarChart3;
  return Code;
}

export default function TrackSelection() {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();
  const [tracks, setTracks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data, error: err } = await supabase.from('tracks').select('*').order('name');
        if (cancelled) return;
        if (err) throw new Error(err.message);
        if (!data || data.length === 0) {
          setError('No specialization tracks are available yet. Please try again later.');
          return;
        }
        setTracks(data);
        // Preselect the track hinted from the landing page enroll button, if any
        let hint = null;
        try {
          hint = localStorage.getItem('tc_track_hint');
          localStorage.removeItem('tc_track_hint');
        } catch { /* private mode: no hint */ }
        const hinted = hint && data.find(t => t.name === hint);
        setSelected(hinted ? hinted.id : data[0].id);
      } catch (err) {
        if (!cancelled) setError(`Could not load tracks: ${err.message}`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  async function handleContinue() {
    if (!selected || saving) return;
    const trk = tracks.find(t => t.id === selected);
    if (!trk) return;
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        track_id: trk.id,
        track: { name: trk.name, accent_hex: trk.accent_hex },
      });
      navigate('/onboarding/profile');
    } catch (err) {
      setError(`Could not save your track: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060911] bg-grid flex flex-col items-center justify-center px-4 py-12 text-white font-ui">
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

        {loading ? (
          <div className="flex items-center justify-center py-16 mb-8">
            <div className="w-10 h-10 border-2 border-[#00C49F] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
        <div className="grid sm:grid-cols-2 gap-4 mb-8" role="radiogroup" aria-label="Specialization track">
          {tracks.map((track) => {
            const Icon = iconForTrack(track.name);
            const isSel = selected === track.id;
            return (
              <div
                key={track.id}
                role="radio"
                aria-checked={isSel}
                tabIndex={0}
                onClick={() => setSelected(track.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(track.id);
                  }
                }}
                className={`
                  p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C49F]
                  ${isSel
                    ? 'bg-[#0C1220] border-[#00C49F] shadow-[0_0_25px_rgba(0,196,159,0.25)]'
                    : 'bg-[#0C1220]/60 border-white/10 hover:border-white/20'
                  }
                `}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${track.accent_hex}20`, color: track.accent_hex }}>
                      <Icon size={20} />
                    </div>
                    {isSel && (
                      <span className="w-6 h-6 rounded-full bg-[#00C49F] text-[#060911] flex items-center justify-center font-bold">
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
        )}

        {error && (
          <p className="text-center text-[12px] text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2.5 rounded-xl mb-6 max-w-md mx-auto">
            {error}
          </p>
        )}

        <div className="flex justify-center">
          <Button size="lg" onClick={handleContinue} disabled={loading || saving || !selected} loading={saving}>
            Save & Continue to Profile →
          </Button>
        </div>
      </div>
    </div>
  );
}
