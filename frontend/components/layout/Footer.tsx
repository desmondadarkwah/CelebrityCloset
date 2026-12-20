import Link from 'next/link';

const FOOTER_COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'New in', href: '/shop/new-in' },
      { label: 'Men', href: '/shop/men' },
      { label: 'Women', href: '/shop/women' },
      { label: 'Fragrance', href: '/shop/fragrance' },
      { label: 'Gift sets', href: '/shop/gift-sets' },
      { label: 'Sale', href: '/shop/sale' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track your order', href: '/track-order' },
      { label: 'Shipping', href: '/help/shipping' },
      { label: 'Returns', href: '/help/returns' },
      { label: 'Size guide', href: '/help/size-guide' },
      { label: 'FAQ', href: '/help/faq' },
      { label: 'Contact us', href: '/contact' },
    ],
  },
  {
    title: 'Celebrity Closet',
    links: [
      { label: 'Our story', href: '/about' },
      { label: 'Authenticity', href: '/authenticity' },
      { label: 'Customer reviews', href: '/reviews' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'Instagram', href: '#' },
  { label: 'TikTok', href: '#' },
  { label: 'WhatsApp', href: '#' },
];

// The year is cached, since it only changes once a year
async function Copyright() {
  'use cache';
  const year = new Date().getFullYear();
  return <p>© {year} Celebrity Closet. All rights reserved.</p>;
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand + newsletter */}
          <div className="max-w-sm">
            <p className="font-display text-3xl">Celebrity Closet</p>
            <p className="mt-3 text-sm text-muted">
              Authentic branded fashion, sneakers, fragrances and gift sets. Shipped from the UK.
            </p>

            <p className="mt-8 text-sm font-medium">Be first to know about new drops</p>
            <form className="mt-3 flex border border-ink">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
              />
              <button type="button" className="bg-ink px-5 text-sm text-paper">
                Sign up
              </button>
            </form>
          </div>

          {/* Link columns */}
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">{column.title}</p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm transition-colors hover:text-muted">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col gap-6 border-t border-line pt-8 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <Copyright />

          <div className="flex gap-6">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.label} href={s.href} className="hover:text-ink">
                {s.label}
              </a>
            ))}
          </div>

          <div className="flex gap-6">
            <Link href="/legal/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/legal/terms" className="hover:text-ink">Terms</Link>
            <Link href="/legal/cookies" className="hover:text-ink">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}