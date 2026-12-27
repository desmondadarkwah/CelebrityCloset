import { Schema, model } from 'mongoose';

export const SUBSCRIBER_STATUSES = ['subscribed', 'unsubscribed'] as const;
export const SUBSCRIBE_SOURCES = ['footer', 'checkout', 'account'] as const;

export interface ISubscriber {
  email: string;
  status: (typeof SUBSCRIBER_STATUSES)[number];
  source: (typeof SUBSCRIBE_SOURCES)[number]; // where they agreed (proof of consent)
  subscribedAt: Date;
  unsubscribedAt?: Date;
  unsubscribeToken: string; // private, random, used in the unsubscribe link
}

const subscriberSchema = new Schema<ISubscriber>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: SUBSCRIBER_STATUSES, default: 'subscribed', index: true },
    source: { type: String, enum: SUBSCRIBE_SOURCES, default: 'footer' },
    subscribedAt: { type: Date, required: true },
    unsubscribedAt: Date,
    unsubscribeToken: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export const Subscriber = model<ISubscriber>('Subscriber', subscriberSchema);