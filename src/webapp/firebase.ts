import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  getIdToken,
  GoogleAuthProvider,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithCredential,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';
import { api } from './api';
import { completeRegistration, PendingRegistrationError, toAuthUser, type AuthClient } from './shared/auth-types';

/**
 * Firebase Authentication for the web app: the same Firebase project as the Android app, so one
 * account works in both. Public web config (safe to ship); NEXT_PUBLIC_FIREBASE_* override it.
 * Mirrors ewb-vendor-app/lib/auth-client.ts.
 */
const config: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyCqgwExXJC5mw0hGLv9EfIlQzVcz_nVqIA',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'ewb---generator.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'ewb---generator',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:396238368123:web:d69a230c32e41c0ffbe1de',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'ewb---generator.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '396238368123',
};

let client: AuthClient | null = null;
let firebaseAuth: Auth | null = null;

/** "Remember me": stay signed in on this browser (local), or only until the browser is closed (session). */
export async function setRememberMe(remember: boolean) {
  authClient();
  if (firebaseAuth) await setPersistence(firebaseAuth, remember ? browserLocalPersistence : browserSessionPersistence);
}

/** Signs in with a custom token from the server (passwordless e-mail code). */
export async function signInWithToken(token: string) {
  authClient();
  if (firebaseAuth) await signInWithCustomToken(firebaseAuth, token);
}

/**
 * Google One Tap on the public pages (src/components/GoogleOneTap.tsx): Google Identity Services
 * returns an ID token for the OAuth Web client, which Firebase accepts as a Google credential.
 * Same account as "Continue with Google". Kept on this browser (local persistence).
 */
export async function signInWithGoogleIdToken(idToken: string) {
  authClient();
  if (!firebaseAuth) return;
  await setPersistence(firebaseAuth, browserLocalPersistence);
  await signInWithCredential(firebaseAuth, GoogleAuthProvider.credential(idToken));
}

/** Created on first use in the browser (never during the static export). */
export function authClient(): AuthClient {
  if (client) return client;
  const app = getApps().length ? getApp() : initializeApp(config);
  let auth: Auth;
  try {
    // Both, so a "don't remember me" (session) sign-in is restored on reload too.
    // initializeAuth (unlike getAuth) adds no popup support by itself: without the resolver,
    // signInWithPopup (Google) fails with auth/argument-error.
    auth = initializeAuth(app, { persistence: [browserLocalPersistence, browserSessionPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  } catch (error) {
    const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null;
    if (code !== 'auth/already-initialized') throw error;
    auth = getAuth(app);
  }
  firebaseAuth = auth;
  client = {
    onChange(listener) {
      return onAuthStateChanged(auth, (user) => {
        listener(user ? toAuthUser(user, (forceRefresh) => getIdToken(user, forceRefresh)) : null);
      });
    },
    async signInWithGoogle() {
      try {
        // select_account: Google always shows the account chooser (every signed-in Google account),
        // instead of silently reusing the last one.
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithPopup(auth, provider);
        return true;
      } catch (error) {
        const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null;
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return false;
        throw error;
      }
    },
    async signInWithEmail(email, password) {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (!result.user.emailVerified) {
        await signOut(auth);
        throw new PendingRegistrationError();
      }
    },
    async createVerifiedAccount(email, password, grant) {
      await completeRegistration({
        create: async () => {
          const { user } = await createUserWithEmailAndPassword(auth, email, password);
          return { getIdToken: () => getIdToken(user) };
        },
        signIn: async () => {
          const { user } = await signInWithEmailAndPassword(auth, email, password);
          return { getIdToken: () => getIdToken(user) };
        },
        finalize: (idToken) => api.finalizeRegistration(grant, idToken),
        signOut: () => signOut(auth),
      });
    },
    async resetPassword(email) {
      await sendPasswordResetEmail(auth, email);
    },
    async signOut() {
      await signOut(auth);
    },
  };
  return client;
}
