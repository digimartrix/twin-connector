import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import { notify } from '../../lib/notify.js';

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

    if (role === 'student') {
      query = query.eq('student_id', id);
    } else if (role === 'business') {
      // Only submissions on the business's own projects (service-role bypasses RLS)
      const { data: projects, error: projErr } = await supabase
        .from('projects').select('id').eq('business_id', id);
      if (projErr) return res.status(400).json({ error: projErr.message });
      const projectIds = (projects || []).map((p) => p.id);
      if (projectIds.length === 0) return res.json([]);
      query = query.in('project_id', projectIds);
    } else if (role === 'mentor') {
      // Only submissions from the mentor's active students
      const { data: mships, error: mshipErr } = await supabase
        .from('mentorships').select('student_id').eq('mentor_id', id).eq('status', 'active');
      if (mshipErr) return res.status(400).json({ error: mshipErr.message });
      const studentIds = (mships || []).map((m) => m.student_id);
      if (studentIds.length === 0) return res.json([]);
      query = query.in('student_id', studentIds);
    }
    // admin sees all

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /submissions/needs-review — for business/mentor dashboards.
// NOTE: must be defined BEFORE /:id so Express matches 'needs-review' here, not as an id.
router.get('/needs-review', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    let query = supabase.from('submissions').select(`
      *,
      project:projects(id, title),
      student:users!student_id(id, full_name)
    `);

    if (role === 'business') {
      // Submissions on business's projects that have no rating yet.
      // .in() needs a resolved id array, not a query builder.
      const { data: projects, error: projErr } = await supabase
        .from('projects').select('id').eq('business_id', id);
      if (projErr) return res.status(400).json({ error: projErr.message });
      const projectIds = (projects || []).map((p) => p.id);
      if (projectIds.length === 0) return res.json([]);
      query = query.is('business_rating', null).in('project_id', projectIds);
    } else if (role === 'mentor') {
      // Submissions from mentor's students not yet endorsed.
      const { data: mships, error: mshipErr } = await supabase
        .from('mentorships').select('student_id').eq('mentor_id', id).eq('status', 'active');
      if (mshipErr) return res.status(400).json({ error: mshipErr.message });
      const studentIds = (mships || []).map((m) => m.student_id);
      if (studentIds.length === 0) return res.json([]);
      query = query.eq('mentor_endorsed', false).in('student_id', studentIds);
    }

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

    // Only participants may read a submission: the student, the owning business,
    // the student's active mentor, or an admin
    const { id: userId, role } = req.user;
    let allowed = role === 'admin' ||
      data.student_id === userId ||
      data.project?.business_id === userId;
    if (!allowed && role === 'mentor') {
      const { data: mship } = await supabase
        .from('mentorships')
        .select('id')
        .eq('mentor_id', userId)
        .eq('student_id', data.student_id)
        .eq('status', 'active')
        .single();
      allowed = !!mship;
    }
    if (!allowed) return res.status(403).json({ error: 'Not authorized to view this submission.' });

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
      .select('id, project_id, student_id')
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
    await notify(sub.student_id, {
      type: 'submission_rated',
      title: `Your work was rated ${rating}/5`,
      message: feedback || 'A company reviewed your submission.',
      link: '/dashboard',
    });
    const { data: mship } = await supabase
      .from('mentorships')
      .select('mentor_id')
      .eq('student_id', sub.student_id)
      .eq('status', 'active')
      .single();
    await notify(mship?.mentor_id, {
      type: 'endorsement_ready',
      title: 'Submission ready for endorsement',
      message: 'The company rated the work — it now needs your sign-off.',
      link: `/submissions/${req.params.id}`,
    });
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
    await notify(sub.student_id, {
      type: 'endorsed',
      title: 'Mentor endorsed your work',
      message: 'Your submission is now dual-verified on your portfolio.',
      link: `/portfolio/${sub.student_id}`,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
