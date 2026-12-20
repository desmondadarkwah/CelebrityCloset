import { Schema, model, Types } from 'mongoose';

export const SIZE_REGIONS = ['UK', 'EU', 'US'] as const;

export interface ICountry {
  code: string;      // ISO code: GB, GH, NG, US, FR
  name: string;
  currency: string;  // GBP, GHS, NGN, USD, EUR
  sizeRegion: (typeof SIZE_REGIONS)[number];
  zone: Types.ObjectId;
  enabled: boolean;
}

const countrySchema = new Schema<ICountry>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, length: 2 },
    name: { type: String, required: true, trim: true },
    currency: { type: String, required: true, uppercase: true, length: 3 },
    sizeRegion: { type: String, enum: SIZE_REGIONS, default: 'UK' },
    zone: { type: Schema.Types.ObjectId, ref: 'ShippingZone', required: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Country = model<ICountry>('Country', countrySchema);