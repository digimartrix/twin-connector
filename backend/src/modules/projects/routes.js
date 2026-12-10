import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';
import { notify } from '../../lib/notify.js';
import { applyRateLimit } from '../../middleware/rateLimit.js';

const router = express.Router();

// POST /projects — verified business posts a project
router.post('/', requireAuth, requireRole('business'), async (req, res) => {
  try {
    const { title, description, track_id, skills_required, deadline } = req.body;
    const businessId = req.user.id;

    // Check business is verified
    const { data: bizProfile } = await supabase
      .from('business_profiles')
      .select('verified')
      .eq('user_id', businessId)
      .single();

    if (!bizProfile?.verified) {
      return res.status(403).json({
        error: 'Your business is pending verification. You cannot post projects yet.'
      });
    }

    const { data, error } = await supabase.from('projects').insert({
      business_id: businessId,
      title, description, track_id,
      skills_required: skills_required || [],
      deadline,
      status: 'open',
    }).select().single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /projects/:id — owning business edits content or toggles open/closed.
// Workflow states (in_progress/completed) are owned by the accept/submit flow,
// not by manual edits.
const EDITABLE_PROJECT_COLUMNS = ['title', 'description', 'track_id', 'skills_required', 'deadline'];

router.put('/:id', requireAuth, requireRole('business'), async (req, res) => {
  try {
    const { id: projectId } = req.params;
    const { data: project } = await supabase
      .from('projects')
      .select('id, business_id, status')
      .eq('id', projectId)
      .single();

    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (project.business_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your project.' });
    }

    const patch = {};
    for (const col of EDITABLE_PROJECT_COLUMNS) {
      if (req.body?.[col] !== undefined) patch[col] = req.body[col];
    }

    if (req.body?.status !== undefined) {
      const next = req.body.status;
      const allowed =
        (project.status === 'open' && (next === 'closed' || next === 'open')) ||
        (project.status === 'closed' && (next === 'open' || next === 'closed'));
      if (!allowed) {
        return res.status(400).json({
          error: `Cannot move a ${project.status} project to ${next}. Only open ↔ closed transitions are allowed.`,
        });
      }
      patch.status = next;
    }

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ error: 'Nothing to update.' });
    }

    const { data, error } = await supabase
      .from('projects')
      .update(patch)
      .eq('id', projectId)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /projects/:id — owning business deletes only untouched projects.
// Anything with applications or submissions must be closed instead, so no
// applicant or submission history silently disappears.
router.delete('/:id', requireAuth, requireRole('business'), async (req, res) => {
  try {
    const { id: projectId } = req.params;
    const { data: project } = await supabase
      .from('projects')
      .select('id, business_id')
      .eq('id', projectId)
      .single();

    if (!project) return res.status(404).json({ error: 'Project not found.' });
    if (project.business_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your project.' });
    }

    const [{ count: appCount }, { count: subCount }] = await Promise.all([
      supabase.from('applications').select('id', { count: 'exact', head: true }).eq('project_id', projectId),
      supabase.from('submissions').select('id', { count: 'exact', head: true }).eq('project_id', projectId),
    ]);

    if ((appCount || 0) > 0 || (subCount || 0) > 0) {
      return res.status(409).json({
        error: 'This project has applicants or submissions. Close it instead of deleting so history is preserved.',
      });
    }

    const { error } = await supabase.from('projects').delete().eq('id', projectId);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /projects?track_id=&search=&skills= — all users can browse
router.get('/', async (req, res) => {
  try {
    const { track_id, search, status = 'open' } = req.query;

    let query = supabase
      .from('projects')
      .select(`
        *,
        business:users!business_id(id, full_name),
        track:tracks(id, name, accent_hex)
      `)
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (track_id) query = query.eq('track_id', track_id);
    if (search)   query = query.ilike('title', `%${search}%`);

    const { data, error } = await query;
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /projects/mine (business dashboard) — business sees their own projects.
// NOTE: must be defined BEFORE /:id so Express matches 'mine' here, not as an id.
router.get('/mine', requireAuth, requireRole('business'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*, track:tracks(name, accent_hex)')
      .eq('business_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /projects/:id — project detail
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        business:users!business_id(id, full_name),
        track:tracks(id, name, accent_hex),
        business_profile:business_profiles!business_id(company_name, website, verified)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Project not found.' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /projects/:id/apply — student applies (rate limited, no duplicates)
router.post('/:id/apply', requireAuth, requireRole('student'), applyRateLimit, async (req, res) => {
  try {
    const { cover_note } = req.body;
    const studentId = req.user.id;
    const projectId = req.params.id;

    // Check for duplicate application
    const { data: existing } = await supabase
      .from('applications')
      .select('id, status')
      .eq('project_id', projectId)
      .eq('student_id', studentId)
      .single();

    if (existing) {
      return res.status(409).json({
        error: 'You have already applied to this project.',
        application: existing,
      });
    }

    // Verify project is open
    const { data: project } = await supabase
      .from('projects').select('status, business_id, title').eq('id', projectId).single();

    if (project?.status !== 'open') {
      return res.status(400).json({ error: 'This project is no longer accepting applications.' });
    }

    const { data, error } = await supabase.from('applications').insert({
      project_id: projectId,
      student_id: studentId,
      cover_note,
      status: 'applied',
    }).select().single();

    if (error) return res.status(400).json({ error: error.message });
    await notify(project.business_id, {
      type: 'application_received',
      title: 'New applicant',
      message: `${req.user.full_name || 'A student'} applied to "${project.title || 'your project'}".`,
      link: '/dashboard',
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /projects/:id/submit — accepted student submits work
router.post('/:id/submit', requireAuth, requireRole('student'), applyRateLimit, async (req, res) => {
  try {
    const { work_link, description } = req.body;
    const studentId = req.user.id;
    const projectId = req.params.id;

    // Must have accepted application
    const { data: app } = await supabase
      .from('applications')
      .select('id')
      .eq('project_id', projectId)
      .eq('student_id', studentId)
      .eq('status', 'accepted')
      .single();

    if (!app) {
      return res.status(403).json({ error: 'You must have an accepted application to submit work.' });
    }

    const { data, error } = await supabase.from('submissions').upsert({
      project_id: projectId,
      student_id: studentId,
      work_link,
    }, { onConflict: 'project_id,student_id' }).select().single();

    if (error) return res.status(400).json({ error: error.message });
    const { data: project } = await supabase
      .from('projects').select('business_id, title').eq('id', projectId).single();
    await notify(project?.business_id, {
      type: 'submission_received',
      title: 'Work submitted for review',
      message: `${req.user.full_name || 'A student'} submitted work on "${project?.title || 'your project'}".`,
      link: `/submissions/${data.id}`,
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
