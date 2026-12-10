// Messages — conversation list (one per active mentorship)
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import OfflineBanner from '../components/OfflineBanner';
import { api } from '../lib/api';



export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [hasPending, setHasPending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    async function load() {
      try {
        const data = await api.get('/mentorships');
        const list = Array.isArray(data) ? data : [];
        setHasPending(list.some((m) => m.status === 'pending'));
        setConversations(list.filter((m) => m.status === 'active' && m.mentor_id));
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user?.id]);

  const otherParty = (m) => (user?.role === 'mentor' ? m.student : m.mentor) || {};

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-2xl">
          <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-1">
              <MessageCircle size={20} className="text-[#3B82F6]" />
              <h1 className="text-2xl font-bold text-white">Messages</h1>
            </div>
            <p className="text-[11px] text-slate-400 mb-6 ml-8">Direct chat with your mentor or students.</p>

            {loading ? (
              <div className="p-10 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : conversations.length === 0 ? (
              <EmptyState
                preset="no-students"
                icon="💬"
                title={hasPending ? 'Chat unlocks after assignment' : 'No conversations yet'}
                description={
                  user?.role === 'business' || user?.role === 'admin'
                    ? 'Messaging happens between mentors and their students.'
                    : hasPending
                      ? 'Your mentorship request is pending — chat opens once an admin assigns your mentor.'
                      : 'Request a mentor to start chatting.'
                }
              />
            ) : (
              <div className="bg-[#0C1220] rounded-card border border-white/10 overflow-hidden shadow-2xl divide-y divide-white/[0.06]">
                {conversations.map((m) => {
                  const other = otherParty(m);
                  return (
                    <Link
                      key={m.id}
                      to={`/messages/${m.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors"
                    >
                      <Avatar name={other.full_name || '?'} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {other.full_name || 'Unknown'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {m.track?.name || 'Mentorship'}
                        </p>
                      </div>
                      {m.unread_count > 0 && (
                        <span className="min-w-5 h-5 px-1.5 bg-[#3B82F6] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                          {m.unread_count}
                        </span>
                      )}
                      <ChevronRight size={16} className="text-slate-500 flex-shrink-0" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
