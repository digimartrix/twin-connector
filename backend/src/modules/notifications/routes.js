import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';

const router = express.Router();

// GET /notifications — own alerts, newest first.
// ?unread=true → unread only. ?count_only=true → { unreadCount } (navbar badge).
router.get('/', requireAuth, async (req, res) => {
  try {
    const { id } = req.user;
    const { unread, count_only, limit } = req.query;

    if (count_only === 'true') {
      const { count, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', id)
        .eq('read', false);
      if (error) return res.status(400).json({ error: error.message });
      return res.json({ unreadCount: count || 0 });
    }

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', id)
      .order('created_at', { ascending: false })
      .limit(Math.min(parseInt(limit, 10) || 50, 100));

    if (unread === 'true') query = query.eq('read', false);

    const { data, error } = await query;
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /notifications/read-all — mark all own alerts read
router.put('/read-all', requireAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', req.user.id)
      .eq('read', false);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /notifications/:id/read — mark one own alert read
router.put('/:id/read', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('id');
    if (error) return res.status(400).json({ error: error.message });
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Notification not found.' });
    }
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
