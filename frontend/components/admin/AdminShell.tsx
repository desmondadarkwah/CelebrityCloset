'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  Tag,
  Truck,
  Percent,
  Mail,
  Star,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { getMe, logout, type User } from '@/lib/auth';

const NAV = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Brands', href: '/admin/brands', icon: Tag },
  { label: 'Shipping', href: '/admin/shipping', icon: Truck },
  { label: 'Discounts', href: '/admin/discounts', icon: Percent },
  { label: 'Newsletter', href: '/admin/newsletter', icon: Mail },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
];

// Lets any admin page read the logged-in admin: const user = useAdminUser()
const AdminUserContext = createContext<User | null>(null);
export const useAdminUser = () => useContext(AdminUserContext);

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // The guard: only admins may stay
  useEffect(() => {
    getMe()
      .then((me) => {
        if (!me || me.role !== 'admin') {
          router.replace('/admin/login');
          return;
        }
        setUser(me);
        setChecking(false);
      })
      .catch(() => router.replace('/admin/login'));
  }, [router]);

  // Close the mobile menu when the page changes
  useEffect(() => setMenuOpen(false), [pathname]);

  const handleLogout = async () => {
    await logout();
    router.replace('/admin/login');
  };

  if (checking) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted">
        Checking access…
      </div>
    );
  }

  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  const navLinks = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
            isActive(href) ? 'bg-ink text-paper' : 'hover:bg-ink/5'
          }`}
        >
          <Icon size={18} strokeWidth={1.5} />
          {label}
        </Link>
      ))}
    </nav>
  );

  const sidebarFooter = (
    <div className="mt-auto space-y-1 border-t border-line pt-4 text-sm">
      <Link href="/" target="_blank" className="flex items-center gap-3 px-3 py-2 text-muted hover:text-ink">
        <ExternalLink size={16} strokeWidth={1.5} /> View shop
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-3 px-3 py-2 text-muted hover:text-ink"
      >
        <LogOut size={16} strokeWidth={1.5} /> Sign out
      </button>
      <p className="px-3 pt-2 text-xs text-muted">{user?.email}</p>
    </div>
  );

  return (
    <AdminUserContext.Provider value={user}>
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface p-4 lg:flex">
          <Link href="/admin" className="mb-8 px-3">
            <p className="font-display text-2xl">Celebrity Closet</p>
            <p className="text-xs uppercase tracking-[0.15em] text-muted">Admin</p>
          </Link>
          {navLinks}
          {sidebarFooter}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
            <p className="font-display text-xl">Celebrity Closet</p>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 items-center justify-center"
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
          </header>

          {/* Mobile menu */}
          {menuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
              <div className="absolute inset-0 bg-ink/40" onClick={() => setMenuOpen(false)} />
              <div className="absolute inset-y-0 left-0 flex w-72 flex-col overflow-y-auto bg-surface p-4">
                <div className="mb-8 flex items-center justify-between px-3">
                  <p className="font-display text-2xl">Admin</p>
                  <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close admin menu">
                    <X size={20} strokeWidth={1.5} />
                  </button>
                </div>
                {navLinks}
                {sidebarFooter}
              </div>
            </div>
          )}

          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </div>
    </AdminUserContext.Provider>
  );
}