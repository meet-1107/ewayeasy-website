'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GoogleG } from './SignInCTA';
import PlayLink from './PlayLink';
import { SignupButton, type CtaEvent } from './Tracked';
import { OFFER_TEXT, PROOF } from '@/lib/offer';
import { isSignedInHint } from '@/lib/signin';

/** Per-page wording for the bar: the commercial pages ask for the action that page is about. */
const PAGES: Record<string, { label: string; placement: string; next?: string; event?: CtaEvent; note?: string }> = {
  '/bulk-eway-bill-generation': { label: 'Generate Bulk Now', placement: 'sticky_bulk', next: '/app/eway-bill/bulk', event: 'bulk_cta_click', note: `No Excel or JSON · ${OFFER_TEXT.perBill}` },
  '/eway-bill-generator': { label: 'Generate an E-Way Bill Free', placement: 'sticky_generator', next: '/app/eway-bill/generate' },
  '/pricing': { label: 'Start Free, Pay ₹5 per Bill', placement: 'sticky_pricing' },
};

/**
 * Mobile-only bar shown after scrolling. Hidden on tool pages (it would cover forms),
 * on the web app and its sign-in pages, and for visitors already signed in on this browser.
 */
export default function StickyCTA() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setSignedIn(isSignedInHint());
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (signedIn || dismissed || !visible || pathname.startsWith('/tools/') || pathname === '/invoice-generator' || pathname === '/app' || pathname.startsWith('/app/') || pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') return null;
  const page = PAGES[pathname];
  const download = pathname === '/download';
  return (
    <div className="sticky-cta no-print fixed inset-x-0 bottom-0 z-40 border-t border-brand-900/10 bg-white/95 px-4 py-3 shadow-lift backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        {download ? (
          <PlayLink placement="sticky_download" className="btn-primary flex-1 justify-center px-3 py-2.5 text-[15px]">
            Get the Android app on Google Play
          </PlayLink>
        ) : page ? (
          <SignupButton placement={page.placement} next={page.next} event={page.event} label={page.label} className="btn-primary flex-1 justify-center px-3 py-2.5 text-[15px]" />
        ) : (
          <SignupButton
            placement="sticky_bar"
            className="btn-primary flex-1 justify-center px-3 py-2.5 text-[15px]"
            label={<><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white"><GoogleG /></span>Start Generating Free</>}
          />
        )}
        <button aria-label="Dismiss" className="p-1.5 text-ink-faint" onClick={() => setDismissed(true)}>✕</button>
      </div>
      <p className="mt-1.5 truncate text-center text-[11px] text-ink-faint">
        {page?.note ?? (download ? `Rated ${PROOF.rating}★ on Google Play · Same account as the web app` : `${OFFER_TEXT.invoices} · ${OFFER_TEXT.perBill} · ${OFFER_TEXT.noSubscription}`)}
      </p>
    </div>
  );
}
