export type SizeRegion = 'UK' | 'EU' | 'US';
export const SIZE_REGIONS: SizeRegion[] = ['UK', 'EU', 'US'];

type Row = { EU: string; US: string };

// Men's/unisex sneaker sizes (standard chart, brands vary slightly)
const SHOE: Record<string, Row> = {
  '5': { EU: '38.5', US: '6' },
  '5.5': { EU: '39', US: '6.5' },
  '6': { EU: '40', US: '7' },
  '6.5': { EU: '40.5', US: '7.5' },
  '7': { EU: '41', US: '8' },
  '7.5': { EU: '42', US: '8.5' },
  '8': { EU: '42.5', US: '9' },
  '8.5': { EU: '43', US: '9.5' },
  '9': { EU: '44', US: '10' },
  '9.5': { EU: '44.5', US: '10.5' },
  '10': { EU: '45', US: '11' },
  '10.5': { EU: '45.5', US: '11.5' },
  '11': { EU: '46', US: '12' },
  '12': { EU: '47', US: '13' },
  '13': { EU: '48.5', US: '14' },
};

// Women's numeric clothing sizes
const CLOTHING: Record<string, Row> = {
  '4': { EU: '32', US: '0' },
  '6': { EU: '34', US: '2' },
  '8': { EU: '36', US: '4' },
  '10': { EU: '38', US: '6' },
  '12': { EU: '40', US: '8' },
  '14': { EU: '42', US: '10' },
  '16': { EU: '44', US: '12' },
  '18': { EU: '46', US: '14' },
  '20': { EU: '48', US: '16' },
};

const TABLES: Record<string, Record<string, Row>> = {
  shoe: SHOE,
  'clothing-numeric': CLOTHING,
};

export function supportsConversion(sizeSystem: string): boolean {
  return sizeSystem in TABLES;
}

// "UK 9" or "9" → "EU 44" (falls back to the original if unknown)
export function convertSize(ukSize: string, sizeSystem: string, region: SizeRegion): string {
  const table = TABLES[sizeSystem];
  if (!table) return ukSize;

  const key = ukSize.replace(/^uk\s*/i, '').trim();
  if (region === 'UK') return `UK ${key}`;

  const row = table[key];
  return row ? `${region} ${row[region]}` : ukSize;
}