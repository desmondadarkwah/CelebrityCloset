import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';

// The admin must never appear in Google
export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

// AdminShell reads the current page (to highlight the menu), so it sits inside Suspense
export default function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={<div className="flex flex-1 items-center justify-center text-sm text-muted">Loading admin…</div>}
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}