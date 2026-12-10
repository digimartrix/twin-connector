import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from './api';
import { supabase } from './supabase';

// One mentorship conversation: backend load, realtime append, optimistic send,
// marks the other party's messages read while open.
export function useConversation(mentorshipId) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const userRef = useRef(user);
  userRef.current = user;

  const markRead = useCallback(async () => {
    if (!mentorshipId || !userRef.current?.id) return;
    try {
      await api.put(`/mentorships/${mentorshipId}/messages/read`, {});
      setMessages((prev) =>
        prev.map((m) => (m.sender_id === userRef.current.id ? m : { ...m, read: true }))
      );
    } catch {
      // Non-fatal: unread badge just stays until next open
    }
  }, [mentorshipId]);

  const load = useCallback(async () => {
    if (!mentorshipId || !user?.id) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.get(`/mentorships/${mentorshipId}/messages`);
      setMessages(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [mentorshipId, user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!mentorshipId || !user?.id) return;
    markRead();
    const channel = supabase
      .channel(`messages_${mentorshipId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages', filter: `mentorship_id=eq.${mentorshipId}`,
      }, (payload) => {
        const row = payload.new;
        if (!row) return;
        // Skip echo of our own optimistic message (replaced by server row below)
        setMessages((prev) => {
          if (prev.some((m) => m.id === row.id)) return prev;
          return [...prev.filter((m) => !(m.pending && m.sender_id === row.sender_id && m.body === row.body)), row];
        });
        if (row.sender_id !== userRef.current?.id) markRead();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [mentorshipId, user?.id, markRead]);

  async function send(body) {
    const text = (body || '').trim();
    if (!text || !mentorshipId || sending) return false;
    setSending(true);
    setError('');
    const tempId = `pending-${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: tempId, pending: true, mentorship_id: mentorshipId,
      sender_id: user.id, body: text, read: false, created_at: new Date().toISOString(),
    }]);
    try {
      const saved = await api.post(`/mentorships/${mentorshipId}/messages`, { body: text });
      setMessages((prev) => prev.map((m) => (m.id === tempId ? saved : m)));
      return true;
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  return { messages, loading, sending, error, send };
}
