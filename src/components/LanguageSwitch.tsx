'use client';
import { usePathname } from 'next/navigation';
import { HINDI, hasHindi, localePath } from '@/lib/locale';
import { trackEvent } from '@/lib/analytics';

/**
 * The other language, one tap away on every page. A page without a Hindi version leads to the Hindi home page.
 * A plain link on purpose: the two languages are separate builds (src/lib/locale.ts).
 */
export default function LanguageSwitch({ className = '' }: { className?: string }) {
  const pathname = usePathname() || '/';
  const to = HINDI ? 'en' : 'hi';
  const href = HINDI ? pathname : hasHindi(pathname) ? localePath(pathname, 'hi') : '/hi';
  return (
    <a
      href={href}
      hrefLang={HINDI ? 'en-IN' : 'hi-IN'}
      lang={HINDI ? 'en-IN' : 'hi-IN'}
      // hindi:off
      aria-label={HINDI ? 'Read this website in English' : 'यह वेबसाइट हिंदी में पढ़ें'}
      onClick={() => trackEvent('language_switch', { to, from_path: window.location.pathname })}
      className={`items-center whitespace-nowrap rounded-full text-[13px] font-semibold leading-none text-brand-700 ring-1 ring-brand-700/25 transition hover:bg-brand-50 ${className}`}
    >
      {/* The Hindi header is wider, so narrow phones get the short form. */}
      {HINDI ? <><span className="min-[400px]:hidden">EN</span><span className="hidden min-[400px]:inline">English</span></> : 'हिंदी'}
      {/* hindi:on */}
    </a>
  );
}
