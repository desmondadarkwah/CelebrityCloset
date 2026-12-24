import { IOrder } from '../orders/order.model';
import { CLIENT_URL } from '../../config/email';

// ---------- helpers ----------

// Turn customer-typed text into safe HTML (blocks injected code)
function esc(value: string | undefined): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const money = (pence: number) => gbp.format(pence / 100);
const firstName = (order: IOrder) => order.shippingAddress.fullName.split(' ')[0];

export function trackingUrl(order: IOrder): string {
  return `${CLIENT_URL}/track-order?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}`;
}

// Shared layout: plain, elegant, and works in every email app (inline styles, tables)
function layout(heading: string, body: string): string {
  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f7f5f0;font-family:Helvetica,Arial,sans-serif;color:#141414;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f0;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e2da;">
        <tr><td style="padding:28px 32px;border-bottom:1px solid #e5e2da;font-family:Georgia,serif;font-size:24px;">Celebrity Closet</td></tr>
        <tr><td style="padding:32px;">
          <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;font-weight:normal;">${heading}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:20px 32px;border-top:1px solid #e5e2da;font-size:12px;color:#6b6b6b;">
          Questions? Just reply to this email.<br>Celebrity Closet · Authentic branded fashion, shipped from the UK
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:28px 0;"><a href="${href}" style="background:#2f3a2f;color:#ffffff;padding:14px 28px;text-decoration:none;font-size:14px;display:inline-block;">${label}</a></p>`;
}

function itemsTable(order: IOrder): string {
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e5e2da;font-size:14px;">
          ${esc(i.title)}<br><span style="color:#6b6b6b;font-size:12px;">${esc(i.optionLabel)} · Qty ${i.quantity}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #e5e2da;font-size:14px;">${money(i.lineTotal)}</td>
      </tr>`
    )
    .join('');

  // Only shown when a discount code was used
  const discountRow =
    order.discount > 0
      ? `<tr><td style="padding:10px 0;font-size:14px;color:#6b6b6b;">Discount${order.discountCode ? ` (${esc(order.discountCode)})` : ''}</td>
            <td align="right" style="padding:10px 0;font-size:14px;color:#a33a2b;">−${money(order.discount)}</td></tr>`
      : '';

  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
    ${rows}
    ${discountRow}
    <tr><td style="padding:10px 0;font-size:14px;color:#6b6b6b;">Delivery</td>
        <td align="right" style="padding:10px 0;font-size:14px;">${order.shippingCost === 0 ? 'Free' : money(order.shippingCost)}</td></tr>
    <tr><td style="padding:10px 0;font-size:16px;font-weight:bold;">Total</td>
        <td align="right" style="padding:10px 0;font-size:16px;font-weight:bold;">${money(order.total)}</td></tr>
  </table>`;
}

type Rendered = { subject: string; html: string; text: string };

// ---------- templates ----------

export function orderConfirmed(order: IOrder): Rendered {
  const m = order.shippingMethod;
  const days = m.minDays === m.maxDays ? `${m.minDays} working day` : `${m.minDays}–${m.maxDays} working days`;
  return {
    subject: `Order ${order.orderNumber} confirmed`,
    html: layout(
      `Thank you, ${esc(firstName(order))}`,
      `<p style="font-size:15px;line-height:1.6;">Your order <strong>${order.orderNumber}</strong> is confirmed. We're getting it ready now.</p>
       ${itemsTable(order)}
       <p style="font-size:14px;color:#6b6b6b;">Delivery: ${esc(m.name)} (${days})<br>
       To: ${esc(order.shippingAddress.fullName)}, ${esc(order.shippingAddress.city)}, ${esc(order.shippingAddress.postcode)}</p>
       ${button(trackingUrl(order), 'Track your order')}`
    ),
    text: `Thank you, ${firstName(order)}. Your order ${order.orderNumber} is confirmed. Total ${money(order.total)}. Track it: ${trackingUrl(order)}`,
  };
}

