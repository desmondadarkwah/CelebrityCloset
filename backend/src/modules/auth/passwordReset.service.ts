import crypto from 'crypto';
import { User } from '../users/user.model';
import { PasswordReset } from './passwordReset.model';
import { AppError } from '../../utils/AppError';
import { sendEmail } from '../email/email.service';
import { passwordResetEmail, passwordChangedEmail } from './auth.emails';

const LINK_MINUTES = 30;
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

// Always behaves the same from the outside, whether or not the email has an account
export async function requestPasswordReset(email: string) {
  const user = await User.findOne({ email }).select('name email').lean();
  if (!user) return;

  // Asking again cancels any older link
  await PasswordReset.deleteMany({ user: user._id });

  const token = crypto.randomBytes(32).toString('hex'); // sent in the email, never stored
  await PasswordReset.create({
    user: user._id,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + LINK_MINUTES * 60 * 1000),
  });

  // Not awaited, so the reply takes the same time whether or not the account exists
  void sendEmail({ to: user.email, ...passwordResetEmail(user.name, token, LINK_MINUTES) });
}

export async function resetPassword(token: string, newPassword: string) {
  const reset = await PasswordReset.findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } });
  if (!reset) throw new AppError('This reset link is invalid or has expired. Please request a new one.', 400);

  const user = await User.findById(reset.user).select('+password');
  if (!user) throw new AppError('This reset link is invalid or has expired. Please request a new one.', 400);

  user.password = newPassword; // hashed by the model before saving, like sign-up
  await user.save();

  // The link works once: remove it (and any others for this user)
  await PasswordReset.deleteMany({ user: user._id });

  void sendEmail({ to: user.email, ...passwordChangedEmail(user.name) });
}