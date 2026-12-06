'use client';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** The web app and its sign-in pages have their own layout: the website header, footer and download bar step aside. */
export function isAppRoute(pathname: string) {
  return pathname === '/app' || pathname.startsWith('/app/') || pathname === '/login' || pathname === '/register' || pathname === '/forgot-password';
}

export default function HideOnAppRoutes({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isAppRoute(pathname) ? null : <>{children}</>;
}
