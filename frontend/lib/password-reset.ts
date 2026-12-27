const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

async function post(path: string, body: unknown): Promise<string> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.message ?? 'Something went wrong. Please try again.');
  return json.data.message as string;
}

export const requestPasswordReset = (email: string) => post('/auth/forgot-password', { email });

export const resetPassword = (token: string, password: string) =>
  post('/auth/reset-password', { token, password });