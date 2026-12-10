import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import { notify, notifyAdmins } from '../../lib/notify.js';

const router = express.Router();

// POST /mentorships/request — student requests mentorship
router.post('/request', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { track_id } = req.body;
    const studentId = req.user.id;

    // Check no active/pending mentorship already exists
    const { data: existing } = await supabase
      .from('mentorships')
      .select('id, status')
      .eq('student_id', studentId)
      .in('status', ['pending', 'active'])
      .single();

    if (existing) {
      return res.status(409).json({
        error: 'You already have an active or pending mentorship request.',
        mentorship: existing,
      });
    }

    const { data, error } = await supabase.from('mentorships').insert({
      student_id: studentId,
      track_id,
      status: 'pending',
    }).select().single();

    if (error) return res.status(400).json({ error: error.message });
    await notifyAdmins({
      type: 'mentor_requested',
      title: 'New mentorship request',
      message: `${req.user.full_name || 'A student'} requested a mentor.`,
      link: '/admin',
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /mentorships — student sees own, mentor sees assigned, admin sees all
router.get('/', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    let query = supabase.from('mentorships').select(`
      *,
      student:users!student_id(id, full_name, email),
      mentor:users!mentor_id(id, full_name, email),
      track:tracks(id, name, accent_hex)
    `);

    if (role === 'student') query = query.eq('student_id', id);
    else if (role === 'mentor') query = query.eq('mentor_id', id);
    else if (role === 'business') {
      // Businesses have no relationship to mentorships — fail closed
      return res.status(403).json({ error: 'Business accounts cannot list mentorships.' });
    }
    // admin gets all

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return res.status(400).json({ error: error.message });

    // Attach per-conversation unread counts for the caller
    const ids = (data || []).map((m) => m.id);
    const counts = {};
    if (ids.length > 0) {
      const { data: unread } = await supabase
        .from('messages')
        .select('mentorship_id')
        .in('mentorship_id', ids)
        .neq('sender_id', id)
        .eq('read', false);
      (unread || []).forEach((r) => {
        counts[r.mentorship_id] = (counts[r.mentorship_id] || 0) + 1;
      });
    }
    res.json((data || []).map((m) => ({ ...m, unread_count: counts[m.id] || 0 })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /mentorships/pending — admin only
router.get('/pending', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('mentorships')
      .select(`
        *,
        student:users!student_id(id, full_name, email),
        track:tracks(id, name)
      `)
      .eq('status', 'pending')
      .order('created_at');

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /mentorships/:id/assign — admin assigns a mentor
router.post('/:id/assign', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { mentor_id } = req.body;
    const { id } = req.params;

    // Verify mentor is verified
    const { data: mentorProfile } = await supabase
      .from('mentor_profiles')
      .select('verified, max_students')
      .eq('user_id', mentor_id)
      .single();

    if (!mentorProfile?.verified) {
      return res.status(400).json({ error: 'Mentor is not verified.' });
    }

    // Check mentor capacity
    const { count } = await supabase
      .from('mentorships')
      .select('id', { count: 'exact' })
      .eq('mentor_id', mentor_id)
      .eq('status', 'active');

    const capacity = mentorProfile.max_students ?? 5;
    if (count >= capacity) {
      return res.status(400).json({ error: 'Mentor has reached their student capacity.' });
    }

    const { data, error } = await supabase
      .from('mentorships')
      .update({ mentor_id, status: 'active', started_at: new Date().toISOString() })
      .eq('id', id)
      .eq('status', 'pending')
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'Mentorship not found or already active.' });

    await notify(data.student_id, {
      type: 'mentor_assigned',
      title: 'Mentor assigned',
      message: 'A verified industry mentor has been assigned to you.',
      link: '/dashboard',
    });
    await notify(data.mentor_id, {
      type: 'student_assigned',
      title: 'New student assigned',
      message: 'A new student has been assigned to your mentorship.',
      link: '/students',
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /mentorships/stalled — admin: no activity in 14+ days
router.get('/stalled', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('mentorships')
      .select(`
        *,
        student:users!student_id(id, full_name, email),
        mentor:users!mentor_id(id, full_name, email)
      `)
      .eq('status', 'active')
      .lt('updated_at', cutoff);

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /mentorships/:id/goals — mentor adds goals
router.post('/:id/goals', requireAuth, requireRole('mentor'), async (req, res) => {
  try {
    const { goal_text, due_date } = req.body;
    const { id: mentorship_id } = req.params;

    // Verify mentor owns this mentorship
    const { data: mship } = await supabase
      .from('mentorships')
      .select('id, student_id')
      .eq('id', mentorship_id)
      .eq('mentor_id', req.user.id)
      .eq('status', 'active')
      .single();

    if (!mship) return res.status(403).json({ error: 'Not your mentorship or not active.' });

    const { data, error } = await supabase.from('mentor_goals').insert({
      mentorship_id,
      goal_text,
      due_date,
      status: 'open',
    }).select().single();

    if (error) return res.status(400).json({ error: error.message });
    await notify(mship.student_id, {
      type: 'goal_assigned',
      title: 'New goal from your mentor',
      message: goal_text,
      link: '/dashboard',
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
