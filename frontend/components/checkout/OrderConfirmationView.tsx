'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { getOrderConfirmation } from '@/lib/checkout';
import { useCart } from '@/lib/cart-store';
import { formatPrice } from '@/lib/format';
import type { OrderConfirmation } from '@/types/checkout';

const MAX_CHECKS = 10; // about 20 seconds

type Props = {
  orderId?: string;
  paymentIntentId?: string;
  redirectStatus?: string;
};

export function OrderConfirmationView({ orderId, paymentIntentId, redirectStatus }: Props) {
  const clearCart = useCart((s) => s.clear);
  const [order, setOrder] = useState<OrderConfirmation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!orderId || !paymentIntentId || redirectStatus === 'failed') return;

    let checks = 0;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const check = async () => {
      try {
        const result = await getOrderConfirmation(orderId, paymentIntentId);
        if (cancelled) return;
        setOrder(result);

        if (result.status === 'pending_payment' && ++checks < MAX_CHECKS) {
          timer = setTimeout(check, 2000); // webhook not here yet, check again
        } else if (result.status === 'pending_payment') {
          setGaveUp(true);
        }
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
    };

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderId, paymentIntentId, redirectStatus]);

  // Empty the bag once the order is confirmed as paid
  const isPaid = order != null && order.status !== 'pending_payment' && order.status !== 'cancelled';
  useEffect(() => {
    if (isPaid) clearCart();
  }, [isPaid, clearCart]);

  if (redirectStatus === 'failed') {
    return (
      <Message title="Payment didn't go through" text="No money was taken. Please go back and try another card.">
        <Link href="/checkout" className="mt-6 inline-block bg-accent px-6 py-3 text-sm text-white">
          Back to checkout
        </Link>
      </Message>
    );
  }

  if (!orderId || !paymentIntentId || error) {
    return (
      <Message
        title="We couldn't find that order"
        text="If you've just paid, check your email for a confirmation, or contact us and we'll help."
      />
    );
  }

  if (!order || (order.status === 'pending_payment' && !gaveUp)) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <Loader2 className="animate-spin" size={28} strokeWidth={1.5} />
        <p className="mt-4 font-display text-2xl">Confirming your payment…</p>
        <p className="mt-2 text-sm text-muted">This usually takes a few seconds.</p>
      </div>
    );
  }

  if (gaveUp) {
    return (
      <Message
        title="Your payment is being processed"
        text={`We'll email ${order.email} as soon as order ${order.orderNumber} is confirmed. There's no need to pay again.`}
      />
    );
  }

  const { shippingMethod: m } = order;

  return (
    <div className="mx-auto max-w-2xl py-12">
      <div className="text-center">
        <CheckCircle2 size={40} strokeWidth={1.25} className="mx-auto" />
        <h1 className="mt-4 font-display text-4xl md:text-5xl">Thank you, {order.shippingAddress.fullName.split(' ')[0]}</h1>
        <p className="mt-3 text-muted">
          Order <strong className="text-ink">{order.orderNumber}</strong> is confirmed. We've sent a receipt to{' '}
          {order.email}.
        </p>
      </div>

      <div className="mt-10 border border-line bg-surface p-6">
        <ul className="divide-y divide-line">
          {order.items.map((item, i) => (
            <li key={i} className="flex gap-4 py-4">
              <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-paper">
                {item.image && <Image src={item.image} alt={item.title} fill sizes="64px" className="object-cover" />}
              </div>
              <div className="flex flex-1 justify-between gap-3 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">{item.brand}</p>
                  <p>{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.optionLabel} · Qty {item.quantity}
                  </p>
                </div>
                <p>{formatPrice(item.lineTotal)}</p>
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-2 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery ({m.name})</dt>
            <dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-medium">
            <dt>Total paid</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 grid gap-6 border border-line bg-surface p-6 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-muted">Delivering to</p>
          <p className="mt-2">{order.shippingAddress.fullName}</p>
          <p className="text-muted">
            {order.shippingAddress.city}, {order.shippingAddress.postcode} · {order.shippingAddress.country}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-muted">Estimated delivery</p>
          <p className="mt-2">
            {m.minDays === m.maxDays ? `${m.minDays} working day` : `${m.minDays}–${m.maxDays} working days`}
          </p>
          <p className="text-muted">We'll email tracking details when it ships.</p>
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link href="/shop/new-in" className="inline-block bg-accent px-8 py-4 text-sm text-white">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <p className="font-display text-3xl">{title}</p>
      <p className="mt-3 text-sm text-muted">{text}</p>
      {children}
    </div>
  );
}