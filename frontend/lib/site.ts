// ─────────────────────────────────────────────────────────────
// THE SELLER'S DETAILS. Fill in everything marked [[ ]] before launch.
// Every content page, the footer and the legal pages read from here.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'Celebrity Closet',

  // Who legally runs the shop (UK law requires this on the website)
  // e.g. "Jane Smith trading as Celebrity Closet", or "Celebrity Closet Ltd"
  legalName: '[[LEGAL NAME]]',
  companyNumber: '', // e.g. '12345678' if a registered company. Leave '' for a sole trader

  // Contact
  email: '[[CUSTOMER EMAIL]]',
  phone: '', // optional, e.g. '+44 7700 900123'. Leave '' to hide
  whatsapp: '', // country code + number, no + or spaces, e.g. '447700900123'. Leave '' to hide
  hours: 'Monday to Friday, 9am to 5pm (UK time)',
  replyWithin: '1 working day',

  // Business and returns address (UK law requires a postal address)
  address: ['[[ADDRESS LINE 1]]', '[[TOWN / CITY]]', '[[POSTCODE]]', 'United Kingdom'],

  // Orders
  dispatchWithin: '1 working day',

  // About & Authenticity pages
  founderName: '[[FOUNDER FIRST NAME]]',
  foundedYear: '[[YEAR STARTED]]',
  sourcing:
    '[[WHERE THE STOCK COMES FROM, e.g. official brand stores, outlets and authorised retailers in the UK]]',

  // Social links: leave '' to hide
  socials: {
    instagram: '',
    tiktok: '',
  },
};

export const whatsappUrl = SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}` : '';

// The live web address. Set NEXT_PUBLIC_SITE_URL in .env.local (and on the host when going live)
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');