import type { Metadata } from 'next';
import { PLAY_STORE_URL, SITE, SITE_URL } from './site';
import { OFFER_TEXT } from './offer';
import { PLANS } from './plans';
import { HINDI, LANG_TAG, hasHindi, localePath } from './locale';

/** Full address of a page in the language of this build, or of a file. */
export function absoluteUrl(path = '/') {
  const here = localePath(path);
  return `${SITE_URL}${here === '/' ? '' : here}`;
}

export const ORG_ID = `${SITE_URL}/#org`;

/** Site name markup: Google reads it from the home page only, so it is emitted there (src/app/page.tsx). */
export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE.name,
    alternateName: ['E-Way Easy', 'Eway Easy', 'ewayeasy.in'],
    url: SITE_URL,
    inLanguage: ['en-IN', 'hi-IN'],
    publisher: { '@id': ORG_ID },
  };
}

/** Must match the title template in src/app/layout.tsx. */
export const TITLE_SUFFIX = ' | EwayEasy';

/** Publisher logo for Article markup: a raster image, as Google asks. */
export const LOGO_LD = { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 };

/** Real pixel size of the images we use for previews (covers are 1280×720, the default card is 1200×630). */
export function imageSize(src: string) {
  return src.includes('/images/covers/') ? { width: 1280, height: 720 } : { width: 1200, height: 630 };
}

/** Content dates are stored as YYYY-MM-DD; search engines prefer ISO 8601 with a time zone (IST). */
export function isoDate(d?: string) {
  if (!d) return undefined;
  return d.includes('T') ? d : `${d}T09:00:00+05:30`;
}

export function imageLd(src?: string, alt?: string) {
  const path = src ?? '/images/og-default.png';
  return { '@type': 'ImageObject', url: absoluteUrl(path), ...imageSize(path), ...(alt ? { caption: alt } : {}) };
}

/** Article / BlogPosting markup shared by guides and blog posts. Must match what the page shows. */
export function articleLd(o: {
  type: 'Article' | 'BlogPosting';
  path: string;
  headline: string;
  description: string;
  published?: string;
  modified?: string;
  image?: string;
  imageAlt?: string;
  section?: string;
  keywords?: string[];
  wordCount?: number;
  author: { name: string; url: string };
}) {
  return {
    '@context': 'https://schema.org',
    '@type': o.type,
    headline: o.headline,
    description: o.description,
    datePublished: isoDate(o.published),
    dateModified: isoDate(o.modified ?? o.published),
    author: { '@type': 'Person', name: o.author.name, url: o.author.url },
    publisher: { '@type': 'Organization', '@id': ORG_ID, name: SITE.name, logo: LOGO_LD },
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(o.path) },
    image: [imageLd(o.image, o.imageAlt)],
    ...(o.section ? { articleSection: o.section } : {}),
    ...(o.keywords?.length ? { keywords: o.keywords.join(', ') } : {}),
    ...(o.wordCount ? { wordCount: o.wordCount } : {}),
    inLanguage: LANG_TAG,
    isAccessibleForFree: true,
  };
}

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  /** Keep the page out of search results but let crawlers follow its links (pagination, near-empty hubs). */
  noindex?: boolean;
  /** With noindex: also ask crawlers not to follow the page's links (private app and sign-in pages). */
  nofollow?: boolean;
}): Metadata {
  const url = absoluteUrl(opts.path);
  const image = opts.image ?? '/images/og-default.png';
  // Title links: brand once, and short. Skip the " | EwayEasy" suffix when the title already names the
  // brand or the suffix would push it past ~65 characters (Google shows the site name separately).
  // hreflang: the English page and its Hindi version name each other; English is the default.
  const english = `${SITE_URL}${opts.path === '/' ? '' : opts.path}`;
  const languages = !opts.noindex && hasHindi(opts.path) ? { 'en-IN': english, 'hi-IN': `${SITE_URL}${localePath(opts.path, 'hi')}`, 'x-default': english } : undefined;
  const withSuffix = !opts.title.includes(SITE.name) && opts.title.length + TITLE_SUFFIX.length <= 65;
  return {
    title: withSuffix ? opts.title : { absolute: opts.title },
    description: opts.description,
    ...(opts.noindex ? { robots: { index: false, follow: !opts.nofollow } } : {}),
    // Page-level alternates replace the layout's, so the feed link is repeated here.
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
      types: { 'application/rss+xml': [{ url: '/feed.xml', title: 'EwayEasy guides and articles' }] },
    },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: SITE.name,
      locale: HINDI ? 'hi_IN' : SITE.locale,
      type: opts.type ?? 'website',
      images: [{ url: image, ...imageSize(image) }],
      ...(opts.type === 'article'
        ? { publishedTime: isoDate(opts.publishedTime), modifiedTime: isoDate(opts.modifiedTime ?? opts.publishedTime), authors: opts.authors }
        : {}),
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, images: [image] },
  };
}

