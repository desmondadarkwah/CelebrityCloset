import Link from 'next/link';
import { NAV_LINKS, HELP_LINKS, ABOUT_LINKS, LEGAL_LINKS } from '@/lib/navigation';
import { SITE, whatsappUrl } from '@/lib/site';

const FOOTER_COLUMNS = [
  { title: 'Shop', links: NAV_LINKS },
  { title: 'Help', links: HELP_LINKS },
  { title: 'Celebrity Closet', links: ABOUT_LINKS },
];

// Only links that have been filled in appear
const SOCIAL_LINKS = [
  { label: 'Instagram', href: SITE.socials.instagram },
  { label: 'TikTok', href: SITE.socials.tiktok },
  { label: 'WhatsApp', href: whatsappUrl },
].filter((s) => s.href);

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
          <div className="space-y-1">
            <Copyright />
            <p>
              {SITE.legalName}
              {SITE.companyNumber && ` · Registered in England & Wales, company no. ${SITE.companyNumber}`}
            </p>
          </div>

          {SOCIAL_LINKS.length > 0 && (
            <div className="flex gap-6">
              {SOCIAL_LINKS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                  {s.label}
                </a>
              ))}
            </div>
          )}

          <div className="flex gap-6">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-ink">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}