import rateLimit from 'express-rate-limit';

/** Brute-force protection for login/register. */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { code: 'rate_limited', message: 'Too many attempts, try again later' },
});
