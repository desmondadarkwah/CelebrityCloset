import express, { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { stripe } from '../../config/stripe';
import { handlePaymentSucceeded } from '../orders/payment.service';

const router = Router();

// Stripe needs the RAW body to verify the signature, so this route skips JSON parsing
router.post('/stripe', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;
  try {
    if (!signature || !secret) throw new Error('Missing signature or secret');
    event = stripe.webhooks.constructEvent(req.body, signature, secret);
  } catch (err) {
    console.error('⚠️ Rejected webhook with invalid signature:', (err as Error).message);
    res.status(400).send('Invalid signature');
    return;
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        // Keep the hold: the customer can retry with another card within 15 minutes
        console.log(`Payment failed for order ${event.data.object.metadata.orderNumber}`);
        break;
    }
    res.json({ received: true });
  } catch (err) {
    console.error('Webhook processing failed:', err);
    res.status(500).json({ received: false }); // a 500 makes Stripe retry later
  }
});

export default router;