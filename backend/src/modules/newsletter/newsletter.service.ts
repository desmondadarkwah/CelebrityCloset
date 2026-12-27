import crypto from 'crypto';
import { Subscriber } from './subscriber.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { SubscribeInput } from './newsletter.validation';

const newToken = () => crypto.randomBytes(32).toString('hex'); // 64 hex characters

// Always "succeeds" from the visitor's point of view, so nobody can check who's subscribed
export async function subscribe({ email, source }: SubscribeInput) {
  const existing = await Subscriber.findOne({ email });

  if (!existing) {
    try {
      await Subscriber.create({ email, source, subscribedAt: new Date(), unsubscribeToken: newToken() });
    } catch (err) {
      if (!isDuplicateKeyError(err)) throw err; // two sign-ups at once: already saved, fine
    }
    return;
  }

  if (existing.status === 'unsubscribed') {
    existing.status = 'subscribed';
    existing.source = source;
    existing.subscribedAt = new Date();
    existing.unsubscribedAt = undefined;
    await existing.save();
  }
}

export async function unsubscribeByToken(token: string) {
  const sub = await Subscriber.findOne({ unsubscribeToken: token });
  if (!sub) throw new AppError('This unsubscribe link is not valid or has expired.', 404);

  if (sub.status !== 'unsubscribed') {
    sub.status = 'unsubscribed';
    sub.unsubscribedAt = new Date();
    await sub.save();
  }

  // "d***@gmail.com": shows which address, without revealing all of it
  const [name, domain] = sub.email.split('@');
  return { email: `${name[0]}***@${domain}` };
}

// ---------- Admin ----------

export async function getNewsletterSummary() {
  const [subscribed, unsubscribed, recent] = await Promise.all([
    Subscriber.countDocuments({ status: 'subscribed' }),
    Subscriber.countDocuments({ status: 'unsubscribed' }),
    Subscriber.find({ status: 'subscribed' })
      .sort({ subscribedAt: -1 })
      .limit(25)
      .select('email source subscribedAt unsubscribeToken')
      .lean(),
  ]);
  return { subscribed, unsubscribed, recent };
}

// When a customer asks by email to be removed
export async function adminUnsubscribe(id: string) {
  const sub = await Subscriber.findById(id);
  if (!sub) throw new AppError('Subscriber not found', 404);
  sub.status = 'unsubscribed';
  sub.unsubscribedAt = new Date();
  await sub.save();
}

// Spreadsheet-safe: a value starting with = + - @ could run as a formula in Excel
const csvCell = (value: string) => {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function exportSubscribersCsv() {
  const subs = await Subscriber.find({ status: 'subscribed' }).sort({ subscribedAt: 1 }).lean();
  const rows = subs.map((s) => [s.email, s.source, s.subscribedAt.toISOString()].map(csvCell).join(','));
  return ['email,source,subscribed_at', ...rows].join('\r\n');
}