'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GoogleG } from './SignInCTA';
import { OFFER_TEXT } from '@/lib/offer';
import { isSignedInHint, signInHref, trackSignInCta } from '@/lib/signin';

/**
 * Mobile-only "Start free" bar shown after scrolling. Hidden on tool pages (it would cover forms),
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
  return (
    <div className="sticky-cta no-print fixed inset-x-0 bottom-0 z-40 border-t border-brand-900/10 bg-white/95 px-4 py-3 shadow-lift backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <Link
          href={signInHref('sticky_bar')}
          onClick={() => trackSignInCta('sticky_bar')}
          rel="nofollow"
          className="btn-amber flex-1 justify-center px-3 py-2.5 text-[15px]"
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white"><GoogleG /></span>
          Start free — Continue with Google
        </Link>
        <button aria-label="Dismiss" className="p-1.5 text-ink-faint" onClick={() => setDismissed(true)}>✕</button>
      </div>
      <p className="mt-1.5 truncate text-center text-[11px] text-ink-faint">{OFFER_TEXT.invoices} · {OFFER_TEXT.perBill} · {OFFER_TEXT.noMobile}</p>
    </div>
  );
}
