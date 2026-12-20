import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { ShippingZone } from '../modules/shipping/shippingZone.model';
import { Country } from '../modules/shipping/country.model';

// PLACEHOLDER prices and times: confirm with the client
const ZONES = [
  {
    name: 'United Kingdom',
    methods: [
      { code: 'standard', name: 'Standard delivery', price: 399, freeOver: 10000, minDays: 1, maxDays: 3 },
      { code: 'express', name: 'Next-day delivery', price: 799, minDays: 1, maxDays: 1 },
    ],
    countries: [{ code: 'GB', name: 'United Kingdom', currency: 'GBP', sizeRegion: 'UK' }],
  },
  {
    name: 'Europe',
    methods: [{ code: 'standard', name: 'International delivery', price: 1499, minDays: 5, maxDays: 8 }],
    countries: [
      { code: 'FR', name: 'France', currency: 'EUR', sizeRegion: 'EU' },
      { code: 'DE', name: 'Germany', currency: 'EUR', sizeRegion: 'EU' },
      { code: 'IE', name: 'Ireland', currency: 'EUR', sizeRegion: 'UK' },
      { code: 'IT', name: 'Italy', currency: 'EUR', sizeRegion: 'EU' },
      { code: 'NL', name: 'Netherlands', currency: 'EUR', sizeRegion: 'EU' },
      { code: 'ES', name: 'Spain', currency: 'EUR', sizeRegion: 'EU' },
    ],
  },
  {
    name: 'North America',
    methods: [{ code: 'standard', name: 'International delivery', price: 1999, minDays: 5, maxDays: 10 }],
    countries: [{ code: 'US', name: 'United States', currency: 'USD', sizeRegion: 'US' }],
  },
  {
    name: 'West Africa',
    methods: [{ code: 'standard', name: 'International delivery', price: 2499, minDays: 7, maxDays: 14 }],
    countries: [
      { code: 'GH', name: 'Ghana', currency: 'GHS', sizeRegion: 'UK' },
      { code: 'NG', name: 'Nigeria', currency: 'NGN', sizeRegion: 'UK' },
    ],
  },
];

async function main() {
  await connectDB();

  for (const { countries, ...zoneData } of ZONES) {
    // "upsert" = update if it exists, create if it doesn't. Safe to run twice
    const zone = await ShippingZone.findOneAndUpdate({ name: zoneData.name }, zoneData, {
      upsert: true,
      returnDocument: 'after',
    });

    for (const country of countries) {
      await Country.findOneAndUpdate(
        { code: country.code },
        { ...country, zone: zone._id },
        { upsert: true }
      );
    }
    console.log(`✅ ${zone.name}: ${countries.map((c) => c.code).join(', ')}`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});