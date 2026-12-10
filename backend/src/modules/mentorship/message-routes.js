import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import { notify } from '../../lib/notify.js';

const router = express.Router();

// One conversation per mentorship. Only the student + mentor participate.

// Load the mentorship or 404 (used by every route below)
async function getMentorship(mentorshipId) {
  const { data } = await supabase
    .from('mentorships')
    .select('id, student_id, mentor_id, status')
    .eq('id', mentorshipId)
    .single();
  return data;
}

function isParticipant(mship, userId) {
  return mship && (mship.student_id === userId || mship.mentor_id === userId);
}

// GET /mentorships/:id/messages — latest messages, oldest first
router.get('/:id/messages', requireAuth, async (req, res) => {
  try {
    const mship = await getMentorship(req.params.id);
    if (!mship) return res.status(404).json({ error: 'Conversation not found.' });
    if (!isParticipant(mship, req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not a participant in this conversation.' });
    }

    const { data, error } = await supabase
      .from('messages')
      .select('id, mentorship_id, sender_id, body, read, created_at, sender:users!sender_id(id, full_name)')
      .eq('mentorship_id', req.params.id)
      .order('created_at', { ascending: true })
      .limit(200);

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /mentorships/:id/messages — send as yourself (participants only)
router.post('/:id/messages', requireAuth, async (req, res) => {
  try {
    const body = (req.body?.body || '').trim();
    if (!body) return res.status(400).json({ error: 'Message cannot be empty.' });
    if (body.length > 2000) return res.status(400).json({ error: 'Message is too long (max 2000 characters).' });

    const mship = await getMentorship(req.params.id);
    if (!mship) return res.status(404).json({ error: 'Conversation not found.' });
    if (!isParticipant(mship, req.user.id)) {
      return res.status(403).json({ error: 'Only the student and mentor can message here.' });
    }

    const { data, error } = await supabase
      .from('messages')
      .insert({ mentorship_id: req.params.id, sender_id: req.user.id, body })
      .select('id, mentorship_id, sender_id, body, read, created_at')
      .single();

    if (error) return res.status(400).json({ error: error.message });

    const recipientId = req.user.id === mship.student_id ? mship.mentor_id : mship.student_id;
    await notify(recipientId, {
      type: 'message_received',
      title: `New message from ${req.user.full_name || 'your ' + (req.user.role === 'student' ? 'mentee' : 'mentor')}`,
      message: body.length > 120 ? body.slice(0, 120) + '…' : body,
      link: `/messages/${req.params.id}`,
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /mentorships/:id/messages/read — mark the other party's messages read
router.put('/:id/messages/read', requireAuth, async (req, res) => {
  try {
    const mship = await getMentorship(req.params.id);
    if (!mship) return res.status(404).json({ error: 'Conversation not found.' });
    if (!isParticipant(mship, req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not a participant in this conversation.' });
    }

    // PostgREST "not equal" via two queries would be wasteful; fetch-then-update
    // is fine at this scale, but a single filtered update is cleaner:
    const { error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('mentorship_id', req.params.id)
      .neq('sender_id', req.user.id)
      .eq('read', false);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Conversation marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