export function breadcrumbLd(crumbs: { name: string; href: string }[], homeName = 'Home') {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: homeName, href: '/' }, ...crumbs].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  };
}

const SOFTWARE_APP_DESCRIPTION =
  'GST billing software for the web and Android: make GST invoices, generate e-invoices (IRN) and e-way bills from them, share a product catalogue, take orders, and keep purchases, payments and party ledgers.';

// Only features verified in content/EDITORIAL_BRIEF.md belong here. Web = ewayeasy.in/app; Android = the Play app.
const SOFTWARE_APP_FEATURES = [
  'GST invoice, bill of supply, delivery challan, proforma, credit note and debit note (web and Android)',
  'Generate an e-way bill from a GST invoice (web and Android)',
  'E-invoice (IRN) with the signed QR on the invoice (web and Android)',
  'Product catalogue PDF with rates, and an order link for customers (web and Android)',
  'Customer orders and stock by product and variant (web and Android)',
  'Purchase bills, expenses, cash and bank entries',
  'Fill buyer details from the GSTIN',
  'Fill HSN codes from saved products',
  'Calculate road distance from PIN codes',
  'Bill To / Ship To and Dispatch From details',
  'Update Part B and vehicle number',
  'Extend e-way bill validity',
  'Cancel an e-way bill',
  'Create a consolidated e-way bill',
  'Bulk e-way bills from saved invoices',
  'Print or save the e-way bill PDF and share details on WhatsApp',
  'Sales, purchase and party ledger reports',
  'Saved buyers, products, transporters and vehicles',
];

/**
 * The one SoftwareApplication JSON-LD block for the site; use it at most once per page.
 * No aggregateRating (there are no verified ratings) and no downloadUrl (the listing isn't public yet).
 */
export function softwareAppLd(description = SOFTWARE_APP_DESCRIPTION) {
  const monthly = PLANS.map((plan) => plan.prices.month / 100);
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE.name,
    operatingSystem: 'Android, Web browser',
    applicationCategory: 'BusinessApplication',
    url: absoluteUrl('/download'),
    ...(PLAY_STORE_URL ? { installUrl: PLAY_STORE_URL, downloadUrl: PLAY_STORE_URL } : {}),
    description,
    // Real web-app screens captured on sample data (public/images/product, see ProductShot.tsx).
    image: absoluteUrl('/images/product/dashboard-1600.webp'),
    screenshot: ['dashboard', 'invoice', 'generate', 'einvoice', 'catalogue'].map((s) => absoluteUrl(`/images/product/${s}-1600.webp`)),
    featureList: SOFTWARE_APP_FEATURES,
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: String(Math.min(...monthly)),
      highPrice: String(Math.max(...monthly)),
      offerCount: PLANS.length,
      priceCurrency: 'INR',
      description: `${OFFER_TEXT.trial}, then a monthly, 6-month or yearly plan. Prices shown are for one month.`,
      url: absoluteUrl('/pricing'),
    },
  };
}

export function faqLd(faq: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
