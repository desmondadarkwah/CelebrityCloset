import type { Metadata } from 'next';
import { Instrument_Serif, Manrope } from 'next/font/google';
import './globals.css';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Suspense } from 'react';
import { getLocaleData } from '@/lib/locale';
import { LocaleInit } from '@/components/locale/LocaleInit';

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

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <AnnouncementBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <Suspense fallback={null}>
          <LocaleData />
        </Suspense>
      </body>
    </html>
  );
}