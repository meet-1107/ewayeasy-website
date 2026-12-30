'use client';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { api, ApiError, MOCK, webApi } from './api';
import { isRevokedSession, type AuthClient, type AuthUser } from './shared/auth-types';

/**
 * Sign-in state for the web app. Same flows as the Android app (ewb-vendor-app/state/auth.tsx):
 * Google popup; passwordless e-mail code (website: POST /auth/email-otp/login/*, then a Firebase custom
 * token); e-mail + password for existing password accounts, where a new account is created only after the 6-digit code
 * e-mailed by our server is entered (so the e-mail is verified); password reset by our server's
 * e-mail, falling back to Firebase's.
 */
type AuthValue = {
  user: AuthUser | null;
  /** A Firebase user with a verified e-mail (Google, or the registration code). */
  signedIn: boolean;
  isLoading: boolean;
  /** The saved session was revoked (e.g. password changed elsewhere). */
  sessionExpired: boolean;
  signInWithGoogle: () => Promise<boolean>;
  /** "Remember this device": local (on) or session (off) persistence for the next sign-in. */
  setRemember: (remember: boolean) => Promise<void>;
  /** Passwordless: e-mails a 6-digit code. Resolves the resend wait in seconds. */
  sendLoginCode: (email: string) => Promise<number>;
  /** Passwordless: checks the code and signs in to that e-mail's account. */
  verifyLoginCode: (email: string, code: string) => Promise<void>;
  /** Ends every session of the account (server), then this one. */
  signOutEverywhere: () => Promise<void>;
  /** `remember` false: signed out when the browser closes. */
  signIn: (email: string, password: string, remember?: boolean) => Promise<void>;
  /** Sends the 6-digit registration code. Resolves the resend cooldown in seconds. */
  sendRegistrationCode: (email: string) => Promise<number>;
  /** Checks the code, creates and activates the account, then signs out (the user signs in next). */
  completeRegistration: (email: string, password: string, code: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

/** Set while signed in on this browser, so the website header can say "Dashboard". */
export const SIGNED_IN_HINT = 'ewayeasy-web:signed-in';

async function applyRemember(remember: boolean) {
  if (MOCK) return;
  await (await import('./firebase')).setRememberMe(remember);
}

async function loadClient(): Promise<AuthClient> {
  // Written out (not MOCK) so the production build drops this branch and never ships ./mock.
  if (process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_WEBAPP_MOCK === '1') return (await import('./mock')).mockAuthClient();
  return (await import('./firebase')).authClient();
}

/** Asked for as soon as this file runs, not only once the page has come alive: the sign-in check then starts sooner. */
let early = typeof window === 'undefined' ? null : loadClient();
early?.catch(() => { early = null; });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const clientRef = useRef<Promise<AuthClient> | null>(null);
  const client = () => (clientRef.current ??= early ?? loadClient());

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    void client().then((c) => {
      if (cancelled) return;
      let first = true;
      let latest = 0;
      unsubscribe = c.onChange((nextUser) => {
        const event = ++latest;
        const restored = first && nextUser !== null;
        first = false;
        if (!restored) {
          setUser(nextUser);
          setLoading(false);
          return;
        }
        // A saved session can be revoked meanwhile: check it before opening the workspace.
        const check = nextUser.getIdToken(true).then(() => true, (error: unknown) => !isRevokedSession(error));
        const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 6000));
        void Promise.race([check, timeout]).then(async (valid) => {
          if (event !== latest) return;
          if (valid) {
            setUser(nextUser);
            setLoading(false);
            return;
          }
          setSessionExpired(true);
          await c.signOut().catch(() => undefined);
          if (event !== latest) return;
          setUser(null);
          setLoading(false);
        });
      });
    }, () => setLoading(false));
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signedIn = Boolean(user?.verified);
  useEffect(() => {
    if (isLoading) return;
    try {
      if (signedIn) localStorage.setItem(SIGNED_IN_HINT, '1');
      else localStorage.removeItem(SIGNED_IN_HINT);
    } catch {
      // Storage blocked: the header just keeps saying "Sign in".
    }
  }, [signedIn, isLoading]);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      signedIn,
      isLoading,
      sessionExpired,
      async signInWithGoogle() {
        setSessionExpired(false);
        // Opened straight from the click (an extra await first can get the popup blocked); always remembered.
        return (await client()).signInWithGoogle();
      },
      async setRemember(remember) {
        await client();
        await applyRemember(remember);
      },
      async sendLoginCode(email) {
        const { resendInSeconds } = await webApi.sendLoginCode(email.trim().toLowerCase());
        return resendInSeconds;
      },
      async verifyLoginCode(email, code) {
        setSessionExpired(false);
        const c = await client();
        const { customToken } = await webApi.verifyLoginCode(email.trim().toLowerCase(), code.trim());
        if (MOCK) return c.signInWithEmail(email.trim().toLowerCase(), '');
        await (await import('./firebase')).signInWithToken(customToken);
      },
      async signOutEverywhere() {
        await webApi.revokeAllSessions();
        await (await client()).signOut();
      },
      async signIn(email, password, remember = true) {
        setSessionExpired(false);
        const c = await client();
        await applyRemember(remember);
        await c.signInWithEmail(email.trim(), password);
      },
      async sendRegistrationCode(email) {
        const { cooldownSeconds } = await api.sendEmailOtp(email.trim());
        return cooldownSeconds;
      },
      async completeRegistration(email, password, code) {
        const c = await client();
        const { grant } = await api.verifyEmailOtp(email.trim(), code.trim());
        await c.createVerifiedAccount(email.trim().toLowerCase(), password, grant);
      },
      async resetPassword(email) {
        // Our own e-mail first; Firebase's e-mail if the server cannot send it.
        try {
          await api.requestPasswordReset(email.trim());
        } catch (error) {
          if (error instanceof ApiError && error.status === 400) throw error;
          await (await client()).resetPassword(email.trim());
        }
      },
      async signOut() {
        await (await client()).signOut();
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, signedIn, isLoading, sessionExpired],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
