import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from './api';
import { supabase } from './supabase';

// Shared notifications state: loads via backend (works under any RLS),
// refreshes live over realtime, marks read optimistically.
export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user?.id) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    try {
      const data = await api.get('/notifications');
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
    if (!user?.id) return;
    const channel = supabase
      .channel(`notifications_${user.id}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}`,
      }, load)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, load]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function markRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await api.put(`/notifications/${id}/read`, {});
    } catch (err) {
      console.error('Failed to mark notification read:', err);
      load();
    }
  }

  async function markAllRead() {
    const prev = notifications;
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    try {
      await api.put('/notifications/read-all', {});
    } catch (err) {
      console.error('Failed to mark all read:', err);
      setNotifications(prev);
    }
  }

  return { notifications, unreadCount, loading, markRead, markAllRead, reload: load };
}
