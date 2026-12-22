'use client';

import Link from 'next/link';
import { ShoppingBag, Package, ArrowRight } from 'lucide-react';
import { useAdminUser } from '@/components/admin/AdminShell';

const QUICK_LINKS = [
  { label: 'Orders', text: 'Ship, deliver, cancel and handle returns', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Products', text: 'Add products, photos, sizes and stock', href: '/admin/products', icon: Package },
];

export default function AdminDashboardPage() {
  const user = useAdminUser();

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-4xl">Welcome back, {user?.name.split(' ')[0]}</h1>
      <p className="mt-2 text-sm text-muted">Here's what you can manage.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {QUICK_LINKS.map(({ label, text, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-start justify-between border border-line bg-surface p-6 transition-colors hover:border-ink"
          >
            <div className="flex gap-4">
              <Icon size={22} strokeWidth={1.5} />
              <div>
                <p className="font-medium">{label}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </div>
            <ArrowRight size={18} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </div>
  );
}