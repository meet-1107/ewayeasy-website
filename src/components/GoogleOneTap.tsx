'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { isAppRoute } from './SiteChrome';
import { whenIdle } from '@/lib/idle';
import { isSignedInHint, rememberSrc, trackSignInStart, trackSignInSuccess } from '@/lib/signin';

/**
 * Google One Tap on public pages (Google Identity Services). Off unless NEXT_PUBLIC_GOOGLE_CLIENT_ID
 * (the OAuth *Web* client of the Firebase project) is set. Shown only to signed-out visitors, never on
 * /login, /register or /app/*, and not again for 7 days after the visitor closes it. The script loads
 * only after 5 seconds or the first scroll, and then when the page is at rest, so it slows neither the first paint nor the
 * scrolling.
 * On success: Firebase signInWithCredential(GoogleAuthProvider.credential(idToken)), then /app/dashboard
 * (new accounts are sent on to business setup and the Terms screen by the web app itself).
 */
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
const DISMISS_KEY = 'ewayeasy:onetap-dismissed-at';
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const GSI_SRC = 'https://accounts.google.com/gsi/client';
/** No scrolling for this long: the page is at rest. */
const REST_MS = 600;

type PromptNote = {
  isSkippedMoment?: () => boolean;
  isDismissedMoment?: () => boolean;
  getDismissedReason?: () => string;
};
type Gsi = {
  accounts: {
    id: {
      initialize: (o: Record<string, unknown>) => void;
      prompt: (cb?: (n: PromptNote) => void) => void;
      cancel: () => void;
    };
  };
};
declare global {
  interface Window { google?: Gsi }
}

function coolingDown(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < COOLDOWN_MS;
  } catch {
    return true; // storage blocked: don't nag
  }
}
function startCooldown() {
  try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* storage blocked */ }
}

function loadGsi(): Promise<Gsi> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  return new Promise((resolve, reject) => {
    let s = document.getElementById('gsi-client') as HTMLScriptElement | null;
    if (!s) {
      s = document.createElement('script');
      s.id = 'gsi-client';
      s.src = GSI_SRC;
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
    s.addEventListener('load', () => (window.google ? resolve(window.google) : reject(new Error('gsi'))));
    s.addEventListener('error', () => reject(new Error('gsi')));
  });
}

async function onCredential(response: { credential?: string }) {
  if (!response.credential) return;
  rememberSrc('one_tap');
  trackSignInStart('google_one_tap');
  try {
    const { signInWithGoogleIdToken } = await import('@/webapp/firebase');
    await signInWithGoogleIdToken(response.credential);
    trackSignInSuccess();
    window.location.assign('/app/dashboard');
  } catch (error) {
    startCooldown();
    // Only the error code: never the credential or the error's customData.
    console.warn('One Tap sign-in failed', (error as { code?: string })?.code ?? 'unknown');
  }
}

export default function GoogleOneTap() {
  const pathname = usePathname();
  useEffect(() => {
    if (!CLIENT_ID || isAppRoute(pathname) || isSignedInHint() || coolingDown()) return;
    let done = false;
    let rest: ReturnType<typeof setTimeout> | undefined;
    let cancelIdle: (() => void) | undefined;
    // Every scroll starts the wait anew.
    const atRest = () => {
      clearTimeout(rest);
      cancelIdle?.();
      rest = setTimeout(() => { cancelIdle = whenIdle(start); }, REST_MS);
    };
    const timer = setTimeout(atRest, 5000);
    const stopWaiting = () => {
      done = true;
      window.removeEventListener('scroll', atRest);
      clearTimeout(timer);
      clearTimeout(rest);
      cancelIdle?.();
    };
    const start = () => {
      if (done) return;
      stopWaiting();
      void loadGsi().then((g) => {
        g.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: onCredential,
          auto_select: false,
          cancel_on_tap_outside: true,
          context: 'signin',
          itp_support: true,
          use_fedcm_for_prompt: true,
        });
        g.accounts.id.prompt((n) => {
          try {
            if (n.isSkippedMoment?.()) startCooldown();
            else if (n.isDismissedMoment?.() && n.getDismissedReason?.() !== 'credential_returned') startCooldown();
          } catch { /* FedCM may not report moments */ }
        });
      }).catch(() => undefined);
    };
    window.addEventListener('scroll', atRest, { passive: true });
    return () => {
      stopWaiting();
      try { window.google?.accounts.id.cancel(); } catch { /* not loaded */ }
    };
  }, [pathname]);
  return null;
}
