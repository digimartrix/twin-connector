import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';

const router = express.Router();

// GET /submissions — list by role
router.get('/', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    let query = supabase.from('submissions').select(`
      *,
      project:projects(id, title, business_id, track:tracks(name, accent_hex)),
      student:users!student_id(id, full_name)
    `);

    if (role === 'student') query = query.eq('student_id', id);
    // business and mentor filtering handled by RLS

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /submissions/:id — single submission
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('submissions')
      .select(`
        *,
        project:projects(id, title, description, business_id, track:tracks(name, accent_hex)),
        student:users!student_id(id, full_name, email)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Submission not found.' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /submissions/:id/rate — business rates a submission (1-5 stars)
router.post('/:id/rate', requireAuth, requireRole('business'), async (req, res) => {
  try {
    const { rating, feedback } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    // Verify business owns the project for this submission
    const { data: sub } = await supabase
      .from('submissions')
      .select('id, project_id')
      .eq('id', req.params.id)
      .single();

    if (!sub) return res.status(404).json({ error: 'Submission not found.' });

    const { data: project } = await supabase
      .from('projects')
      .select('business_id')
      .eq('id', sub.project_id)
      .single();

    if (project?.business_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your project.' });
    }

    const { data, error } = await supabase
      .from('submissions')
      .update({ business_rating: rating, business_feedback: feedback })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /submissions/:id/endorse — mentor endorses a submission
router.post('/:id/endorse', requireAuth, requireRole('mentor'), async (req, res) => {
  try {
    const { feedback } = req.body;
    const mentorId = req.user.id;

    const { data: sub } = await supabase
      .from('submissions')
      .select('id, student_id')
      .eq('id', req.params.id)
      .single();

    if (!sub) return res.status(404).json({ error: 'Submission not found.' });

    // Verify mentor has active mentorship with this student
    const { data: mship } = await supabase
      .from('mentorships')
      .select('id')
      .eq('mentor_id', mentorId)
      .eq('student_id', sub.student_id)
      .eq('status', 'active')
      .single();

    if (!mship) {
      return res.status(403).json({ error: 'You are not the active mentor for this student.' });
    }

    const { data, error } = await supabase
      .from('submissions')
      .update({ mentor_endorsed: true, mentor_feedback: feedback })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /submissions?needs_review=true — for business/mentor dashboards
router.get('/needs-review', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    let query = supabase.from('submissions').select(`
      *,
      project:projects(id, title),
      student:users!student_id(id, full_name)
    `);

    if (role === 'business') {
      // Submissions on business's projects that have no rating yet
      query = query
        .is('business_rating', null)
        .in('project_id',
          supabase.from('projects').select('id').eq('business_id', id)
        );
    } else if (role === 'mentor') {
      // Submissions from mentor's students not yet endorsed
      query = query
        .eq('mentor_endorsed', false)
        .in('student_id',
          supabase.from('mentorships').select('student_id').eq('mentor_id', id).eq('status', 'active')
        );
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
