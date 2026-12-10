// OfflineBanner — PWA offline indicator
import React, { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    function goOffline() { setIsOffline(true); }
    function goOnline()  { setIsOffline(false); }
    window.addEventListener('offline', goOffline);
    window.addEventListener('online',  goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online',  goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-0 left-0 right-0 z-[60] bg-[#B45309] text-white px-4 py-2.5 flex items-center justify-center gap-2 text-[13px] font-medium"
    >
      <WifiOff size={15} />
      <span>You're offline — some actions are disabled. Your data will sync when you reconnect.</span>
    </div>
  );
}
