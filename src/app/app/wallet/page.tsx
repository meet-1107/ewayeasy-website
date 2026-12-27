'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Spinner } from '@/webapp/ui';

/** The wallet became the subscription plan (Dec 2026): old links and notifications open the plan page. */
export default function WalletPage() {
  const router = useRouter();
  useEffect(() => router.replace('/app/plan'), [router]);
  return <div className="flex items-center justify-center gap-3 py-16 text-ink-soft"><Spinner />Opening your plan…</div>;
}
