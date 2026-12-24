import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';

export const metadata: Metadata = {
  title: 'Cookie policy',
  description: 'The cookies and browser storage Celebrity Closet uses, and why.',
};

const UPDATED = '24 December 2026';

const ROWS = [
  {
    name: 'token',
    type: 'Cookie',
    purpose: 'Keeps you signed in to your account',
    duration: '7 days, or until you sign out',
  },
  {
    name: 'Stripe cookies (__stripe_mid, __stripe_sid)',
    type: 'Cookie',
    purpose: 'Set by Stripe during payment, to process it securely and prevent fraud',
    duration: 'Up to 1 year',
  },
  { name: 'cc-cart', type: 'Browser storage', purpose: 'Remembers what is in your bag', duration: 'Until you clear it' },
  {
    name: 'cc-wishlist',
    type: 'Browser storage',
    purpose: 'Remembers the items you have saved',
    duration: 'Until you clear it',
  },
  {
    name: 'cc-locale',
    type: 'Browser storage',
    purpose: 'Remembers your country and currency choice',
    duration: 'Until you clear it',
  },
];

export default function CookiesPage() {
  return (
    <ContentPage
      eyebrow="Legal"
      title="Cookie policy"
      updated={UPDATED}
      intro="Cookies and browser storage are small pieces of information saved on your device. We use only what the shop needs to work."
    >
      <h2>What we use</h2>
      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-surface">
            <tr>
              {['Name', 'Type', 'Purpose', 'How long'].map((h) => (
                <th key={h} className="border-b border-line px-4 py-3 text-left font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.name} className="border-b border-line align-top last:border-0">
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3 text-ink/80">{r.type}</td>
                <td className="px-4 py-3 text-ink/80">{r.purpose}</td>
                <td className="px-4 py-3 text-ink/80">{r.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>No tracking or advertising cookies</h2>
      <p>
        We don't use analytics, advertising or social media tracking cookies. Because everything above is needed for
        the shop to work, or saves a choice you've made, we don't need to ask for your consent and there's no cookie
        banner. If we ever add optional cookies, we'll ask you first.
      </p>

      <h2>Managing cookies</h2>
      <p>
        You can delete or block cookies in your browser settings. If you block them, signing in and checkout won't work,
        and your bag and saved items won't be remembered.
      </p>

      <h2>More information</h2>
      <p>
        See our <Link href="/legal/privacy">Privacy policy</Link> for how we handle your personal information, or{' '}
        <Link href="/contact">contact us</Link> with any questions.
      </p>
    </ContentPage>
  );
}