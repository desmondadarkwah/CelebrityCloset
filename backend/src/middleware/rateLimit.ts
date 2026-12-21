import { rateLimit } from 'express-rate-limit';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Strict: for login and register
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10, // 10 attempts per 15 minutes per visitor
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again in 15 minutes.',
  },
});

// Relaxed: for the whole API, to stop bots hammering the server
export const apiLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please slow down.',
  },
});

// Checkout: stops bots from holding all the stock with fake checkouts
export const checkoutLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many checkout attempts. Please wait a few minutes.',
  },
});