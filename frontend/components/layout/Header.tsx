import Link from 'next/link';
import { Search, User, Heart } from 'lucide-react';
import { NAV_LINKS } from '@/lib/navigation';
import { MobileMenu } from './MobileMenu';
import { CartButton } from './CartButton';
import { CountrySelector } from '@/components/locale/CountrySelector';

const iconButton =
  'relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8">
        {/* Left: menu (mobile) or links (desktop) */}
        <div className="flex items-center gap-6">
          <MobileMenu />
          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm tracking-wide transition-colors hover:text-muted ${link.label === 'Sale' ? 'text-sale' : ''
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Centre: logo */}
        <Link href="/" className="font-display text-2xl md:text-3xl">
          Celebrity Closet
        </Link>

        {/* Right: actions */}
        <div className="flex items-center justify-end gap-1">
          <div className="hidden sm:block">
            <CountrySelector />
          </div>
          <button type="button" aria-label="Search" className={iconButton}>
            <Search size={20} strokeWidth={1.5} />
          </button>
          <Link href="/wishlist" aria-label="Wishlist" className={`${iconButton} hidden sm:flex`}>
            <Heart size={20} strokeWidth={1.5} />
          </Link>
          <Link href="/account" aria-label="Account" className={`${iconButton} hidden sm:flex`}>
            <User size={20} strokeWidth={1.5} />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}