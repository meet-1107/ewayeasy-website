// Central site configuration. Values that must be verified before launch come from
// environment variables and fall back to clearly-labelled placeholders — never guessed values.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.example.com').replace(/\/$/, '');
export const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL || '';
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || '';
// Support WhatsApp number (digits, with country code, e.g. 919800000000). Empty = no WhatsApp button is shown.
export const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || '').replace(/\D/g, '');
// The E-Way Easy app on the web (the Android app's own code exported for browsers; see scripts/build-webapp.mjs).
export const WEBAPP_URL = (process.env.NEXT_PUBLIC_WEBAPP_URL || 'https://ewayeasy-app.web.app').replace(/\/$/, '');
// Web3Forms access key (public by design; it only lets the site send mail to the address it was created for).
export const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || '';
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || '';
export const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || '';

export const SITE = {
  name: 'E-Way Easy',
  tagline: 'Invoice Bana. E-Way Easy Se Bhejo.',
  description:
    'E-Way Easy is e-way bill and GST sales invoice software for Indian businesses, on the web and on Android: create the sales invoice, then generate, update, extend or cancel the e-way bill from your desktop or phone. Free GST tools and e-way bill guides.',
  locale: 'en_IN',
};

export const AUTHOR = {
  name: 'Bhavesh Akabari',
  slug: 'bhavesh-akabari',
  role: 'Author, E-Way Easy',
  // Only verified information belongs here. Extend once a confirmed bio is supplied.
  bio: 'Bhavesh Akabari writes and edits the E-Way Easy guides on e-way bills, GST invoicing and day-to-day compliance workflows for Indian manufacturers, wholesalers and traders. Drafts are prepared with AI assistance; he edits each one and checks the facts against official GST and e-way bill sources, and every compliance article carries a "last verified" date.',
  topics: ['E-way bill process and rules', 'GST invoicing', 'Sales invoice workflows', 'Bulk e-way bill preparation', 'Compliance updates'],
};

/** Adds UTM parameters to the Play Store URL so clicks can be attributed by placement. */
// Founder facts as supplied by the business (October 2026). Keep to these; don't add details that weren't given.
export const FOUNDER = {
  name: 'Meet Akabari',
  role: 'Founder, E-Way Easy',
  village: 'Nani Bhagedi',
  near: 'Kalavad',
  state: 'Gujarat',
  photo: '/images/team/meet-akabari.jpg',
  previousWork: 'FactoHR',
  previousWorkYears: 1,
  buildMonths: 5,
};

// Official profiles, as supplied by the business (December 2026). Shown in the footer and listed as the
// Organization's sameAs in the site-wide JSON-LD.
export const SOCIAL = [
  { network: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61596256965492' },
  { network: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@E-WAYEASY' },
] as const;

// The founder's own profiles (supplied by the business, December 2026). Shown where the founder is introduced
// and listed as the founder Person's sameAs.
export const FOUNDER_PROFILES = [
  { network: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@meetakabari5837' },
  { network: 'x', label: 'X', href: 'https://x.com/meetakabari1107' },
] as const;

export function playStoreHref(placement: string): string | null {
  if (!PLAY_STORE_URL) return null;
  try {
    const url = new URL(PLAY_STORE_URL);
    // Google Play passes the `referrer` param through to the Install Referrer API.
    url.searchParams.set(
      'referrer',
      `utm_source=website&utm_medium=${encodeURIComponent(placement)}&utm_campaign=eway_easy_site`,
    );
    return url.toString();
  } catch {
    return null;
  }
}

// Primary navigation (Dec 2026 redesign): product pages first; tools, blog and the rest live in the footer.
export const NAV = [
  { label: 'E-Way Bill Generator', href: '/eway-bill-generator' },
  { label: 'Bulk Generation', href: '/bulk-eway-bill-generation' },
  { label: 'GST Invoice', href: '/invoice-generator' },
  { label: 'Features', href: '/features' },
  { label: 'Industries', href: '/industries' },
  { label: 'Guides', href: '/guides' },
  { label: 'Pricing', href: '/pricing' },
];

/** Header dropdown under Industries. Must match src/lib/industries.ts (checked by industries.test.ts). */
export const INDUSTRY_NAV = [
  { label: 'FMCG & Foods', href: '/industries/fmcg' },
  { label: 'Textile & Apparel', href: '/industries/textile-apparel' },
  { label: 'Pharma & Healthcare', href: '/industries/pharma' },
  { label: 'Auto Components', href: '/industries/automotive-components' },
  { label: 'Machinery & Engineering', href: '/industries/machinery-engineering' },
  { label: 'E-commerce & D2C', href: '/industries/ecommerce-d2c' },
];

export const CATEGORIES = [
  { slug: 'eway-bill', name: 'E-Way Bill', description: 'Generation, validity, distance, Part A/B, cancellation and special cases.' },
  { slug: 'gst-compliance', name: 'GST Compliance', description: 'CGST, SGST and IGST, HSN codes and GSTIN checks explained simply, with worked examples for Indian businesses.' },
  { slug: 'invoicing', name: 'Invoicing', description: 'Tax invoices, delivery challans and GST calculations on sales invoices.' },
  { slug: 'business-guides', name: 'Business Guides', description: 'Practical invoicing and dispatch workflows for Indian manufacturers, wholesalers and distributors, from data prep to tools.' },
  { slug: 'product-updates', name: 'Product Updates', description: 'What is new in the E-Way Easy app: features, workflow improvements and how to get the most from invoice-to-e-way-bill.' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

export function categoryName(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
}

export const OFFICIAL_SOURCES = [
  { title: 'E-Way Bill System (official portal)', url: 'https://ewaybillgst.gov.in/' },
  { title: 'E-Way Bill 2.0 portal', url: 'https://ewaybill2.gst.gov.in/' },
  { title: 'GST portal', url: 'https://www.gst.gov.in/' },
  { title: 'CBIC', url: 'https://www.cbic.gov.in/' },
];
