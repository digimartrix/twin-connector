import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/routes.js';
import mentorshipRoutes from './modules/mentorship/routes.js';
import projectRoutes from './modules/projects/routes.js';
import submissionRoutes from './modules/submissions/routes.js';
import { generalRateLimit } from './middleware/rateLimit.js';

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
app.get(['/health', '/api/health', '/api'], (_req, res) => res.json({ status: 'ok', service: 'twin-connect-api', supabase: 'connected' }));

// ─── Route modules (Mounted at both / and /api/) ──────────────────
const router = express.Router();
// Throttle auth (signup/login brute-force protection) on both mount points
router.use('/auth',        generalRateLimit, authRoutes);
router.use('/mentorships', mentorshipRoutes);
router.use('/projects',    projectRoutes);
router.use('/submissions', submissionRoutes);

import goalRoutes from './modules/mentorship/goal-routes.js';
import applicationRoutes from './modules/projects/application-routes.js';
import portfolioRoutes from './modules/projects/portfolio-routes.js';

router.use('/goals',        goalRoutes);
router.use('/applications', applicationRoutes);
router.use('/students',     portfolioRoutes);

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

