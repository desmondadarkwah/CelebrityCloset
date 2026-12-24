import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Authenticity',
  description: 'How Celebrity Closet sources and checks every item, and our authenticity promise.',
};

export default function AuthenticityPage() {
  return (
    <ContentPage
      eyebrow="Our promise"
      title="Authentic. Every item, every time."
      intro="We know buying branded goods online takes trust. Here's exactly how we earn it."
    >
      <h2>Where our stock comes from</h2>
      <p>Every item is sourced from {SITE.sourcing}.</p>
      <p>We keep proof of purchase for the stock we sell.</p>

      <h2>How we check each item</h2>
      <p>Before anything is listed, we inspect it by hand:</p>
      <ul>
        <li>Labels, tags, stitching and materials</li>
        <li>Serial numbers, style codes and size labels where the brand uses them</li>
        <li>Batch codes and packaging on fragrances</li>
        <li>Boxes, dust bags and accessories that come with the item</li>
      </ul>

      <h2>Our promise to you</h2>
      <p>
        If you have any concern about an item you've bought from us, <Link href="/contact">contact us</Link> with your
        order number. If an item is shown not to be genuine, we'll give you a <strong>full refund, including
        postage</strong>.
      </p>

      <h2>Reviews you can trust</h2>
      <p>
        Only customers whose order has been delivered can review what they bought, and every review is marked{' '}
        <strong>Verified buyer</strong>.
      </p>

      <h2>A note on brands</h2>
      <p>
        {SITE.name} is an independent retailer. We are not affiliated with, or endorsed by, the brands we sell. Brand
        names and logos belong to their respective owners.
      </p>
    </ContentPage>
  );
}