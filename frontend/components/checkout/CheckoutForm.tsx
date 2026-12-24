'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useCart, cartSubtotal } from '@/lib/cart-store';
import { useLocale } from '@/lib/locale-store';
import { useSession } from '@/lib/session-store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { startCheckout, previewDiscount } from '@/lib/checkout';
import { getCheckoutDetails } from '@/lib/account';
import { suggestEmail } from '@/lib/email-suggest';
import { formatPrice } from '@/lib/format';
import type { CheckoutResponse, ShippingCountry } from '@/types/checkout';
import { OrderSummary } from './OrderSummary';
import { PaymentStep } from './PaymentStep';
import { DiscountCodeBox } from './DiscountCodeBox';

const inputClass =
  'w-full border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-ink';

const looksLikeEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

export function CheckoutForm({ countries }: { countries: ShippingCountry[] }) {
  const mounted = useHasMounted();
  const items = useCart((s) => s.items);
  const localeCountry = useLocale((s) => s.country);
  const user = useSession((s) => s.user);
  const sessionLoaded = useSession((s) => s.loaded);

  const [email, setEmail] = useState('');
  const [address, setAddress] = useState({
    fullName: '',
    line1: '',
    line2: '',
    city: '',
    postcode: '',
    country: countries[0]?.code ?? 'GB',
    phone: '',
  });
  const [methodCode, setMethodCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [discount, setDiscount] = useState<{ code: string; amount: number } | null>(null);

  // Start with the country the visitor chose in the header, if we ship there
  useEffect(() => {
    if (countries.some((c) => c.code === localeCountry.code)) {
      setAddress((a) => ({ ...a, country: localeCountry.code }));
    }
  }, [countries, localeCountry.code]);

  // Signed in: fill in their email, and their last address if they've ordered before
  useEffect(() => {
    if (!user || prefilled) return;
    setPrefilled(true);
    setEmail((e) => e || user.email);
    setAddress((a) => ({ ...a, fullName: a.fullName || user.name }));

    getCheckoutDetails()
      .then((details) => {
        if (!details) return;
        const shipsThere = countries.some((c) => c.code === details.shippingAddress.country);
        setAddress((a) => ({
          ...a,
          ...details.shippingAddress,
          line2: details.shippingAddress.line2 ?? '',
          country: shipsThere ? details.shippingAddress.country : a.country,
        }));
      })
      .catch(() => {
        /* pre-filling is a nice-to-have: ignore errors */
      });
  }, [user, prefilled, countries]);

  // If the bag changes, the discount must be re-checked, so clear it
  const itemsKey = items.map((i) => `${i.variantId}:${i.quantity}`).join(',');
  useEffect(() => {
    setDiscount(null);
  }, [itemsKey]);

  const selectedCountry = countries.find((c) => c.code === address.country);
  const methods = useMemo(() => selectedCountry?.zone.methods ?? [], [selectedCountry]);

  // When the country changes, pick its first delivery option
  useEffect(() => {
    setMethodCode(methods[0]?.code ?? '');
  }, [methods]);

  const subtotal = cartSubtotal(items);
  const discountAmount = discount?.amount ?? 0;
  const itemsAfterDiscount = subtotal - discountAmount; // free delivery is judged on this, same as the server
  const method = methods.find((m) => m.code === methodCode);
  const shippingCost = method
    ? method.freeOver != null && itemsAfterDiscount >= method.freeOver
      ? 0
      : method.price
    : null;

  const emailSuggestion = suggestEmail(email);

  const update =
    (field: keyof typeof address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setAddress((a) => ({ ...a, [field]: e.target.value }));

  // "Apply" in the order summary. Returns an error message, or null if it worked
  const applyDiscount = async (code: string): Promise<string | null> => {
    try {
      const result = await previewDiscount({
        code,
        email: looksLikeEmail(email) ? email.trim() : undefined,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      });
      setDiscount({ code: result.code, amount: result.amount });
      return null;
    } catch (err) {
      return (err as Error).message;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await startCheckout({
        email,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        shippingAddress: { ...address, line2: address.line2 || undefined },
        shippingMethod: methodCode,
        displayCurrency: localeCountry.currency,
        discountCode: discount?.code,
      });
      setCheckout(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  // Wait for the saved cart to load in the browser
  if (!mounted) return <div className="mt-8 h-96 animate-pulse bg-line" />;

  if (items.length === 0 && !checkout) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-2xl">Your bag is empty</p>
        <Link href="/shop/new-in" className="mt-6 inline-block bg-accent px-6 py-3 text-sm text-white">
          Continue shopping
        </Link>
      </div>
    );
  }

  // On the payment step, show exactly what the server worked out
  const summaryDiscount = checkout ? checkout.discount : discountAmount;
  const summaryCode = checkout ? checkout.discountCode : discount?.code ?? null;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div>
        {checkout ? (
          <PaymentStep checkout={checkout} onBack={() => setCheckout(null)} />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Contact */}
            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Contact</h2>
                {sessionLoaded && !user && (
                  <Link href="/account/login?next=/checkout" className="text-xs text-muted underline underline-offset-4 hover:text-ink">
                    Have an account? Sign in
                  </Link>
                )}
              </div>
              <div className="mt-4">
                <Field label="Email address" id="email">
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                {emailSuggestion ? (
                  <p className="mt-2 text-xs">
                    Did you mean <strong>{emailSuggestion}</strong>?{' '}
                    <button type="button" onClick={() => setEmail(emailSuggestion)} className="underline underline-offset-4">
                      Yes, fix it
                    </button>
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-muted">We'll send your order confirmation and tracking here.</p>
                )}
              </div>
            </section>

            {/* Delivery address */}
            <section>
              <h2 className="text-sm font-medium">Delivery address</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Country" id="country">
                    <select id="country" value={address.country} onChange={update('country')} className={inputClass}>
                      {countries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Full name" id="fullName">
                    <input id="fullName" required autoComplete="name" value={address.fullName} onChange={update('fullName')} className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Address line 1" id="line1">
                    <input id="line1" required autoComplete="address-line1" value={address.line1} onChange={update('line1')} className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Address line 2 (optional)" id="line2">
                    <input id="line2" autoComplete="address-line2" value={address.line2} onChange={update('line2')} className={inputClass} />
                  </Field>
                </div>
                <Field label="Town / city" id="city">
                  <input id="city" required autoComplete="address-level2" value={address.city} onChange={update('city')} className={inputClass} />
                </Field>
                <Field label="Postcode" id="postcode">
                  <input id="postcode" required autoComplete="postal-code" value={address.postcode} onChange={update('postcode')} className={inputClass} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Phone (for delivery updates)" id="phone">
                    <input id="phone" type="tel" required autoComplete="tel" value={address.phone} onChange={update('phone')} className={inputClass} />
                  </Field>
                </div>
              </div>
            </section>

            {/* Delivery method */}
            <section>
              <h2 className="text-sm font-medium">Delivery method</h2>
              <div className="mt-4 space-y-2">
                {methods.map((m) => {
                  const free = m.freeOver != null && itemsAfterDiscount >= m.freeOver;
                  return (
                    <label
                      key={m.code}
                      className={`flex cursor-pointer items-center justify-between border bg-surface px-4 py-4 text-sm ${
                        methodCode === m.code ? 'border-ink' : 'border-line'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="method"
                          value={m.code}
                          checked={methodCode === m.code}
                          onChange={() => setMethodCode(m.code)}
                        />
                        <span>
                          {m.name}
                          <span className="block text-xs text-muted">
                            {m.minDays === m.maxDays
                              ? `${m.minDays} working day`
                              : `${m.minDays}–${m.maxDays} working days`}
                          </span>
                        </span>
                      </span>
                      <span>{free ? 'Free' : formatPrice(m.price)}</span>
                    </label>
                  );
                })}
              </div>
              {address.country !== 'GB' && (
                <p className="mt-3 text-xs text-muted">
                  Orders outside the UK may be charged import duties or taxes on delivery.
                </p>
              )}
            </section>

            {error && (
              <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !methodCode}
              className="w-full bg-accent py-4 text-sm text-white transition-opacity disabled:opacity-50"
            >
              {submitting ? 'Reserving your items…' : 'Continue to payment'}
            </button>
          </form>
        )}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderSummary
          items={items}
          subtotal={checkout?.subtotal ?? subtotal}
          shippingCost={checkout ? checkout.shippingCost : shippingCost}
          discount={summaryDiscount}
          discountCode={summaryCode}
        >
          <DiscountCodeBox
            applied={summaryCode ? { code: summaryCode } : null}
            locked={!!checkout}
            onApply={applyDiscount}
            onRemove={() => setDiscount(null)}
          />
        </OrderSummary>
      </div>
    </div>
  );
}