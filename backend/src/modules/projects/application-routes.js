import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import { notify } from '../../lib/notify.js';

const router = express.Router();

// POST /applications/:id/accept — business accepts an applicant
router.post('/:id/accept', requireAuth, requireRole('business'), async (req, res) => {
  try {
    const { id: applicationId } = req.params;

    // Verify business owns the project for this application
    const { data: app } = await supabase
      .from('applications')
      .select('id, project_id, student_id, status')
      .eq('id', applicationId)
      .single();

    if (!app) return res.status(404).json({ error: 'Application not found.' });

    const { data: project } = await supabase
      .from('projects')
      .select('business_id')
      .eq('id', app.project_id)
      .single();

    if (project?.business_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your project.' });
    }

    const { data, error } = await supabase
      .from('applications')
      .update({ status: 'accepted' })
      .eq('id', applicationId)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    // Update project status to in_progress
    await supabase.from('projects')
      .update({ status: 'in_progress' })
      .eq('id', app.project_id);

    await notify(app.student_id, {
      type: 'application_accepted',
      title: 'Application accepted',
      message: 'A company accepted your application — you can now submit work.',
      link: `/projects/${app.project_id}`,
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /applications/:id — student withdraws their own pending application.
// Accepted applications are part of an active work relationship and stay.
router.delete('/:id', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { data: app } = await supabase
      .from('applications')
      .select('id, student_id, status')
      .eq('id', req.params.id)
      .single();

    if (!app) return res.status(404).json({ error: 'Application not found.' });
    if (app.student_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your application.' });
    }
    if (app.status !== 'applied') {
      return res.status(400).json({ error: 'Only pending applications can be withdrawn.' });
    }

    const { error } = await supabase.from('applications').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Application withdrawn.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /applications?project_id= — list applications for a project (business)
router.get('/', requireAuth, async (req, res) => {
  try {
    const { project_id } = req.query;
    let query = supabase.from('applications').select(`
      *,
      student:users!student_id(id, full_name, email),
      project:projects!project_id(id, title, business_id)
    `);

    if (req.user.role === 'student') {
      query = query.eq('student_id', req.user.id);
    } else if (req.user.role === 'business' && project_id) {
      // Verify the business owns this project before listing its applicants
      const { data: project } = await supabase
        .from('projects').select('business_id').eq('id', project_id).single();
      if (project?.business_id !== req.user.id) {
        return res.status(403).json({ error: 'Not your project.' });
      }
      query = query.eq('project_id', project_id);
    } else if (req.user.role === 'business') {
      // No filter given: applications across the business's own projects only
      const { data: projects, error: projErr } = await supabase
        .from('projects').select('id').eq('business_id', req.user.id);
      if (projErr) return res.status(400).json({ error: projErr.message });
      const projectIds = (projects || []).map((p) => p.id);
      if (projectIds.length === 0) return res.json([]);
      query = query.in('project_id', projectIds);
    } else if (req.user.role === 'mentor') {
      // Mentors see applications from their active students only
      const { data: mships, error: mshipErr } = await supabase
        .from('mentorships').select('student_id').eq('mentor_id', req.user.id).eq('status', 'active');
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

export default router;
