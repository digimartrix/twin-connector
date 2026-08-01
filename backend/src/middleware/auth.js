import { verifyToken, supabase } from '../lib/supabase.js';

// Attach req.user (with role) to every authenticated request
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header' });
    }
    const token = authHeader.slice(7);
    const user = await verifyToken(token);

    // Fetch role from public.users
    const { data: profile, error } = await supabase
      .from('users')
      .select('role, status, full_name')
      .eq('id', user.id)
      .single();

    if (error || !profile) return res.status(401).json({ error: 'User profile not found' });
    if (profile.status === 'suspended') return res.status(403).json({ error: 'Account suspended' });

    req.user = { id: user.id, email: user.email, ...profile };
    next();
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
}

// Optional auth — sets req.user if token present, skips otherwise
export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const user = await verifyToken(token);
      const { data: profile } = await supabase
        .from('users').select('role, status, full_name').eq('id', user.id).single();
      if (profile) req.user = { id: user.id, email: user.email, ...profile };
    }
  } catch (_) { /* ignore */ }
  next();
}
