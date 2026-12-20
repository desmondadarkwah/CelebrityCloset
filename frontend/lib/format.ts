const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

// 12000 → "£120.00"
export function formatPrice(pence: number): string {
  return gbp.format(pence / 100);
}

// Currencies where decimals look odd for these price levels (GH₵ 2,450 not GH₵ 2,449.73)
const WHOLE_NUMBER_CURRENCIES = new Set(['GHS', 'NGN']);

// 12000 pence in GHS at rate 18.9 → "GH₵2,268"
export function formatMoney(pence: number, currency: string, rate: number): string {
  const whole = WHOLE_NUMBER_CURRENCIES.has(currency);
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol', // "$" not "US$", "₦" not "NGN"
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format((pence / 100) * rate);
}