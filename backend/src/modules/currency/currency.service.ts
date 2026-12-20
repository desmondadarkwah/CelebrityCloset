import { ExchangeRate } from './exchangeRate.model';

const BASE = 'GBP';
const SUPPORTED = ['GBP', 'EUR', 'USD', 'GHS', 'NGN'];
const MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATES_URL = `https://open.er-api.com/v6/latest/${BASE}`;

type Rates = { base: string; rates: Record<string, number>; fetchedAt: Date };

// Quick copy in memory so we don't hit the database on every request
let memory: Rates | null = null;

const isFresh = (date: Date) => Date.now() - new Date(date).getTime() < MAX_AGE_MS;

export async function getRates(): Promise<Rates> {
  if (memory && isFresh(memory.fetchedAt)) return memory;

  const saved = await ExchangeRate.findOne({ base: BASE }).lean();
  if (saved && isFresh(saved.fetchedAt)) {
    memory = { base: BASE, rates: saved.rates, fetchedAt: saved.fetchedAt };
    return memory;
  }

  try {
    const res = await fetch(RATES_URL, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`Rates API responded ${res.status}`);

    const body = (await res.json()) as { result: string; rates: Record<string, number> };
    if (body.result !== 'success') throw new Error('Rates API returned an error');

    const rates: Record<string, number> = { [BASE]: 1 };
    for (const code of SUPPORTED) {
      if (typeof body.rates[code] === 'number') rates[code] = body.rates[code];
    }

    const fetchedAt = new Date();
    await ExchangeRate.findOneAndUpdate({ base: BASE }, { rates, fetchedAt }, { upsert: true });

    memory = { base: BASE, rates, fetchedAt };
    return memory;
  } catch (err) {
    // Graceful degradation: keep the shop working with the last known rates
    console.error('Exchange rate refresh failed, using last saved rates:', err);
    if (saved) return { base: BASE, rates: saved.rates, fetchedAt: saved.fetchedAt };
    return { base: BASE, rates: { [BASE]: 1 }, fetchedAt: new Date(0) };
  }
}