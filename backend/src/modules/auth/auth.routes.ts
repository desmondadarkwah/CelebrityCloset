import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth } from '../../middleware/auth';
import { registerSchema, loginSchema } from './auth.validation';
import { forgotPasswordSchema, resetPasswordSchema } from './passwordReset.validation';
import { register, login, logout, me } from './auth.controller';
import { requestPasswordReset, resetPassword } from './passwordReset.service';
import { authLimiter } from '../../middleware/rateLimit';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

// Forgot password: the same reply whether or not the email has an account
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), async (req: Request, res: Response) => {
  await requestPasswordReset(req.body.email);
  res.json({
    success: true,
    data: { message: "If an account exists for that email, we've sent a link to reset your password." },
  });
});

router.post('/reset-password', authLimiter, validate(resetPasswordSchema), async (req: Request, res: Response) => {
  await resetPassword(req.body.token, req.body.password);
  res.json({ success: true, data: { message: 'Your password has been changed. You can now sign in.' } });
});

export default router;