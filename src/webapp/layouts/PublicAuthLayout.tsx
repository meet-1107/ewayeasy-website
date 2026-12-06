import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoMark } from '@/components/Logo';
import { Icon, type IconName } from '../ui';

const FEATURES: { icon: IconName; title: string }[] = [
  { icon: 'zap', title: 'Create e-way bill in about a minute' },
  { icon: 'file', title: 'GST sales invoice' },
  { icon: 'cloud', title: 'Sync across mobile & web' },
  { icon: 'shield', title: 'Secure login' },
];

/** A laptop showing the app's dashboard layout, drawn in HTML/CSS (illustration only: no figures). */
function LaptopVisual() {
  const bar = 'rounded-full bg-[#DDE7E2]';
  return (
    <div className="relative mx-auto w-full max-w-[520px]" aria-hidden>
      <div className="rounded-t-2xl border-[10px] border-b-0 border-[#1E2A26] bg-[#1E2A26] shadow-2xl">
        <div className="flex aspect-[16/10] overflow-hidden rounded-t-md bg-ew-bg">
          <div className="flex w-[22%] flex-col gap-1.5 bg-ew-primary p-2">
            <div className="mb-1 flex items-center gap-1"><LogoMark className="h-4 w-4" /><span className="h-1.5 w-8 rounded-full bg-white/70" /></div>
            <span className="h-3 rounded bg-ew-gold" />
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="h-2 rounded bg-white/20" />)}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-2.5">
            <div className="flex items-center justify-between"><span className="text-[9px] font-bold text-ink">Dashboard</span><span className={`h-2 w-16 ${bar}`} /></div>
            <div className="grid grid-cols-4 gap-1.5">
              {['bg-ew-primary', 'bg-ew-gold', 'bg-ew-primary', 'bg-ew-gold'].map((c, i) => (
                <div key={i} className="flex items-center gap-1 rounded-md bg-white p-1.5 shadow-sm"><span className={`h-3.5 w-3.5 shrink-0 rounded-full ${c}`} /><span className="grid flex-1 gap-0.5"><span className={`h-1.5 ${bar}`} /><span className={`h-1 w-2/3 ${bar}`} /></span></div>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-md bg-gradient-to-r from-ew-primary to-ew-secondary p-2">
              <Icon name="zap" className="h-3 w-3 text-ew-gold" />
              <span className="text-[8px] font-bold text-white">Generate E-Way Bill</span>
              <span className="ml-auto h-3 w-12 rounded bg-ew-gold" />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-1.5">
              <div className="rounded-md bg-white p-1.5 shadow-sm">
                <span className="text-[7px] font-bold text-ink">Recent Activity</span>
                {[0, 1, 2].map((i) => <div key={i} className="mt-1 flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-ew-secondary" /><span className={`h-1.5 flex-1 ${bar}`} /></div>)}
              </div>
              <div className="rounded-md bg-white p-1.5 shadow-sm">
                <span className="text-[7px] font-bold text-ink">Quick Actions</span>
                <div className="mt-1 grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-5 rounded border border-ew-line bg-ew-bg" />)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative mx-[-6%] h-3 rounded-b-xl bg-gradient-to-b from-[#C9D1CE] to-[#9AA6A1]"><span className="absolute left-1/2 top-0 h-1.5 w-20 -translate-x-1/2 rounded-b-md bg-[#87938E]" /></div>
    </div>
  );
}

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
          <Link href="/" className="inline-flex items-center gap-3" aria-label="E-Way Easy home">
            <LogoMark className="h-12 w-12" />
            <span>
              <span className="block text-2xl font-extrabold tracking-tight text-ew-primary">E-Way <span className="text-ew-gold">Easy</span></span>
              <span className="block text-sm text-ink-soft">GST invoice &amp; e-way bill app</span>
            </span>
          </Link>
          <h1 className="mt-6 text-3xl font-extrabold leading-[1.12] tracking-tight text-ew-primary sm:text-4xl xl:text-[2.75rem]">
            Generate E-Way Bill &amp; Sales Invoice in <span className="text-ew-gold">One Click</span>
          </h1>
          <p className="mt-3 text-lg text-ink-soft">Fast • Accurate • Compliant</p>
          <div className="mt-6 grid gap-6 xl:grid-cols-[240px_1fr] xl:items-center">
            <ul className="grid gap-4">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ew-mint-strong text-ew-primary"><Icon name={feature.icon} className="h-5 w-5" /></span>
                  <span className="text-[15px] font-medium leading-snug text-ink">{feature.title}</span>
                </li>
              ))}
            </ul>
            <div className="hidden pb-10 sm:block"><LaptopVisual /></div>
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
