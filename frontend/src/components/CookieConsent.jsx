import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

const CONSENT_KEY = 'tc_cookie_consent_v1';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(CONSENT_KEY);
    if (!saved) setVisible(true);
  }, []);

  function choose(level) {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ level, at: new Date().toISOString() }));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-24 lg:bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 bg-[#0C1220] border border-white/15 rounded-2xl p-4 shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <Shield size={18} className="text-[#10B981] flex-shrink-0 mt-0.5" />
        <div className="space-y-3">
          <p className="text-xs text-slate-200 leading-relaxed">
            Twin Connect uses essential storage for authentication and offline PWA support. Read our{' '}
            <Link to="/cookies" className="text-[#10B981] underline hover:text-white">Cookie Policy</Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-[#10B981] underline hover:text-white">Privacy Policy</Link>.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => choose('essential')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] cursor-pointer"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => choose('all')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#060911] bg-[#10B981] hover:bg-[#059669] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] cursor-pointer"
            >
              Accept All
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

