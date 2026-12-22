import { adminFetch, AdminApiError } from './admin-api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export async function login(email: string, password: string): Promise<User> {
  const res = await adminFetch<User>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return res.data;
}

export async function register(name: string, email: string, password: string): Promise<User> {
  const res = await adminFetch<User>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  return res.data;
}

export async function logout(): Promise<void> {
  await adminFetch('/auth/logout', { method: 'POST' }).catch(() => {});
}

// Who is logged in? Returns null if nobody is
export async function getMe(): Promise<User | null> {
  try {
    const res = await adminFetch<User>('/auth/me');
    return res.data;
  } catch (err) {
    if (err instanceof AdminApiError && err.status === 401) return null;
    throw err;
  }
}