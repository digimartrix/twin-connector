import { Router } from 'express';
import { supabase } from '../index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// POST /auth/signup — Create user record directly & auto-confirm/instant login
router.post('/signup', async (req, res, next) => {
  try {
    const { email, full_name, role, phone, password } = req.body;

    if (!email || !full_name || !role) {
      return res.status(400).json({ error: 'Email, full_name, and role are required.' });
    }

    if (!['student', 'mentor', 'business', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    // Attempt to signup user in Supabase Auth with password or auto-confirm
    const pwd = password || 'TwinConnect2026!';
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: pwd,
      options: {
        data: { full_name, role },
      },
    });

    if (authError && !authError.message.includes('already registered')) {
      return res.status(400).json({ error: authError.message });
    }

    // Upsert to public.users table
    const userId = authData?.user?.id;
    if (userId) {
      const { error: dbError } = await supabase
        .from('users')
        .upsert({
          id: userId,
          email,
          full_name,
          role,
          phone: phone || null,
        }, { onConflict: 'id' });

      if (dbError) {
        console.error('Database user creation error:', dbError);
      }
    }

    return res.status(200).json({
      message: 'Account created successfully!',
      user: { email, full_name, role, id: userId },
    });
  } catch (err) {
    next(err);
  }
});

// GET /auth/profile/me
router.get('/profile/me', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const { data: userRow } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    let profile = null;
    if (role === 'student') {
      const { data } = await supabase
        .from('student_profiles')
        .select('*, track:tracks(*)')
        .eq('user_id', userId)
        .single();
      profile = data;
    } else if (role === 'mentor') {
      const { data } = await supabase
        .from('mentor_profiles')
        .select('*, track:tracks(*)')
        .eq('user_id', userId)
        .single();
      profile = data;
    } else if (role === 'business') {
      const { data } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      profile = data;
    }

    return res.json({
      user: userRow || req.user,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

// GET /auth/tracks
router.get('/tracks', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .order('name');
    if (error) throw error;
    return res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
