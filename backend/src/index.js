import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/routes.js';
import mentorshipRoutes from './modules/mentorship/routes.js';
import projectRoutes from './modules/projects/routes.js';
import submissionRoutes from './modules/submissions/routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// ─── Health check (UptimeRobot target) ───────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'twin-connect-api' }));

// ─── Route modules ───────────────────────────────────────────
app.use('/auth',        authRoutes);
app.use('/mentorships', mentorshipRoutes);
app.use('/projects',    projectRoutes);
app.use('/submissions', submissionRoutes);

// Also mount goals and applications at root (per spec)
import goalRoutes from './modules/mentorship/goal-routes.js';
import applicationRoutes from './modules/projects/application-routes.js';
app.use('/goals',        goalRoutes);
app.use('/applications', applicationRoutes);

// Public portfolio endpoint
import portfolioRoutes from './modules/projects/portfolio-routes.js';
app.use('/students',     portfolioRoutes);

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

