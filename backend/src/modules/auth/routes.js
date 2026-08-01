import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAuth } from '../../middleware/auth.js';

const router = express.Router();

// POST /auth/signup — create auth user + insert into public.users
router.post('/signup', async (req, res) => {
  try {
    const { email, password, full_name, phone, role } = req.body;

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

    res.status(201).json({ message: 'Account created. Please verify your email.', userId });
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

// PUT /profile/me — upsert role-specific profile
router.put('/profile/me', requireAuth, async (req, res) => {
  try {
    const { id, role } = req.user;
    const updates = req.body;

    // Update display name on users table if provided
    if (updates.full_name || updates.phone) {
      await supabase.from('users').update({
        full_name: updates.full_name,
        phone: updates.phone,
      }).eq('id', id);
    }

    let profileTable;
    if (role === 'student')  profileTable = 'student_profiles';
    if (role === 'mentor')   profileTable = 'mentor_profiles';
    if (role === 'business') profileTable = 'business_profiles';

    if (profileTable) {
      // Remove verified field — only admin can set it
      delete updates.verified;
      const { error } = await supabase.from(profileTable)
        .upsert({ user_id: id, ...updates }, { onConflict: 'user_id' });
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
