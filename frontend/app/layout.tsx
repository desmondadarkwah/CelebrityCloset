import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Instrument_Serif, Manrope } from 'next/font/google';
import { getLocaleData } from '@/lib/locale';
import { LocaleInit } from '@/components/locale/LocaleInit';
import { SITE_URL } from '@/lib/site';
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

const DESCRIPTION = 'Authentic branded clothing, sneakers, fragrances, bags and gift sets. Shipped from the UK.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), // turns "/products/x" into full links for Google and previews
  title: {
    default: 'Celebrity Closet: authentic branded fashion, shipped from the UK',
    template: '%s | Celebrity Closet',
  },
  description: DESCRIPTION,
  applicationName: 'Celebrity Closet',
  openGraph: {
    type: 'website',
    siteName: 'Celebrity Closet',
    locale: 'en_GB',
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
  },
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