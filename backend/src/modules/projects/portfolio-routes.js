import express from 'express';
import { supabase } from '../../lib/supabase.js';

const router = express.Router();

// GET /students/:id/portfolio — public, no auth required
// Returns only dual-verified submissions (business_rating + mentor_endorsed)
router.get('/:id/portfolio', async (req, res) => {
  try {
    const { id: studentId } = req.params;

    // Get student's public profile
    const { data: user } = await supabase
      .from('users')
      .select('id, full_name')
      .eq('id', studentId)
      .eq('role', 'student')
      .single();

    if (!user) return res.status(404).json({ error: 'Student not found.' });

    const { data: studentProfile } = await supabase
      .from('student_profiles')
      .select('college_name, year_of_study, skills, bio, track:tracks(name, accent_hex)')
      .eq('user_id', studentId)
      .single();

    // Only dual-verified submissions
    const { data: submissions } = await supabase
      .from('submissions')
      .select(`
        id, work_link,
        business_rating, business_feedback,
        mentor_endorsed, mentor_feedback,
        created_at,
        project:projects(id, title, description, skills_required, track:tracks(name, accent_hex)),
        business:projects(business:users!business_id(full_name),
                          business_profile:business_profiles!business_id(company_name))
      `)
      .eq('student_id', studentId)
      .eq('mentor_endorsed', true)
      .not('business_rating', 'is', null)
      .order('created_at', { ascending: false });

    res.json({
      student: { ...user, ...studentProfile },
      verified_submissions: submissions || [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
