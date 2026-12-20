import { Schema, model } from 'mongoose';

export interface IExchangeRate {
  base: string;                  // 'GBP'
  rates: Record<string, number>; // { GBP: 1, EUR: 1.17, GHS: 18.9, ... }
  fetchedAt: Date;
}

const exchangeRateSchema = new Schema<IExchangeRate>({
  base: { type: String, required: true, unique: true },
  rates: { type: Schema.Types.Mixed, required: true },
  fetchedAt: { type: Date, required: true },
});

export const ExchangeRate = model<IExchangeRate>('ExchangeRate', exchangeRateSchema);