'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import { INDUSTRY_NAV, NAV } from '@/lib/site';
import { signInHref, trackSignInCta } from '@/lib/signin';
import LanguageSwitch from './LanguageSwitch';

const UserIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path fill="currentColor" d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm0 9c4.4 0 8 2.2 8 5v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2c0-2.8 3.6-5 8-5Zm0 2c-3.4 0-6 1.6-6 3v1h12v-1c0-1.4-2.6-3-6-3Z"/></svg>
);

export default function Header() {
  const [open, setOpen] = useState(false);
  // Signed in to the web app on this browser (set by src/webapp/auth.tsx): the buttons open the dashboard.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    try {
      setSignedIn(localStorage.getItem('ewayeasy-web:signed-in') === '1');
    } catch {
      // Storage blocked: keep "Sign In".
    }
  }, []);
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const close = () => { if (menuRef.current) menuRef.current.open = false; };
  useEffect(close, [pathname]);
  const active = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 12);
        // Hide while reading down the page, show again on any scroll up (or an open menu).
        setHidden(y > 320 && y > last + 4 && !menuRef.current?.open);
        if (y < last - 4 || y <= 320) setHidden(false);
        last = y;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);
  const home = pathname === '/';
  const startHref = signInHref('header_start', { mode: 'register' });
  const loginHref = signInHref('header', { mode: 'login' });

  return (
    <header className={`site-header sticky top-0 z-50 px-3 pt-3 transition-[transform,background-color] duration-300 ease-out sm:px-5 ${hidden ? '-translate-y-[calc(100%+8px)]' : 'translate-y-0'} ${home && !scrolled ? 'bg-brand-700' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className={`header-pill relative mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 rounded-full border bg-white pl-3.5 pr-1.5 transition-[box-shadow,border-color] duration-300 ease-out sm:pl-6 sm:pr-2 ${scrolled ? 'border-brand-900/10 shadow-[0_12px_32px_-12px_rgba(7,83,63,.35)]' : 'border-white/60 shadow-[0_8px_24px_-16px_rgba(7,83,63,.4)]'}`}>
        <Link href="/" aria-label="EwayEasy home" className="shrink-0"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center xl:flex">
          {NAV.map((n) => {
            const cls = `nav-link relative whitespace-nowrap px-2.5 py-2 text-[14px] font-medium transition-colors hover:text-brand-700 ${
              active(n.href) ? 'is-active text-brand-700' : 'text-ink-soft'
            }`;
            if (n.href !== '/industries') return <Link key={n.href} href={n.href} className={cls}>{n.label}</Link>;
            // Industries: hover or keyboard focus opens the dropdown; the label itself goes to the hub.
            return (
              <div key={n.href} className="group/ind relative">
                <Link href={n.href} className={`${cls} inline-flex items-center gap-1`} aria-haspopup="true">
                  {n.label}
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 transition group-hover/ind:rotate-180" aria-hidden><path fill="currentColor" d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" /></svg>
                </Link>
                <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition duration-200 group-focus-within/ind:visible group-focus-within/ind:translate-y-0 group-focus-within/ind:opacity-100 group-hover/ind:visible group-hover/ind:translate-y-0 group-hover/ind:opacity-100">
                  <ul className="rounded-2xl border border-brand-900/10 bg-white p-2 shadow-lift">
                    {INDUSTRY_NAV.map((x) => (
                      <li key={x.href}>
                        <Link href={x.href} prefetch={false} className={`block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-brand-50 hover:text-brand-700 ${pathname === x.href ? 'bg-brand-50 text-brand-700' : 'text-ink'}`}>
                          {x.label}
                        </Link>
                      </li>
                    ))}
                    <li className="mt-1 border-t border-brand-900/10 pt-1">
                      <Link href="/industries" prefetch={false} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">All industries →</Link>
                    </li>
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitch className="hidden px-2.5 py-2.5 min-[350px]:inline-flex sm:px-3" />
          {signedIn ? (
            <Link href="/app/dashboard" className="btn-primary whitespace-nowrap px-4 py-2.5" aria-label="Open your EwayEasy dashboard">
              <UserIcon /><span>Dashboard</span>
            </Link>
          ) : (
            <>
              {/* Sign In opens EwayEasy on the web: the same account and data as the Android app. */}
              <Link href={loginHref} onClick={() => trackSignInCta('header')} rel="nofollow" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2.5 text-sm font-semibold text-brand-700 ring-1 ring-brand-700/25 transition hover:bg-brand-50 sm:px-3">
                <span className="hidden sm:block xl:hidden"><UserIcon /></span><span>Sign In</span>
              </Link>
              <Link href={startHref} onClick={() => trackSignInCta('header_start')} rel="nofollow" className={`btn-primary cta-shine relative hidden overflow-hidden whitespace-nowrap px-4 py-2.5 shadow-sm sm:inline-flex`}>
                Start Free Trial
              </Link>
            </>
          )}
          {/* Native <details> so the menu opens even before the page JavaScript has loaded (slow mobile data). */}
          <details ref={menuRef} className="group xl:hidden" onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary
              className="list-none cursor-pointer rounded-full p-2 text-ink hover:bg-brand-50 sm:p-2.5 [&::-webkit-details-marker]:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
                <path className="group-open:hidden" d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path className="hidden group-open:block" d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </summary>
            <nav id="mobile-nav" aria-label="Mobile" className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-3xl border border-brand-900/10 bg-white shadow-lift">
              <ul className="grid gap-1 p-3">
                {[{ label: 'Home', href: '/' }, ...NAV].map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} prefetch={false} onClick={close} className={`block rounded-xl px-3 py-3 font-medium ${active(n.href) && n.href !== '/' ? 'bg-brand-50 text-brand-700' : 'text-ink'}`}>
                      {n.label}
                    </Link>
                    {n.href === '/industries' && (
                      <ul className="mb-1 ml-3 grid grid-cols-2 gap-1 border-l-2 border-brand-200 pl-3">
                        {INDUSTRY_NAV.map((x) => (
                          <li key={x.href}>
                            <Link href={x.href} prefetch={false} onClick={close} className={`block rounded-lg px-2 py-2 text-sm ${pathname === x.href ? 'bg-brand-50 font-semibold text-brand-700' : 'text-ink-soft'}`}>
                              {x.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="px-3 pb-3 min-[350px]:hidden"><LanguageSwitch className="inline-flex px-4 py-3" /></div>
              {!signedIn && (
                <div className="grid gap-2 border-t border-brand-900/10 p-3 sm:hidden">
                  <Link href={signInHref('mobile_menu_start', { mode: 'register' })} onClick={() => { trackSignInCta('mobile_menu_start'); close(); }} rel="nofollow" className="btn-primary w-full">
                    Start Free Trial
                  </Link>
                </div>
              )}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