export function orderShipped(order: IOrder): Rendered {
  return {
    subject: `Your order ${order.orderNumber} is on its way`,
    html: layout(
      'Your order has shipped',
      `<p style="font-size:15px;line-height:1.6;">Good news, ${esc(firstName(order))}: order <strong>${order.orderNumber}</strong> is on its way.</p>
       <p style="font-size:15px;line-height:1.6;">Carrier: <strong>${esc(order.carrier)}</strong><br>Tracking number: <strong>${esc(order.trackingNumber)}</strong></p>
       ${button(trackingUrl(order), 'Track your order')}`
    ),
    text: `Order ${order.orderNumber} has shipped with ${order.carrier}. Tracking number: ${order.trackingNumber}. Track it: ${trackingUrl(order)}`,
  };
}

export function orderOutForDelivery(order: IOrder): Rendered {
  return {
    subject: `Order ${order.orderNumber} is out for delivery`,
    html: layout(
      'Arriving today',
      `<p style="font-size:15px;line-height:1.6;">Order <strong>${order.orderNumber}</strong> is out for delivery and should reach you today.</p>
       ${button(trackingUrl(order), 'Track your order')}`
    ),
    text: `Order ${order.orderNumber} is out for delivery today. Track it: ${trackingUrl(order)}`,
  };
}

export function orderDelivered(order: IOrder): Rendered {
  return {
    subject: `Order ${order.orderNumber} has been delivered`,
    html: layout(
      'Delivered',
      `<p style="font-size:15px;line-height:1.6;">Order <strong>${order.orderNumber}</strong> has been delivered. We hope you love it, ${esc(firstName(order))}.</p>
       <p style="font-size:14px;color:#6b6b6b;">Not quite right? You can request a return within 14 days from your order tracking page.</p>
       ${button(trackingUrl(order), 'View your order')}`
    ),
    text: `Order ${order.orderNumber} has been delivered. You can request a return within 14 days: ${trackingUrl(order)}`,
  };
}

export function returnRequested(order: IOrder): Rendered {
  return {
    subject: `Return request received for ${order.orderNumber}`,
    html: layout(
      "We've received your return request",
      `<p style="font-size:15px;line-height:1.6;">Thanks, ${esc(firstName(order))}. We've received your request to return order <strong>${order.orderNumber}</strong>.</p>
       <p style="font-size:15px;line-height:1.6;">We'll email you the return address and instructions within 1 working day.
       Once your parcel arrives back with us, we'll refund <strong>${money(order.total)}</strong> to your original payment method.</p>
       <p style="font-size:14px;color:#6b6b6b;">Please keep items unworn, with tags attached and in their original packaging.</p>
       ${button(trackingUrl(order), 'View your order')}`
    ),
    text: `We've received your return request for ${order.orderNumber}. We'll email you the return address within 1 working day. View your order: ${trackingUrl(order)}`,
  };
}

export function orderRefunded(order: IOrder): Rendered {
  const cancelled = order.statusHistory.some(
    (h) => h.status === 'cancelled' && h.note !== 'Payment not completed within 15 minutes'
  );
  const returned = order.statusHistory.some((h) => h.status === 'returned');

  const heading = returned
    ? 'Your return is complete'
    : cancelled
      ? 'Your order has been cancelled'
      : 'Your refund is on its way';

  return {
    subject: `Refund for order ${order.orderNumber}`,
    html: layout(
      heading,
      `<p style="font-size:15px;line-height:1.6;">We've refunded <strong>${money(order.total)}</strong> for order <strong>${order.orderNumber}</strong> to your original payment method.</p>
       <p style="font-size:14px;color:#6b6b6b;">Refunds usually appear within 5–10 working days, depending on your bank.</p>`
    ),
    text: `We've refunded ${money(order.total)} for order ${order.orderNumber}. It usually appears within 5–10 working days.`,
  };
}