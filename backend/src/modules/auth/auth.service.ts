import { User, Role } from '../users/user.model';
import { AppError } from '../../utils/AppError';
import { RegisterInput, LoginInput } from './auth.validation';

// Only these fields ever leave the server, never the password hash
function toSafeUser(user: { _id: unknown; name: string; email: string; role: Role }) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(input: RegisterInput) {
  const exists = await User.exists({ email: input.email });
  if (exists) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create(input);
  return toSafeUser(user);
}

export async function login({ email, password }: LoginInput) {
  // The password is hidden by default, so we ask for it explicitly here
  const user = await User.findOne({ email }).select('+password');

  // Same message whether the email or the password is wrong
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  return toSafeUser(user);
}

export async function getMe(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return toSafeUser(user);
}