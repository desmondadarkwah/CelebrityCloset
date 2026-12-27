import { adminFetch } from './admin-api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.message ?? 'Something went wrong. Please try again.');
  return json.data as T;
}

export const subscribe = (email: string) =>
  post<{ message: string }>('/newsletter/subscribe', { email, source: 'footer' });

export const unsubscribe = (token: string) => post<{ email: string }>('/newsletter/unsubscribe', { token });

// ---------- Admin ----------

export interface NewsletterSummary {
  subscribed: number;
  unsubscribed: number;
  recent: { _id: string; email: string; source: string; subscribedAt: string; unsubscribeToken: string }[];
}

export async function getNewsletterSummary() {
  return (await adminFetch<NewsletterSummary>('/admin/newsletter')).data;
}

export async function adminUnsubscribe(id: string) {
  await adminFetch<null>(`/admin/newsletter/${id}/unsubscribe`, { method: 'POST' });
}

// Downloads the CSV through the browser (sends the admin's login cookie)
export async function downloadSubscribersCsv() {
  const res = await fetch(`${API}/admin/newsletter/export`, { credentials: 'include' });
  if (!res.ok) throw new Error('Could not download the list.');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}