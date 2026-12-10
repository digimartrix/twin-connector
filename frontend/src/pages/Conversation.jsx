// Conversation — one mentorship chat thread
import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import OfflineBanner from '../components/OfflineBanner';
import { api } from '../lib/api';
import { useConversation } from '../lib/useConversation';



export default function Conversation() {
  const { id } = useParams();
  const { user } = useAuth();
  const { messages, loading, sending, error, send } = useConversation(id);
  const [other, setOther] = useState(null);
  const [draft, setDraft] = useState('');
  const [notAllowed, setNotAllowed] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (!user?.id || !id) return;
    async function loadPeer() {
      try {
        const data = await api.get('/mentorships');
        const m = (Array.isArray(data) ? data : []).find((x) => x.id === id);
        if (!m) {
          setNotAllowed(true);
          return;
        }
        setOther(user.role === 'mentor' ? m.student : m.mentor);
      } catch (err) {
        console.error('Failed to load conversation:', err);
      }
    }
    loadPeer();
  }, [id, user?.id, user?.role]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, loading]);

  async function handleSend(e) {
    e?.preventDefault();
    const ok = await send(draft);
    if (ok) setDraft('');
  }

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />
      <div className="flex pt-16">
        <SidebarNav />
        <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-2xl">
          <Link to="/messages" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#3B82F6] transition-colors mb-4">
            <ArrowLeft size={14} /> All messages
          </Link>

          {notAllowed ? (
            <div className="p-10 text-center bg-[#0C1220] rounded-3xl border border-white/10">
              <p className="text-white font-bold">Conversation not available</p>
              <p className="text-slate-400 text-xs mt-1">It doesn't exist, or you are not a participant.</p>
            </div>
          ) : (
            <div className="animate-fade-in bg-[#0C1220] rounded-card border border-white/10 overflow-hidden shadow-2xl flex flex-col" style={{ height: 'calc(100vh - 220px)', minHeight: 420 }}>
              {/* Header */}
              <div className="flex items-center gap-3 p-4 border-b border-white/10 bg-[#0C1220]">
                <Avatar name={other?.full_name || '?'} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{other?.full_name || '…'}</p>
                  <p className="text-[11px] text-[#10B981]">Active mentorship</p>
                </div>
              </div>

              {/* Messages */}
              <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
                {loading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-6">
                    <p className="text-sm font-bold text-white">No messages yet</p>
                    <p className="text-xs text-slate-400 mt-1">Say hello — introduce yourself and what you want to work on.</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const mine = m.sender_id === user?.id;
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed break-words
                            ${mine
                              ? 'bg-[#2563EB] text-white rounded-br-md'
                              : 'bg-white/[0.07] text-slate-100 border border-white/10 rounded-bl-md'}
                            ${m.pending ? 'opacity-60' : ''}`}
                        >
                          {!mine && (
                            <p className="text-[10px] font-bold text-slate-400 mb-0.5">
                              {m.sender?.full_name || other?.full_name || ''}
                            </p>
                          )}
                          {m.body}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Composer */}
              <div className="p-3 border-t border-white/10 bg-[#0C1220]">
                {error && (
                  <p className="text-[11px] text-[#FF8A8A] mb-2 px-1">{error}</p>
                )}
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <label htmlFor="chat-input" className="sr-only">Type a message</label>
                  <input
                    id="chat-input"
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message…"
                    maxLength={2000}
                    autoComplete="off"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#060911] border border-white/10 text-white text-[13px] placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                  />
                  <Button type="submit" size="sm" disabled={sending || !draft.trim()} icon={<Send size={14} />}>
                    {sending ? '…' : 'Send'}
                  </Button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
