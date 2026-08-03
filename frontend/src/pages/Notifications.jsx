// Notifications — Dark spatial notification center
import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import NotificationItem from '../components/NotificationItem';
import EmptyState from '../components/EmptyState';
import OfflineBanner from '../components/OfflineBanner';



export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // In the future: Fetch notifications from Supabase
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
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
              {notifications.length === 0 ? (
                <EmptyState preset="no-notifications" />
              ) : (
                notifications.map(n => (
                  <NotificationItem key={n.id} notification={n} />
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
