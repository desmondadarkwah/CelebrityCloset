import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { SessionInit } from '@/components/account/SessionInit';

// Everything a customer sees around the shop pages
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SessionInit />
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}