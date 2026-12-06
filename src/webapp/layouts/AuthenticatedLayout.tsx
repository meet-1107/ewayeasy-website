'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { LogoMark } from '@/components/Logo';
import { api, ApiError } from '../api';
import { useAuth } from '../auth';
import { useStore } from '../store';
import AppSidebar from '../components/AppSidebar';
import AppHeader from '../components/AppHeader';
import OnboardingBanner from '../components/OnboardingBanner';
import SupportChat from '../components/SupportChat';
import { PrimaryButton, SecondaryButton } from '../components/Buttons';
import { FormCheckbox } from '../components/FormInput';
import { consentKey, LEGAL_VERSION, PENDING_CONSENT_KEY, pendingConsentFor, PRIVACY_URL, TERMS_URL } from '../shared/legal';
import { Spinner } from '../ui';

function FullScreen({ children }: { children: ReactNode }) {
  return <div className="grid min-h-[100dvh] place-items-center bg-ew-bg p-6 text-center text-ink-soft">{children}</div>;
}

/**
 * Every /app page: nothing private renders until the sign-in is known. Signed out → /login?next=…;
 * signed in with no business yet → /app/setup; terms not yet accepted → the consent screen.
 */
export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const store = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const here = `${pathname}${params.toString() ? `?${params.toString()}` : ''}`;
  const needsBusiness = store.isHydrated && !store.business && store.accountLoaded;

  useEffect(() => {
    if (auth.isLoading) return;
    if (!auth.signedIn) router.replace(`/login?next=${encodeURIComponent(here)}`);
  }, [auth.isLoading, auth.signedIn, here, router]);

  useEffect(() => {
    if (auth.signedIn && needsBusiness && pathname !== '/app/setup') router.replace('/app/setup');
  }, [auth.signedIn, needsBusiness, pathname, router]);

  if (auth.isLoading || !auth.signedIn) return <FullScreen><Spinner className="h-6 w-6 text-ew-primary" /></FullScreen>;
  if (!store.isHydrated || (!store.business && !store.accountLoaded)) {
    const failed = store.syncState === 'error' || store.syncState === 'offline';
    return (
      <FullScreen>
        <div className="grid justify-items-center gap-3">
          {failed ? null : <Spinner className="h-6 w-6 text-ew-primary" />}
          <p>{failed ? 'Could not load your account. Check your internet connection.' : 'Loading your account…'}</p>
          {failed ? <PrimaryButton onClick={() => void store.syncNow()}>Try again</PrimaryButton> : null}
          <button className="text-sm font-semibold text-ew-primary hover:underline" onClick={() => void auth.signOut()}>Sign out</button>
        </div>
      </FullScreen>
    );
  }
  if (needsBusiness && pathname !== '/app/setup') return <FullScreen><Spinner className="h-6 w-6 text-ew-primary" /></FullScreen>;
  return (
    <ConsentGate>
      <Chrome>{children}</Chrome>
    </ConsentGate>
  );
}

/** The current Terms & Privacy Policy must be accepted once per account (same rule as the app's ConsentGate). */
function ConsentGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const store = useStore();
  const workspaceId = store.workspaceId;
  const [state, setState] = useState<'checking' | 'ok' | 'required'>('checking');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!workspaceId) return;
    let active = true;
    (async () => {
      const key = consentKey(workspaceId);
      const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
      if (read(key) === LEGAL_VERSION) return 'ok' as const;
      try {
        if (pendingConsentFor(read(PENDING_CONSENT_KEY), auth.user?.email)) {
          await api.acceptConsent(LEGAL_VERSION, 'signup');
          try { localStorage.removeItem(PENDING_CONSENT_KEY); } catch { /* ignore */ }
        } else if ((await api.consent()).required) {
          return 'required' as const;
        }
        try { localStorage.setItem(key, LEGAL_VERSION); } catch { /* ignore */ }
        return 'ok' as const;
      } catch {
        return 'required' as const;
      }
    })().then((next) => active && setState(next));
    return () => { active = false; };
  }, [workspaceId, auth.user?.email]);

  const agree = async () => {
    setBusy(true);
    setError('');
    try {
      await api.acceptConsent(LEGAL_VERSION, 'prompt');
      try { if (workspaceId) localStorage.setItem(consentKey(workspaceId), LEGAL_VERSION); } catch { /* ignore */ }
      setState('ok');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save your consent. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  if (state === 'ok') return <>{children}</>;
  if (state === 'checking') return <FullScreen><Spinner className="h-6 w-6 text-ew-primary" /></FullScreen>;
  return (
    <FullScreen>
      <div className="w-full max-w-lg rounded-2xl border border-ew-line bg-white p-6 text-left shadow-sm">
        <LogoMark className="h-11 w-11" />
        <h1 className="mt-4 text-xl font-bold text-ink">Before you continue</h1>
        <p className="mt-1 text-sm text-ink-soft">Please read and accept our Terms &amp; Conditions and Privacy Policy to use E-Way Easy.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <SecondaryButton href={TERMS_URL} external icon="file">Read Terms &amp; Conditions</SecondaryButton>
          <SecondaryButton href={PRIVACY_URL} external icon="shield">Read Privacy Policy</SecondaryButton>
        </div>
        <div className="mt-4">
          <FormCheckbox checked={agreed} onChange={setAgreed}>I have read and agree to the Terms &amp; Conditions and the Privacy Policy.</FormCheckbox>
        </div>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <PrimaryButton icon="check" disabled={!agreed} loading={busy} onClick={() => void agree()}>Agree and continue</PrimaryButton>
          <SecondaryButton onClick={() => void auth.signOut()}>Sign out</SecondaryButton>
        </div>
      </div>
    </FullScreen>
  );
}

/** Sidebar + header around every signed-in page. The menu button opens a drawer below 1024 px and collapses the sidebar above. */
function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setDrawer(false), [pathname]);
  const toggle = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) setCollapsed((value) => !value);
    else setDrawer(true);
  };
  return (
    <div className={`min-h-[100dvh] bg-ew-bg ${collapsed ? '' : 'lg:pl-[240px]'}`}>
      <div className={`fixed inset-0 z-40 bg-black/40 lg:hidden ${drawer ? '' : 'hidden'}`} onClick={() => setDrawer(false)} aria-hidden />
      <aside className={`fixed inset-y-0 left-0 z-50 w-[240px] bg-ew-primary transition-transform ${drawer ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? '' : 'lg:translate-x-0'}`} aria-label="App navigation">
        <AppSidebar onClose={() => setDrawer(false)} />
      </aside>
      <AppHeader onMenu={toggle} />
      <main id="app-main" className="mx-auto w-full max-w-[1400px] px-3 py-4 sm:px-5 lg:px-6 lg:py-5"><OnboardingBanner />{children}</main>
      <SupportChat />
    </div>
  );
}
