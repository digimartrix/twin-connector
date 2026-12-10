import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import { notify } from '../../lib/notify.js';

const router = express.Router();

// PUT /goals/:id/complete — student or mentor marks goal done
router.put('/:id/complete', requireAuth, requireRole('student', 'mentor'), async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId, role } = req.user;

    // Verify access: student owns the mentorship, or mentor owns the mentorship
    const { data: goal } = await supabase
      .from('mentor_goals')
      .select('id, mentorship_id, status')
      .eq('id', id)
      .single();

    if (!goal) return res.status(404).json({ error: 'Goal not found.' });

    const { data: mship } = await supabase
      .from('mentorships')
      .select('student_id, mentor_id')
      .eq('id', goal.mentorship_id)
      .single();

    if (!mship) return res.status(404).json({ error: 'Mentorship not found.' });

    const allowed = (role === 'student' && mship.student_id === userId) ||
                    (role === 'mentor'  && mship.mentor_id  === userId);

    if (!allowed) return res.status(403).json({ error: 'Not authorized to update this goal.' });

    const { data, error } = await supabase
      .from('mentor_goals')
      .update({ status: 'done' })
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    if (mship.mentor_id && mship.mentor_id !== userId) {
      await notify(mship.mentor_id, {
        type: 'goal_completed',
        title: 'Student completed a goal',
        message: data.goal_text || 'A goal was marked complete.',
        link: '/dashboard',
      });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /goals?mentorship_id=... — list goals for a mentorship
router.get('/', requireAuth, async (req, res) => {
  try {
    const { mentorship_id } = req.query;
    if (!mentorship_id) return res.status(400).json({ error: 'mentorship_id is required.' });

    // Only the mentorship's student, mentor, or an admin may list its goals
    const { id: userId, role } = req.user;
    if (role !== 'admin') {
      const { data: mship } = await supabase
        .from('mentorships')
        .select('student_id, mentor_id')
        .eq('id', mentorship_id)
        .single();
      if (!mship) return res.status(404).json({ error: 'Mentorship not found.' });
      if (mship.student_id !== userId && mship.mentor_id !== userId) {
        return res.status(403).json({ error: 'Not authorized to view these goals.' });
      }
    }

    const { data, error } = await supabase
      .from('mentor_goals')
      .select('*')
      .eq('mentorship_id', mentorship_id)
      .order('due_date', { ascending: true });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
