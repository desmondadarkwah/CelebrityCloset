import { z } from 'zod';
import { registerSchema } from './auth.validation';

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, 'This reset link is invalid or has expired.'),
  password: registerSchema.shape.password, // exactly the same rules as signing up
});