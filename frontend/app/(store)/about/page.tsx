import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Our story',
  description: 'Celebrity Closet: authentic branded fashion, sneakers and fragrance, shipped from the UK.',
};

export default function AboutPage() {
  return (
    <ContentPage
      eyebrow="Our story"
      title="Pieces worth wearing, from people who care about them"
      intro="Celebrity Closet is a small UK shop selling authentic branded clothing, sneakers, fragrance, bags and gift sets."
    >
      <h2>How it started</h2>
      <p>
        {SITE.founderName} started Celebrity Closet in {SITE.foundedYear} with a simple idea: the brands people love,
        sourced properly, priced fairly and sent out with care. What began as a few pieces for friends is now a shop
        that ships across the UK and beyond.
      </p>

      <h2>What we sell</h2>
      <p>
        Puffer jackets, tracksuits and everyday streetwear. Sneakers in UK, EU and US sizes. Fragrances, bags,
        watches and gift sets that are ready to give, including wallet, belt and fragrance boxes.
      </p>

      <h2>What we stand for</h2>
      <h3>Genuine, always</h3>
      <p>
        Everything we sell is authentic. Read how we source and check every item on our{' '}
        <Link href="/authenticity">Authenticity</Link> page.
      </p>
      <h3>Honest stock</h3>
      <p>
        When we say only two are left, only two are left. Stock on the site is live, and we hold your items while you
        pay.
      </p>
      <h3>A real person on the other end</h3>
      <p>
        Questions about sizing, an order or a gift? <Link href="/contact">Get in touch</Link>. We reply within{' '}
        {SITE.replyWithin}.
      </p>
    </ContentPage>
  );
}