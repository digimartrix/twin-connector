import rateLimit from 'express-rate-limit';

// Rate limit for apply + submit endpoints: 20 per day per student
export const applyRateLimit = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 20,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: { error: 'Too many applications today. Please try again tomorrow.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limit: 100 requests per minute
export const generalRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: { error: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});
