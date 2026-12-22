import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Instrument_Serif, Manrope } from 'next/font/google';
import { getLocaleData } from '@/lib/locale';
import { LocaleInit } from '@/components/locale/LocaleInit';
import './globals.css';

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-instrument-serif',
  display: 'swap',
});

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Celebrity Closet',
    template: '%s | Celebrity Closet',
  },
  description:
    'Authentic branded clothing, sneakers, fragrances, bags and gift sets. Shipped from the UK.',
};

async function LocaleData() {
  const data = await getLocaleData();
  return <LocaleInit countries={data.countries} rates={data.rates} />;
}

// The root layout wraps EVERY page (shop and admin): only things they all share
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        {children}
        <Suspense fallback={null}>
          <LocaleData />
        </Suspense>
      </body>
    </html>
  );
}