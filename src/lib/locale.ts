// The site is built twice from the same source: in English at ewayeasy.in/…, and in Hindi at ewayeasy.in/hi/…
// (scripts/build-hindi.mjs translates a copy of the source and builds it with NEXT_PUBLIC_LOCALE=hi and basePath /hi).
// Everything that has to know which build it is in, or whether a page has a Hindi version, asks here.

export const LOCALE: 'en' | 'hi' = process.env.NEXT_PUBLIC_LOCALE === 'hi' ? 'hi' : 'en';
export const HINDI = LOCALE === 'hi';
/** For <html lang>, inLanguage and dates. */
export const LANG_TAG: 'en-IN' | 'hi-IN' = HINDI ? 'hi-IN' : 'en-IN';

/** The web app, sign-in, the legal pages (the English text is the binding one) and pages about the site itself. */
const ENGLISH_ONLY = /^\/(app|app-view|login|register|forgot-password|open|cover|privacy-policy|terms-and-conditions|refund-policy|disclaimer|authors|how-we-create-content|updates|hi|_not-found)(\/|$)/;
/** Guides and articles whose Hindi is not written yet (next.config.mjs compares content/ with content/hi/). */
const NOT_YET = new Set((process.env.NEXT_PUBLIC_NO_HINDI ?? '').split(',').filter(Boolean));

/** True for a page of the site (its English path) that has a Hindi version. */
export function hasHindi(href: string): boolean {
  if (!href.startsWith('/') || href.startsWith('//')) return false;
  const path = href.split(/[?#]/)[0]!;
  return !/\.[a-z0-9]{2,5}$/i.test(path) && !ENGLISH_ONLY.test(path) && !NOT_YET.has(path);
}

/** The address of a page in a language: /pricing is /hi/pricing in Hindi, and stays /privacy-policy where there is no Hindi. */
export function localePath(href: string, locale: 'en' | 'hi' = LOCALE): string {
  if (locale === 'en' || !hasHindi(href)) return href;
  return href === '/' ? '/hi' : `/hi${href.startsWith('/#') || href.startsWith('/?') ? href.slice(1) : href}`;
}
