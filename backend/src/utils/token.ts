import jwt, { SignOptions } from 'jsonwebtoken';
import { Response } from 'express';
import { Role } from '../modules/users/user.model';

export interface TokenPayload {
  userId: string;
  role: Role;
}

const COOKIE_NAME = 'token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing from .env');
  return secret;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getSecret(), {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, getSecret()) as TokenPayload;
}

// "lax" (safest) when the shop and API share a domain (celebritycloset.co.uk + api.celebritycloset.co.uk).
// "none" only works over HTTPS, so it forces secure on.
const sameSite = process.env.COOKIE_SAMESITE === 'none' ? ('none' as const) : ('lax' as const);

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it (blocks token theft)
  secure: process.env.NODE_ENV === 'production' || sameSite === 'none', // HTTPS only on the live site
  sameSite, // helps block cross-site request attacks
  path: '/',
};

export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export { COOKIE_NAME };