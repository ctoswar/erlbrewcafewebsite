export type PageKey = 'menu' | 'events' | 'visit';

export const SITE = {
  name: 'Erlbrew Cafe',
  wordmark: 'Erlbrew',
  katakana: 'カフェ',
  tagline: 'Where every cup tells a story.',
  phoneDisplay: '+63 927 330 0854',
  phoneHref: 'tel:+639273300854',
  email: 'erlbrewcafe@gmail.com',
  emailHref: 'mailto:erlbrewcafe@gmail.com',
  mapsUrl: 'https://maps.app.goo.gl/y28C4qq5ym1svb9Y7?g_st=ic',
  mapsSearchUrl: 'https://www.google.com/maps/search/?api=1&query=Erlbrew+Cafe+Kawit',
  facebook: 'https://www.facebook.com/profile.php?id=61590518994157',
  instagram: 'https://instagram.com/erlbrewcafe',
  threads: 'https://www.threads.com/@erlbrewcafe',
  address: {
    line1: 'Lot 4 Azalea St., Masaito, corner Advincula Ave.',
    line2: 'Kawit, Cavite 4104, Philippines',
    line3: "Inside Wash 'n Spices Auto Oasis (Unit 1C)",
    line4: '',
  },
  hoursLabel: 'Open daily · 8 AM – 9 PM',
} as const;

export const FULL_ADDRESS = `${SITE.address.line1}, ${SITE.address.line2}`;

export const NAV_ITEMS = [
  { key: 'about', label: 'About', href: '/#about' },
  { key: 'menu', label: 'Menu', href: '/menu' },
  { key: 'events', label: 'Coffee Cart', href: '/events' },
  { key: 'visit', label: 'Visit', href: '/contact' },
] as const;

export const PAGE_CTA: Record<PageKey, { label: string; href: string }> = {
  menu: { label: 'Find us', href: '/contact' },
  events: { label: 'Check a date', href: '#inquiry' },
  visit: { label: 'Call us', href: SITE.phoneHref },
};

export const EVENT_TYPES = [
  'Wedding',
  'Birthday',
  'Company gathering',
  'Market or pop-up',
  'Private party',
  'At the cafe',
  'Something else',
] as const;
