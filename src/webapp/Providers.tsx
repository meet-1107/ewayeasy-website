'use client';
import { Suspense, type ReactNode } from 'react';
import { AuthProvider } from './auth';
import { StoreProvider } from './store';
import { DialogProvider } from './components/Dialog';

/** Sign-in pages: auth only. */
export function AuthProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Suspense fallback={null}>{children}</Suspense>
    </AuthProvider>
  );
}

/** Signed-in app pages: auth and the synced workspace store. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <StoreProvider>
        <DialogProvider>
          <Suspense fallback={null}>{children}</Suspense>
        </DialogProvider>
      </StoreProvider>
    </AuthProvider>
  );
}
