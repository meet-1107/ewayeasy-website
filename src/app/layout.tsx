import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import type { CSSProperties } from 'react';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Consent from '@/components/Consent';
import StickyCTA from '@/components/StickyCTA';
import GoogleOneTap from '@/components/GoogleOneTap';
import HideOnAppRoutes from '@/components/SiteChrome';
import JsonLd from '@/components/JsonLd';
import { LANG_TAG } from '@/lib/locale';
import { FOUNDER, FOUNDER_PROFILES, GSC_VERIFICATION, PLAY_STORE_URL, SITE, SITE_URL, SOCIAL, SUPPORT_EMAIL } from '@/lib/site';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display', display: 'swap', weight: ['600', '700', '800'] });
/** The font stacks with the small ₹ fonts of globals.css in front. */
const inter = `'Inter Rupee', ${sans.style.fontFamily}`;
const fonts = {
  '--inter': inter,
  '--font-sans': inter,
  '--font-display': `'Jakarta Rupee', ${display.style.fontFamily}`,
} as CSSProperties;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'EwayEasy: E-Way Bill App for Indian Businesses', template: '%s | EwayEasy' },
  description: SITE.description,
  applicationName: SITE.name,
  // Allow full snippets and large image previews (needed for Google Discover and rich previews in Bing/Copilot).
  robots: {
    index: true,
    follow: true,
    'max-snippet': -1,
    'max-image-preview': 'large',
    'max-video-preview': -1,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  },
  alternates: { types: { 'application/rss+xml': [{ url: '/feed.xml', title: 'EwayEasy guides and articles' }] } },
  icons: { icon: [{ url: '/favicon.ico?v=2', sizes: '48x48' }, { url: '/favicon.svg?v=2', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png?v=2' },
  verification: GSC_VERIFICATION ? { google: GSC_VERIFICATION } : undefined,
};

export const viewport: Viewport = { themeColor: '#07533F', width: 'device-width', initialScale: 1 };

const orgLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: SITE.name,
      alternateName: ['E-Way Easy', 'EWay Easy', 'E Way Easy'],
      url: SITE_URL,
      description: SITE.description,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
      founder: { '@type': 'Person', name: FOUNDER.name, url: `${SITE_URL}/about`, sameAs: FOUNDER_PROFILES.map((p) => p.href) },
      address: { '@type': 'PostalAddress', addressLocality: 'Nani Bhagedi', addressRegion: 'Gujarat', addressCountry: 'IN' },
      areaServed: { '@type': 'Country', name: 'India' },
      ...(SUPPORT_EMAIL ? { email: SUPPORT_EMAIL, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SUPPORT_EMAIL } } : {}),
      sameAs: [...SOCIAL.map((p) => p.href), ...(PLAY_STORE_URL ? [PLAY_STORE_URL] : [])],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={LANG_TAG} className={`${sans.variable} ${display.variable}`} style={fonts}>
      <body className="font-sans">
        <JsonLd data={orgLd} />
        <HideOnAppRoutes><Header /></HideOnAppRoutes>
        <main id="main">{children}</main>
        <HideOnAppRoutes>
          <Footer />
          <StickyCTA />
          <GoogleOneTap />
        </HideOnAppRoutes>
        <Consent />
      </body>
    </html>
  );
}
