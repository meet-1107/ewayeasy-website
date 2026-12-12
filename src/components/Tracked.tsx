'use client';
import Link from 'next/link';
import { useEffect, type ReactNode } from 'react';
import { trackEvent } from '@/lib/analytics';
import { isSignedInHint, signInHref, trackSignInCta } from '@/lib/signin';

/**
 * Conversion events for the marketing pages (GA4 via src/lib/analytics.ts). Parameters are only the
 * placement name and the page path: never a GSTIN, invoice value, e-mail or anything a visitor typed.
 *
 *   hero_signup_click   { placement, page }  the homepage hero "Start Generating Free" button
 *   bulk_cta_click      { placement, page }  any link or button that leads to bulk generation
 *   app_download_click  { placement, page }  a link to /download or a Google Play badge/link
 *   pricing_view        { page }             /pricing was opened
 */
export type CtaEvent = 'hero_signup_click' | 'bulk_cta_click' | 'app_download_click';

export function trackCta(event: CtaEvent, placement: string) {
  if (typeof window === 'undefined') return;
  trackEvent(event, { placement, page: window.location.pathname });
}

/** An internal link that reports one of the CTA events when clicked. */
export function TrackedLink({
  href, event, placement, className, children, rel,
}: { href: string; event: CtaEvent; placement: string; className?: string; children: ReactNode; rel?: string }) {
  return (
    <Link href={href} className={className} rel={rel} onClick={() => trackCta(event, placement)}>
      {children}
    </Link>
  );
}

/**
 * Sign-up button for commercial pages: /register?src=<placement> (optionally opening `next` inside the app).
 * Sends sign_in_cta_click like every sign-in CTA, plus an extra event (hero_signup_click, bulk_cta_click).
 * Signed-in visitors go straight to the app page instead.
 */
export function SignupButton({
  placement, label, next, event, className = '',
}: { placement: string; label: ReactNode; next?: string; event?: CtaEvent; className?: string }) {
  // The hint is read on click so the static HTML stays identical for every visitor.
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (event) trackCta(event, placement);
    if (isSignedInHint()) {
      e.preventDefault();
      window.location.href = next ?? '/app/dashboard';
      return;
    }
    trackSignInCta(placement);
  };
  return (
    <Link href={signInHref(placement, { mode: 'register', next })} onClick={onClick} rel="nofollow" className={className}>
      {label}
    </Link>
  );
}

/** Fires one event when the page is opened (e.g. pricing_view). */
export function TrackView({ event }: { event: 'pricing_view' }) {
  useEffect(() => {
    trackEvent(event, { page: window.location.pathname });
  }, [event]);
  return null;
}
