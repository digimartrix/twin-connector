import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/roleGuard.js';

const router = express.Router();

// GET /admin/stats — platform analytics snapshot (admin only).
// Totals are exact (count queries); breakdowns scan at most 5000 recent rows,
// plenty for this stage — revisit with materialized views past that scale.
router.get('/stats', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const countOf = async (table, filters = {}) => {
      let q = supabase.from(table).select('id', { count: 'exact', head: true });
      for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
      const { count, error } = await q;
      if (error) throw error;
      return count || 0;
    };

    const [
      userCount, mentorshipCount, applicationCount, submissionCount, projectCount,
      students, mentors, businesses, admins,
      users, applications, submissions, mentorships, projects, tracks,
    ] = await Promise.all([
      countOf('users'),
      countOf('mentorships'),
      countOf('applications'),
      countOf('submissions'),
      countOf('projects'),
      countOf('users', { role: 'student' }),
      countOf('users', { role: 'mentor' }),
      countOf('users', { role: 'business' }),
      countOf('users', { role: 'admin' }),
      supabase.from('users').select('created_at').order('created_at', { ascending: false }).limit(2000),
      supabase.from('applications').select('status').limit(2000),
      supabase.from('submissions').select('business_rating, mentor_endorsed').limit(2000),
      supabase.from('mentorships').select('status').limit(2000),
      supabase.from('projects').select('track_id').limit(2000),
      supabase.from('tracks').select('id, name'),
    ]);

    // Signups per day, trailing 14 days, zero-filled
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      days.push({ date: d.toISOString().slice(0, 10), count: 0 });
    }
    const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
    for (const u of users.data || []) {
      const day = (u.created_at || '').slice(0, 10);
      if (byDate[day]) byDate[day].count++;
    }

    const tally = (rows, key) => {
      const out = {};
      for (const r of rows || []) out[r[key]] = (out[r[key]] || 0) + 1;
      return out;
    };
    const appStatus = tally(applications.data, 'status');
    const mshipStatus = tally(mentorships.data, 'status');

    const rated = (submissions.data || []).filter((s) => s.business_rating != null);
    const endorsed = rated.filter((s) => s.mentor_endorsed);
    const avgRating = rated.length
      ? Math.round((rated.reduce((a, s) => a + s.business_rating, 0) / rated.length) * 10) / 10
      : null;

    const trackName = Object.fromEntries((tracks.data || []).map((t) => [t.id, t.name]));
    const perTrack = {};
    for (const p of projects.data || []) {
      const name = trackName[p.track_id] || 'Unassigned';
      perTrack[name] = (perTrack[name] || 0) + 1;
    }

    res.json({
      totals: {
        users: userCount, mentorships: mentorshipCount, applications: applicationCount,
        submissions: submissionCount, projects: projectCount,
      },
      usersByRole: { student: students, mentor: mentors, business: businesses, admin: admins },
      signupsLast14Days: days,
      funnel: {
        applied: appStatus.applied || 0,
        accepted: appStatus.accepted || 0,
        submitted: submissionCount,
        rated: rated.length,
        endorsed: endorsed.length,
      },
      mentorshipsByStatus: {
        pending: mshipStatus.pending || 0,
        active: mshipStatus.active || 0,
        completed: mshipStatus.completed || 0,
        ended: mshipStatus.ended || 0,
      },
      projectsByTrack: Object.entries(perTrack)
        .map(([track, count]) => ({ track, count }))
        .sort((a, b) => b.count - a.count),
      avgRating,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
