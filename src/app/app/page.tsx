'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** /app opens the dashboard (firebase.json also redirects /app → /app/dashboard). */
export default function AppIndex() {
  const router = useRouter();
  useEffect(() => router.replace('/app/dashboard'), [router]);
  return null;
}
