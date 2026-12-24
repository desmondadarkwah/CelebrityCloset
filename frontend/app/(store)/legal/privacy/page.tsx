import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Celebrity Closet collects, uses and protects your personal information.',
};

const UPDATED = '24 December 2026';

export default function PrivacyPage() {
  return (
    <ContentPage
      eyebrow="Legal"
      title="Privacy policy"
      updated={UPDATED}
      intro="This policy explains what personal information we collect when you use our website, why we collect it, who we share it with and your rights."
    >
      <h2>Who we are</h2>
      <p>
        This website is run by {SITE.legalName}
        {SITE.companyNumber && ` (company no. ${SITE.companyNumber})`}, trading as {SITE.name} ("we", "us"). We are
        the controller of your personal information under UK data protection law. Contact us about privacy at{' '}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>When you order:</strong> your name, email address, delivery address, phone number, what you bought
          and how much you paid.
        </li>
        <li>
          <strong>When you create an account:</strong> your name, email address and password. Your password is stored
          in a scrambled (hashed) form, so we can never see it.
        </li>
        <li>
          <strong>When you write a review:</strong> your rating and review. Only your first name and last initial are
          shown publicly.
        </li>
        <li>
          <strong>When you request a return:</strong> the reason you give.
        </li>
        <li>
          <strong>When you contact us:</strong> whatever you choose to tell us.
        </li>
        <li>
          <strong>Technical information:</strong> your IP address, which we use briefly to protect the site from abuse
          (for example, blocking repeated failed sign-in attempts).
        </li>
      </ul>
      <p>
        <strong>We never see or store your card details.</strong> Payments are handled entirely by Stripe.
      </p>

      <h2>Why we use it, and our legal basis</h2>
      <ul>
        <li>
          <strong>To process and deliver your order</strong>, send order and delivery emails, handle returns and
          refunds, and answer your questions. Basis: to perform our contract with you.
        </li>
        <li>
          <strong>To run your account</strong> and pre-fill checkout. Basis: to perform our contract with you.
        </li>
        <li>
          <strong>To keep financial records</strong> as UK tax law requires. Basis: legal obligation.
        </li>
        <li>
          <strong>To prevent fraud and keep the site secure.</strong> Basis: our legitimate interests.
        </li>
        <li>
          <strong>To send marketing emails</strong>, only if you've signed up. You can unsubscribe at any time. Basis:
          your consent.
        </li>
      </ul>
      <p>We do not sell your personal information, and we don't use it for automated decisions that affect you.</p>

      <h2>Who we share it with</h2>
      <p>We only share what's needed with trusted services that help us run the shop:</p>
      <ul>
        <li>
          <strong>Stripe</strong>: card payments and fraud prevention
        </li>
        <li>
          <strong>Resend</strong>: sending order and delivery emails
        </li>
        <li>
          <strong>MongoDB Atlas</strong>: secure storage of our database
        </li>
        <li>
          <strong>Our website hosting provider</strong>: running the website
        </li>
        <li>
          <strong>Delivery companies</strong>: your name, address and phone number, to deliver your parcel
        </li>
      </ul>
      <p>
        We may also share information if the law requires it, or to protect our rights (for example, in a payment
        dispute).
      </p>

      <h2>International transfers</h2>
      <p>
        Some of these services store or process data outside the UK, including in the United States. Where they do, the
        transfer is protected by appropriate safeguards recognised under UK law, such as the UK–US data bridge or
        approved contract clauses.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>
          <strong>Order records:</strong> 6 years after the end of the financial year of purchase, as UK tax law
          requires.
        </li>
        <li>
          <strong>Your account:</strong> until you ask us to close it. Your order records are then kept for the period
          above.
        </li>
        <li>
          <strong>Reviews:</strong> while they're published, or until you ask us to remove them.
        </li>
        <li>
          <strong>Security logs:</strong> a short time only (sign-in attempt counts are cleared after 15 minutes).
        </li>
      </ul>

      <h2>Keeping it safe</h2>
      <p>
        The site uses encrypted connections (HTTPS). Passwords are hashed, access to our systems is restricted, and
        payment details are handled by Stripe, which is certified to the highest payment security standard (PCI DSS
        Level 1).
      </p>

      <h2>Your rights</h2>
      <p>Under UK data protection law, you have the right to:</p>
      <ul>
        <li>ask for a copy of the personal information we hold about you</li>
        <li>ask us to correct anything that's wrong</li>
        <li>ask us to delete your information (unless we must keep it, for example for tax records)</li>
        <li>object to, or ask us to limit, how we use it</li>
        <li>ask us to transfer it to you or another organisation</li>
        <li>withdraw consent to marketing at any time</li>
      </ul>
      <p>
        To use any of these rights, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We'll reply within one
        month.
      </p>
      <p>
        If you're unhappy with how we've handled your information, you can complain to the Information Commissioner's
        Office (ICO) at <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>. We'd
        appreciate the chance to put things right first.
      </p>

      <h2>Cookies</h2>
      <p>
        We use only the cookies and browser storage the site needs to work. See our{' '}
        <Link href="/legal/cookies">Cookie policy</Link>.
      </p>

      <h2>Children</h2>
      <p>Our shop is not aimed at children, and you must be 18 or over to place an order.</p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The date at the top shows when it last changed. Significant changes
        will be highlighted on the website.
      </p>
    </ContentPage>
  );
}