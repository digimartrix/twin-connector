import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';

const router = express.Router();

// POST /auth/signup — create auth user + insert into public.users
router.post('/signup', async (req, res) => {
  try {
    const { email, password, full_name, phone, role } = req.body || {};

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password, and full name are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const validRoles = ['student', 'mentor', 'business'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be student, mentor, or business.' });
    }

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (authError) return res.status(400).json({ error: authError.message });

    const userId = authData.user.id;

    // Insert into public.users
    const { error: userError } = await supabase.from('users').insert({
      id: userId,
      role,
      full_name,
      email,
      phone,
      status: 'active',
    });
    if (userError) {
      // Rollback: delete auth user
      await supabase.auth.admin.deleteUser(userId);
      return res.status(400).json({ error: userError.message });
    }

    res.status(201).json({ message: 'Account created. You can now log in.', userId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /auth/login — sign in with email + password
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return res.status(401).json({ error: error.message });

    // Fetch role
    const { data: profile } = await supabase
      .from('users')
      .select('role, full_name, status')
      .eq('id', data.user.id)
      .single();

    if (profile?.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended. Contact support.' });
    }

    if (!data.session) {
      return res.status(200).json({
        message: 'Please verify your email before logging in.',
        user: { id: data.user.id, email: data.user.email, ...profile },
      });
    }

    res.json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: {
        id: data.user.id,
        email: data.user.email,
        ...profile,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /profile/me
router.get('/profile/me', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    let profileTable;
    if (role === 'student')  profileTable = 'student_profiles';
    if (role === 'mentor')   profileTable = 'mentor_profiles';
    if (role === 'business') profileTable = 'business_profiles';

    let profile = null;
    if (profileTable) {
      const { data } = await supabase.from(profileTable).select('*').eq('user_id', id).single();
      profile = data;
    }

    res.json({ user: req.user, profile });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Columns a user may write to their own profile — schema-exact. Everything else
// (user_id, role, verified, status, and unknown junk columns) is dropped.
const PROFILE_COLUMNS = {
  student_profiles: ['college_name', 'year_of_study', 'track_id', 'skills', 'bio', 'resume_url'],
  mentor_profiles: ['company', 'designation', 'track_id', 'years_experience', 'max_students'],
  business_profiles: ['company_name', 'industry', 'website'],
};

// PUT /profile/me — upsert role-specific profile
router.put('/profile/me', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    const updates = req.body || {};

    // Update display fields on users table — only keys actually provided
    const userPatch = {};
    if (updates.full_name !== undefined) userPatch.full_name = updates.full_name;
    if (updates.phone !== undefined) userPatch.phone = updates.phone;
    if (Object.keys(userPatch).length > 0) {
      await supabase.from('users').update(userPatch).eq('id', id);
    }

    let profileTable;
    if (role === 'student')  profileTable = 'student_profiles';
    if (role === 'mentor')   profileTable = 'mentor_profiles';
    if (role === 'business') profileTable = 'business_profiles';

    if (profileTable) {
      // Whitelist columns; user_id always comes from the verified token, never the body
      const patch = { user_id: id };
      for (const col of PROFILE_COLUMNS[profileTable]) {
        if (updates[col] !== undefined) patch[col] = updates[col];
      }
      const { error } = await supabase.from(profileTable)
        .upsert(patch, { onConflict: 'user_id' });
      if (error) return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /tracks — public
router.get('/tracks', async (_req, res) => {
  const { data, error } = await supabase.from('tracks').select('*').order('name');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
