import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoMark } from '@/components/Logo';
import IndiaMap from '../components/IndiaMap';
import { Icon, type IconName } from '../ui';

const FEATURES: { icon: IconName; title: string }[] = [
  { icon: 'zap', title: 'Create e-way bill in about a minute' },
  { icon: 'file', title: 'GST sales invoice' },
  { icon: 'cloud', title: 'Sync across mobile & web' },
  { icon: 'shield', title: 'Secure login' },
];

/** Split screen for /login, /register and /forgot-password: the product on the left, the form card on the right. */
export default function PublicAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-ew-bg">
      {/* Logistics photo (from the website's own images), faded into the background. */}
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] lg:block" aria-hidden>
        <div className="absolute inset-0 bg-[url('/images/people/truck-loading.jpg')] bg-cover bg-center opacity-[.18]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ew-bg/40 via-ew-bg/70 to-ew-bg" />
      </div>
      <div className="pointer-events-none absolute -bottom-72 -left-40 hidden h-[420px] w-[820px] lg:block rotate-[-8deg] rounded-[50%] bg-ew-primary/95" aria-hidden />
      <div className="pointer-events-none absolute -bottom-[17rem] -left-40 hidden h-[420px] w-[820px] lg:block rotate-[-8deg] rounded-[50%] border-t-[10px] border-ew-gold/90" aria-hidden />

      <div className="relative mx-auto grid min-h-[100dvh] max-w-[1320px] gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10 lg:py-10">
        <section className="order-2 lg:order-1">
          <Link href="/" className="inline-flex items-center gap-3" aria-label="EwayEasy home">
            <LogoMark className="h-12 w-12" />
            <span>
              <span className="block text-2xl font-extrabold tracking-tight text-ew-primary">Eway<span className="text-ew-gold">Easy</span></span>
              <span className="block text-sm text-ink-soft">GST invoice &amp; e-way bill app</span>
            </span>
          </Link>
          <h1 className="mt-6 text-3xl font-extrabold leading-[1.12] tracking-tight text-ew-primary sm:text-4xl xl:text-[2.75rem]">
            Generate E-Way Bill &amp; Sales Invoice in <span className="text-ew-gold">One Click</span>
          </h1>
          <p className="mt-3 text-lg text-ink-soft">Fast • Accurate • Compliant</p>
          <div className="mt-6 grid gap-6 xl:grid-cols-[230px_1fr] xl:items-center">
            <ul className="grid gap-4">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ew-mint-strong text-ew-primary"><Icon name={feature.icon} className="h-5 w-5" /></span>
                  <span className="text-[15px] font-medium leading-snug text-ink">{feature.title}</span>
                </li>
              ))}
            </ul>
            <div className="hidden sm:block"><IndiaMap /></div>
          </div>
        </section>
        <section className="order-1 w-full lg:order-2">
          <div className="mx-auto w-full max-w-[480px] rounded-[14px] border border-ew-line bg-white p-5 shadow-[0_20px_50px_-24px_rgba(7,83,63,.35)] sm:p-8">
            {children}
          </div>
          <p className="mt-4 text-center text-sm text-ink-soft"><Link href="/" className="font-semibold text-ew-secondary hover:underline">← Back to the website</Link></p>
        </section>
      </div>
    </div>
  );
}
