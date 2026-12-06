// Sign-in conversion helpers shared by the website CTAs, Google One Tap and the web app's auth screens.
// Events (GA4 via src/lib/analytics.ts):
//   sign_in_cta_click  { placement, page }      a website CTA that leads to /login or /register was clicked
//   sign_in_start      { method, src }           the visitor started a sign-in (google | google_one_tap | email_otp | password)
//   sign_in_success    { method, src }           Firebase sign-in finished
//   sign_up_complete   { src }                   a new account finished business setup (first business saved)
// `src` is the CTA placement, passed as ?src= to /login and /register and kept in sessionStorage until used.
import { trackEvent } from './analytics';

export const SIGNED_IN_HINT_KEY = 'ewayeasy-web:signed-in';
const SRC_KEY = 'ewayeasy:signin-src';
const METHOD_KEY = 'ewayeasy:signin-method';

export type SignInMode = 'register' | 'login';

/** Placement names are short snake_case identifiers; anything else is dropped. */
export function cleanSrc(raw: string | null | undefined): string {
  return raw && /^[a-z0-9_-]{1,48}$/i.test(raw) ? raw : '';
}

/** /register?src=… (or /login), optionally with the page to open after signing in. */
export function signInHref(placement: string, opts: { mode?: SignInMode; next?: string; extra?: Record<string, string> } = {}): string {
  const params = new URLSearchParams();
  if (opts.next) params.set('next', opts.next);
  for (const [k, v] of Object.entries(opts.extra ?? {})) params.set(k, v);
  const src = cleanSrc(placement);
  if (src) params.set('src', src);
  const q = params.toString();
  return `/${opts.mode ?? 'register'}${q ? `?${q}` : ''}`;
}

export function trackSignInCta(placement: string) {
  if (typeof window === 'undefined') return;
  trackEvent('sign_in_cta_click', { placement, page: window.location.pathname });
}

/** True when this browser is signed in to the web app (set by src/webapp/auth.tsx). */
export function isSignedInHint(): boolean {
  try { return localStorage.getItem(SIGNED_IN_HINT_KEY) === '1'; } catch { return false; }
}

const ss = {
  get(k: string) { try { return sessionStorage.getItem(k) ?? ''; } catch { return ''; } },
  set(k: string, v: string) { try { sessionStorage.setItem(k, v); } catch { /* storage blocked */ } },
  del(k: string) { try { sessionStorage.removeItem(k); } catch { /* storage blocked */ } },
};

/** Called by /login and /register with their ?src=: remembered for the success events. */
export function rememberSrc(raw: string | null) {
  const src = cleanSrc(raw);
  if (src) ss.set(SRC_KEY, src);
}
export function currentSrc(): string {
  return ss.get(SRC_KEY) || 'direct';
}

export function trackSignInStart(method: string) {
  ss.set(METHOD_KEY, method);
  trackEvent('sign_in_start', { method, src: currentSrc() });
}

/** Once per sign-in: the method is cleared so a reload does not count it again. */
export function trackSignInSuccess() {
  const method = ss.get(METHOD_KEY);
  if (!method) return;
  ss.del(METHOD_KEY);
  trackEvent('sign_in_success', { method, src: currentSrc() });
}

export function trackSignUpComplete() {
  trackEvent('sign_up_complete', { src: currentSrc() });
  ss.del(SRC_KEY);
}
