import { Request, Response } from 'express';
import * as authService from './auth.service';
import { signToken, setAuthCookie, clearAuthCookie } from '../../utils/token';

export async function register(req: Request, res: Response) {
  const user = await authService.register(req.body);
  setAuthCookie(res, signToken({ userId: user.id, role: user.role }));
  res.status(201).json({ success: true, data: user });
}

export async function login(req: Request, res: Response) {
  const user = await authService.login(req.body);
  setAuthCookie(res, signToken({ userId: user.id, role: user.role }));
  res.json({ success: true, data: user });
}

export async function logout(_req: Request, res: Response) {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out' });
}

export async function me(req: Request, res: Response) {
  const user = await authService.getMe(req.user!.userId);
  res.json({ success: true, data: user });
}