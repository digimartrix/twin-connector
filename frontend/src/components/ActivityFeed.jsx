// ActivityFeed — recent activity from the user's real notification stream
import React from 'react';
import { useNavigate } from 'react-router-dom';
import NotificationItem from './NotificationItem';
import { useNotifications } from '../lib/useNotifications';



export default function ActivityFeed({ limit = 10 }) {
  const navigate = useNavigate();
  const { notifications, loading, markRead } = useNotifications();
  const items = notifications.slice(0, limit);

  function handleSelect(n) {
    markRead(n.id);
    if (n.link) navigate(n.link);
  }

  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
        <p className="text-white font-bold">No activity yet</p>
        <p className="text-slate-400 text-xs mt-1">Updates across your workspace will appear here.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#0C1220] rounded-3xl border border-white/10 overflow-hidden">
      {items.map(n => (
        <NotificationItem key={n.id} notification={n} onSelect={handleSelect} />
      ))}
    </div>
  );
}
