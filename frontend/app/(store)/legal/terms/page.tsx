import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms & conditions',
  description: 'The terms that apply when you shop with Celebrity Closet.',
};

const UPDATED = '24 December 2026';

export default function TermsPage() {
  return (
    <ContentPage
      eyebrow="Legal"
      title="Terms & conditions"
      updated={UPDATED}
      intro="These terms apply when you buy from our website. Please read them before placing an order. They don't affect your legal rights as a consumer."
    >
      <h2>1. About us</h2>
      <p>
        This website is run by {SITE.legalName}
        {SITE.companyNumber && `, registered in England & Wales with company number ${SITE.companyNumber}`}, trading as{' '}
        {SITE.name}. Our address is {SITE.address.join(', ')}. Contact us at{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>

      <h2>2. Ordering</h2>
      <p>
        You must be 18 or over to place an order. When you place an order and your payment is taken, we email you an
        order confirmation, and our contract with you starts at that point.
      </p>
      <p>
        We may cancel an order and refund you in full if an item turns out to be unavailable, if there's an obvious
        pricing mistake, or if we suspect fraud. We'll tell you if this happens.
      </p>

      <h2>3. Prices and payment</h2>
      <p>
        Prices are in pounds sterling (GBP) and include any VAT that applies. Delivery costs are shown at checkout
        before you pay. Prices shown in other currencies are a guide only, and your bank sets the final exchange rate.
      </p>
      <p>
        Payment is taken when you order, securely through Stripe. If your payment isn't completed within 15 minutes,
        the items we were holding for you go back on sale.
      </p>

      <h2>4. Delivery</h2>
      <p>
        We aim to dispatch within {SITE.dispatchWithin}, and to deliver within the times shown on our{' '}
        <Link href="/help/shipping">Delivery</Link> page. These are estimates, and we're not responsible for delays
        outside our control. The items become your responsibility once they're delivered to the address you gave.
      </p>
      <p>
        For orders outside the UK, you are responsible for any import duties, taxes and fees charged by your country.
      </p>

      <h2>5. Your right to cancel</h2>
      <p>
        Under the Consumer Contracts Regulations, you can cancel your order within <strong>14 days of the day you
        receive it</strong>, without giving a reason. Tell us by requesting a return (see our{' '}
        <Link href="/help/returns">Returns</Link> page) or by emailing us. You must then send the items back within 14
        days of telling us.
      </p>
      <p>
        We'll refund the price of the items, and the standard delivery cost if you return the whole order, within 14
        days of receiving them back. Unless an item is faulty or wrong, you pay the cost of returning it. We may reduce
        your refund if an item has lost value because it's been handled more than needed to check it, for example worn,
        washed, or a fragrance opened.
      </p>
      <p>
        For hygiene reasons, sealed fragrances and other sealed goods can't be returned once the seal has been broken.
      </p>

      <h2>6. Faulty items</h2>
      <p>
        Under the Consumer Rights Act 2015, goods must be as described, fit for purpose and of satisfactory quality. If
        an item is faulty or not as described, <Link href="/contact">contact us</Link>. You're entitled to a repair,
        replacement or refund depending on the circumstances, and nothing in these terms affects those rights.
      </p>

      <h2>7. Authenticity</h2>
      <p>
        Every item we sell is genuine. See our <Link href="/authenticity">Authenticity</Link> page. {SITE.name} is an
        independent retailer and is not affiliated with or endorsed by the brands we sell. Brand names and trade marks
        belong to their owners.
      </p>

      <h2>8. Accounts</h2>
      <p>
        You're responsible for keeping your password safe and for activity on your account. We may suspend accounts
        that are used fraudulently or to break these terms.
      </p>

      <h2>9. Reviews</h2>
      <p>
        Only customers whose order has been delivered can review what they bought. Reviews must be honest and about the
        product, and must not include offensive or unlawful content or personal information. We check reviews before
        publishing them and may decline any that break these rules. We never edit what a review says.
      </p>

      <h2>10. Our liability</h2>
      <p>
        If we break these terms, we're responsible for loss or damage you suffer that is a foreseeable result. We're not
        responsible for losses that weren't foreseeable, or for business losses. Nothing in these terms limits our
        liability where it would be unlawful to do so, including for death or personal injury caused by our negligence,
        or for fraud.
      </p>

      <h2>11. Website content</h2>
      <p>
        We try to show products accurately, but colours can look different on different screens. The text, design and
        photos on this website belong to us or are used with permission, and may not be copied without our consent.
      </p>

      <h2>12. Changes to these terms</h2>
      <p>
        We may update these terms from time to time. The terms that apply to your order are the ones shown when you
        placed it.
      </p>

      <h2>13. Law</h2>
      <p>
        These terms are governed by the law of England and Wales. You can bring a claim in the courts of England and
        Wales, or, if you live in Scotland or Northern Ireland, in the courts there.
      </p>

      <h2>Questions or complaints</h2>
      <p>
        <Link href="/contact">Contact us</Link>. We reply within {SITE.replyWithin} and will always try to put things
        right.
      </p>
    </ContentPage>
  );
}