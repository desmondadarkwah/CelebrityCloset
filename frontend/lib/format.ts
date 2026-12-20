const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

// 12000 → "£120.00"
export function formatPrice(pence: number): string {
  return gbp.format(pence / 100);
}