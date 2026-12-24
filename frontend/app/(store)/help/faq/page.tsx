import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Answers to common questions about orders, delivery, returns, sizing and authenticity.',
};

type Faq = { q: string; a: React.ReactNode };

const SECTIONS: { title: string; faqs: Faq[] }[] = [
  {
    title: 'Products',
    faqs: [
      {
        q: 'Are your products genuine?',
        a: (
          <>
            Yes, every item. We source from {SITE.sourcing} and check each piece by hand. Read more on our{' '}
            <Link href="/authenticity">Authenticity</Link> page.
          </>
        ),
      },
      {
        q: "Is 'Only 2 left' real?",
        a: 'Yes. Stock on the site is live. When you go to payment, we hold your items for 15 minutes so nobody else can buy them while you pay.',
      },
      {
        q: 'How do I find my size?',
        a: (
          <>
            See our <Link href="/help/size-guide">Size guide</Link>. On sneaker pages you can switch between UK, EU and
            US sizes. If you're unsure, <Link href="/contact">ask us</Link>.
          </>
        ),
      },
    ],
  },
  {
    title: 'Orders & payment',
    faqs: [
      {
        q: 'How can I pay?',
        a: 'All major debit and credit cards, plus Apple Pay or Google Pay where your device supports them. Payments are processed securely by Stripe. We never see or store your card details.',
      },
      {
        q: 'Which currency will I be charged in?',
        a: 'All orders are charged in pounds sterling (GBP). Prices shown in other currencies are a guide, and your bank sets the final exchange rate.',
      },
      {
        q: 'Do I need an account to order?',
        a: (
          <>
            No, you can check out as a guest. With an <Link href="/account/register">account</Link>, you can see all
            your orders in one place, check out faster and review what you've bought.
          </>
        ),
      },
      {
        q: 'Can I change or cancel my order?',
        a: (
          <>
            <Link href="/contact">Contact us</Link> as soon as possible. If it hasn't been dispatched yet, we can cancel
            it and refund you in full.
          </>
        ),
      },
    ],
  },
  {
    title: 'Delivery',
    faqs: [
      {
        q: 'When will my order arrive?',
        a: (
          <>
            We dispatch within {SITE.dispatchWithin}. Delivery times depend on your country. See{' '}
            <Link href="/help/shipping">Delivery</Link>.
          </>
        ),
      },
      {
        q: 'Do you ship outside the UK?',
        a: (
          <>
            Yes, to Europe, North America and West Africa. Your country may charge import duties or taxes on arrival.
            See <Link href="/help/shipping">Delivery</Link> for details.
          </>
        ),
      },
      {
        q: 'How do I track my order?',
        a: (
          <>
            We email your tracking number when it ships. You can also use <Link href="/track-order">Track your order</Link>{' '}
            with your order number and email.
          </>
        ),
      },
    ],
  },
  {
    title: 'Returns',
    faqs: [
      {
        q: 'Can I return something?',
        a: (
          <>
            Yes, within 14 days of delivery, if it's unworn with its tags. Fragrances must be sealed. See{' '}
            <Link href="/help/returns">Returns</Link>.
          </>
        ),
      },
      {
        q: 'When will I get my refund?',
        a: "We refund to your original payment method once your return arrives and passes its check. Your bank can then take 5 to 10 working days to show it.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <ContentPage
      eyebrow="Help"
      title="Frequently asked questions"
      intro="Quick answers to the questions we get most. Can't find yours? We're happy to help."
    >
      {SECTIONS.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <div className="mt-6 border-t border-line">
            {section.faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus size={16} strokeWidth={1.5} className="shrink-0 transition-transform group-open:rotate-45" />
                </summary>
                <div className="pb-5 text-ink/80">{f.a}</div>
              </details>
            ))}
          </div>
        </section>
      ))}

      <h2>Still need help?</h2>
      <p>
        <Link href="/contact">Contact us</Link>. We reply within {SITE.replyWithin}.
      </p>
    </ContentPage>
  );
}