import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/routes.js';
import mentorshipRoutes from './modules/mentorship/routes.js';
import messageRoutes from './modules/mentorship/message-routes.js';
import projectRoutes from './modules/projects/routes.js';
import submissionRoutes from './modules/submissions/routes.js';
import { generalRateLimit } from './middleware/rateLimit.js';
import { supabase } from './lib/supabase.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security Headers ─────────────────────────────────────────
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// ─── Middleware ───────────────────────────────────────────────
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    // Explicit allowlist only (FRONTEND_URL, comma-separated). No wildcard
    // subdomain matching — add preview URLs to FRONTEND_URL explicitly.
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());

// ─── Health check (UptimeRobot target) ───────────────────────
// Probes the real database connection: 200 when healthy, 503 when degraded.
app.get(['/health', '/api/health', '/api'], async (_req, res) => {
  try {
    const { error } = await supabase.from('tracks').select('id').limit(1);
    if (error) throw error;
    res.json({ status: 'ok', service: 'twin-connect-api', supabase: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', service: 'twin-connect-api', supabase: 'unreachable', error: err.message });
  }
});

// ─── Global throttle (100 req/min, after health so monitors stay unthrottled)
app.use(generalRateLimit);

// ─── Route modules (Mounted at both / and /api/) ──────────────────
const router = express.Router();
router.use('/auth',        authRoutes);
router.use('/mentorships', mentorshipRoutes);
router.use('/mentorships', messageRoutes);
router.use('/projects',    projectRoutes);
router.use('/submissions', submissionRoutes);

import goalRoutes from './modules/mentorship/goal-routes.js';
import applicationRoutes from './modules/projects/application-routes.js';
import portfolioRoutes from './modules/projects/portfolio-routes.js';
import notificationRoutes from './modules/notifications/routes.js';
import adminRoutes from './modules/admin/routes.js';

router.use('/goals',        goalRoutes);
router.use('/applications', applicationRoutes);
router.use('/students',     portfolioRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

app.use('/api', router);
app.use('/', router);

// ─── 404 handler ─────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// ─── Global error handler ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Twin Connect API running on port ${PORT}`);
  });
}

export default app;

