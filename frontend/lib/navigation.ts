export const NAV_LINKS = [
  { label: 'New in', href: '/shop/new-in' },
  { label: 'Men', href: '/shop/men' },
  { label: 'Women', href: '/shop/women' },
  { label: 'Fragrance', href: '/shop/fragrance' },
  { label: 'Gift sets', href: '/shop/gift-sets' },
  { label: 'Sale', href: '/shop/sale' },
] as const;

// Used by the footer AND the mobile menu, so they always match
export const HELP_LINKS = [
  { label: 'Track your order', href: '/track-order' },
  { label: 'Delivery', href: '/help/shipping' },
  { label: 'Returns', href: '/help/returns' },
  { label: 'Size guide', href: '/help/size-guide' },
  { label: 'FAQ', href: '/help/faq' },
  { label: 'Contact us', href: '/contact' },
] as const;

export const ABOUT_LINKS = [
  { label: 'Our story', href: '/about' },
  { label: 'Authenticity', href: '/authenticity' },
] as const;

export const LEGAL_LINKS = [
  { label: 'Privacy', href: '/legal/privacy' },
  { label: 'Terms', href: '/legal/terms' },
  { label: 'Cookies', href: '/legal/cookies' },
] as const;