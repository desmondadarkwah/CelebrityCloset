import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MessageCircle, Phone, Clock } from 'lucide-react';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE, whatsappUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Get in touch with Celebrity Closet about an order, sizing or a gift.',
};

const card = 'flex gap-4 border border-line bg-surface p-5 no-underline';

export default function ContactPage() {
  return (
    <ContentPage
      eyebrow="Help"
      title="Contact us"
      intro={`Questions about an order, sizing or a gift? We're happy to help, and we reply within ${SITE.replyWithin}.`}
    >
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a href={`mailto:${SITE.email}`} className={card}>
          <Mail size={20} strokeWidth={1.5} className="shrink-0" />
          <span>
            <span className="block font-medium">Email</span>
            <span className="text-sm text-muted">{SITE.email}</span>
          </span>
        </a>

        {whatsappUrl && (
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={card}>
            <MessageCircle size={20} strokeWidth={1.5} className="shrink-0" />
            <span>
              <span className="block font-medium">WhatsApp</span>
              <span className="text-sm text-muted">Message us</span>
            </span>
          </a>
        )}

        {SITE.phone && (
          <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className={card}>
            <Phone size={20} strokeWidth={1.5} className="shrink-0" />
            <span>
              <span className="block font-medium">Phone</span>
              <span className="text-sm text-muted">{SITE.phone}</span>
            </span>
          </a>
        )}

        <div className={card}>
          <Clock size={20} strokeWidth={1.5} className="shrink-0" />
          <span>
            <span className="block font-medium">Opening hours</span>
            <span className="text-sm text-muted">{SITE.hours}</span>
          </span>
        </div>
      </div>

      <h2>About an order?</h2>
      <p>
        Please include your <strong>order number</strong> (it starts with CC-). You can also{' '}
        <Link href="/track-order">track your order</Link> or request a return there yourself.
      </p>

      <h2>Our details</h2>
      <p>
        {SITE.legalName}
        {SITE.companyNumber && (
          <>
            <br />
            Registered in England &amp; Wales, company no. {SITE.companyNumber}
          </>
        )}
        <br />
        {SITE.address.map((line) => (
          <span key={line}>
            {line}
            <br />
          </span>
        ))}
      </p>
      <p>
        Please don't send returns to this address without requesting a return first. See our{' '}
        <Link href="/help/returns">Returns</Link> page.
      </p>
    </ContentPage>
  );
}