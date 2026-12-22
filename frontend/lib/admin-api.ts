const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

export class AdminApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export interface AdminResponse<T> {
  success: boolean;
  data: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

// Every admin request: sends the login cookie, never cached, friendly errors
export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<AdminResponse<T>> {
  const res = await fetch(`${PUBLIC_API_URL}${path}`, {
    ...init,
    credentials: 'include', // send the httpOnly login cookie
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const message: string = json?.message ?? `Request failed (${res.status})`;
    throw new AdminApiError(message.replace(/^\w+: /, ''), res.status);
  }

  return json as AdminResponse<T>;
}