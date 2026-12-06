'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogoMark } from './Logo';
import PlayLink from './PlayLink';

/** Mobile-only download bar shown after scrolling; hidden on tool pages so it never covers forms. */
export default function StickyCTA() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (dismissed || !visible || pathname.startsWith('/tools/') || pathname === '/download' || pathname === '/app' || pathname.startsWith('/app/') || pathname === '/login' || pathname === '/register' || pathname === '/forgot-password') return null;
  return (
    <div className="sticky-cta no-print fixed inset-x-0 bottom-0 z-40 border-t border-brand-900/10 bg-white/95 px-4 py-3 shadow-lift backdrop-blur md:hidden">
      <div className="flex items-center gap-3">
        <LogoMark className="h-10 w-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">Generate e-way bills on your phone</p>
          <p className="truncate text-xs text-ink-faint">E-Way Easy for Android · ₹5 per e-way bill</p>
        </div>
        <PlayLink placement="sticky_bar" className="btn-amber px-4 py-2">Get app</PlayLink>
        <button aria-label="Dismiss" className="p-1 text-ink-faint" onClick={() => setDismissed(true)}>✕</button>
      </div>
    </div>
  );
}
