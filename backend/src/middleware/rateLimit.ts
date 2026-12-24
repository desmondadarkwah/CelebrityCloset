import type { Request, Response, RequestHandler } from 'express';
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Same JSON shape as the rest of our errors
const tooMany = (message: string) => (_req: Request, res: Response) => {
  res.status(429).json({ success: false, message });
};

const common = {
  windowMs: FIFTEEN_MINUTES,
  standardHeaders: 'draft-8' as const,
  legacyHeaders: false,
};

// ---------- Login & register ----------

// Main protection: 5 FAILED attempts per email, per network.
// Someone else's mistakes on another account never affect you.
const accountLimiter = rateLimit({
  ...common,
  limit: 5,
  skipSuccessfulRequests: true, // a successful login doesn't count
  keyGenerator: (req: Request) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${ipKeyGenerator(req.ip ?? '')}:${email}`;
  },
  handler: tooMany('Too many failed attempts for this email. Please try again in 15 minutes.'),
});

// Backup: stops one network trying thousands of different emails
const networkLimiter = rateLimit({
  ...common,
  limit: 50,
  skipSuccessfulRequests: true,
  handler: tooMany('Too many sign-in attempts from your network. Please try again in 15 minutes.'),
});

// Used on /login and /register. Express accepts a list of middleware here
export const authLimiter: RequestHandler[] = [networkLimiter, accountLimiter];

// ---------- Everything else ----------

// Only limits CHANGES (POST/PATCH/DELETE). Browsing is never limited,
// because the Next.js server loads pages from one IP address for all visitors
export const apiLimiter = rateLimit({
  ...common,
  limit: 300,
  skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method),
  handler: tooMany('Too many requests. Please slow down and try again shortly.'),
});

export const checkoutLimiter = rateLimit({
  ...common,
  limit: 20,
  handler: tooMany('Too many checkout attempts. Please try again in a few minutes.'),
});

export const trackingLimiter = rateLimit({
  ...common,
  limit: 30,
  handler: tooMany('Too many tracking lookups. Please try again in a few minutes.'),
});