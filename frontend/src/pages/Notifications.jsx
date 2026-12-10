// Notifications — Dark spatial notification center
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import NotificationItem from '../components/NotificationItem';
import EmptyState from '../components/EmptyState';
import OfflineBanner from '../components/OfflineBanner';
import { useNotifications } from '../lib/useNotifications';



export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications();

  function handleSelect(n) {
    markRead(n.id);
    if (n.link) navigate(n.link);
  }

  return (
    <div className="min-h-screen bg-[#070A11] bg-grid text-white">
      <OfflineBanner />
      <Navbar notificationCount={unreadCount} />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-2xl">
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white">Notifications</h1>
                {unreadCount > 0 && (
                  <span className="w-5 h-5 bg-[#F43F5E] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs font-semibold text-[#F5A623] hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="bg-[#0E1422] rounded-card border border-white/10 overflow-hidden shadow-2xl">
              {loading ? (
                <div className="p-10 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : notifications.length === 0 ? (
                <EmptyState preset="no-notifications" />
              ) : (
                notifications.map(n => (
                  <NotificationItem key={n.id} notification={n} onSelect={handleSelect} />
                ))
              )}
            </div>
          </div>
        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
