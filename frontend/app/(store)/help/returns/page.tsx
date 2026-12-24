import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Returns & refunds',
  description: 'How to return an item to Celebrity Closet, and how refunds work.',
};

export default function ReturnsPage() {
  return (
    <ContentPage
      eyebrow="Help"
      title="Returns & refunds"
      intro="Changed your mind, or the size isn't right? You have 14 days from delivery to request a return."
    >
      <h2>How to return an item</h2>
      <ul>
        <li>
          <strong>Request it online.</strong> Go to <Link href="/track-order">Track your order</Link> (or your{' '}
          <Link href="/account">account</Link>), open the order and choose <strong>Request a return</strong>. The
          option appears once your order has been delivered.
        </li>
        <li>
          <strong>Wait for our email.</strong> Within {SITE.replyWithin}, we'll email you the return address and
          instructions.
        </li>
        <li>
          <strong>Send it back.</strong> Pack the item securely and use a tracked service. Keep your proof of postage
          until your refund arrives.
        </li>
      </ul>
      <p>Please don't send anything back before requesting a return, as it may delay your refund.</p>

      <h2>What can be returned</h2>
      <p>Items must come back in the condition you received them:</p>
      <ul>
        <li>Unworn and unwashed, with all original tags attached</li>
        <li>Sneakers unworn outside, in their original box with no extra damage</li>
        <li>Fragrances unopened, with the seal intact (opened fragrances can't be returned for hygiene reasons)</li>
        <li>Gift sets complete, with everything that came in the box</li>
      </ul>
      <p>
        If an item comes back worn, damaged or incomplete, we may refuse the return, or reduce the refund to reflect
        the loss in value.
      </p>

      <h2>Refunds</h2>
      <p>
        Once your return arrives and we've checked it, we refund you to your <strong>original payment method</strong>,
        within 14 days of receiving it. If you return a whole order, the original standard delivery cost is refunded
        too. We'll email you when the refund is on its way. It can then take your bank 5 to 10 working days to show it.
      </p>
      <p>Unless the item is faulty or we sent the wrong thing, the cost of sending it back is yours.</p>

      <h2>Faulty or wrong item?</h2>
      <p>
        We're sorry. <Link href="/contact">Contact us</Link> within 14 days of delivery with your order number and a
        photo, and we'll put it right with a replacement or a full refund, including return postage.
      </p>

      <h2>Exchanges</h2>
      <p>
        We don't do direct exchanges yet. The quickest way to get a different size is to return the item for a refund
        and place a new order.
      </p>

      <h2>Cancelling an order</h2>
      <p>
        If you need to cancel, <Link href="/contact">contact us</Link> as soon as possible. If your order hasn't been
        dispatched yet, we'll cancel it and refund you in full.
      </p>
    </ContentPage>
  );
}