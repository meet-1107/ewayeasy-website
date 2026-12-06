'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '../store';
import { Icon } from '../ui';

const HIDE_ON = ['/app/setup', '/app/api-login'];

/**
 * After sign-in: "1 Business ✓ · 2 GSTIN · 3 API login" until e-way bills are ready, on every
 * /app page. A business without GSTIN can hide it (invoices work without GST); the API-login step
 * can only be hidden for this browser session, since e-way bills don't work without it.
 */
export default function OnboardingBanner() {
  const store = useStore();
  const pathname = usePathname();
  const [hidden, setHidden] = useState(() => {
    try { return sessionStorage.getItem('ew_onboarding_hidden') === '1'; } catch { return false; }
  });
  const business = store.business;
  if (!business || hidden || HIDE_ON.includes(pathname) || store.credentials === null) return null;
  if (store.config?.ewbCredentialsRequired === false && business.gstin) return null;

  const gstins = new Set([business.gstin, ...(business.gstRegistrations ?? []).map((item) => item.gstin)].filter(Boolean).map((item) => item.toUpperCase()));
  const hasGstin = gstins.size > 0;
  const active = (store.activeGstin || business.gstin || '').toUpperCase();
  const credential = store.credentials.find((item) => item.gstin.toUpperCase() === active);
  const loginOk = Boolean(credential && credential.status !== 'refused');
  if (hasGstin && loginOk) return null;

  const hide = () => {
    try { sessionStorage.setItem('ew_onboarding_hidden', '1'); } catch { /* ignore */ }
    setHidden(true);
  };
  const steps = [
    { label: 'Business details', done: true },
    { label: 'GSTIN', done: hasGstin },
    { label: 'E-way bill API login', done: hasGstin && loginOk },
  ];
  const next = !hasGstin
    ? { title: 'Add your GSTIN to start e-way bills', text: 'Enter your GSTIN once: name, address and state fill in from the GST network. Not GST registered? You can keep making invoices.', href: '/app/setup?addGstin=1', cta: 'Add GSTIN' }
    : credential?.status === 'refused'
      ? { title: 'The portal refused your API login', text: `Fix the API username or password for ${active} to generate e-way bills. The guide shows each step.`, href: `/app/api-login?gstin=${active}`, cta: 'Fix API login' }
      : { title: 'Last step: connect your e-way bill API login', text: `Create the API username & password on the e-way bill portal for ${active} and save it here. Our step-by-step guide takes 2 minutes.${store.wallet?.welcomeCredits ? ` You get ${store.wallet.welcomeCredits} free credits once the portal accepts it.` : ''}`, href: `/app/api-login?first=1&gstin=${active}`, cta: 'Set up API login' };

  return (
    <section className="mb-4 rounded-2xl border border-ew-gold/50 bg-[#FFF8E6] p-4 shadow-sm sm:p-5" aria-label="Finish setup">
      <div className="flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <ol className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
            {steps.map((step, index) => (
              <li key={step.label} className={`flex items-center gap-1.5 ${step.done ? 'text-ew-primary' : 'text-ink-soft'}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${step.done ? 'bg-ew-primary text-white' : 'border border-ink-faint bg-white'}`}>
                  {step.done ? <Icon name="check" className="h-3 w-3" /> : index + 1}
                </span>
                {step.label}
                {index < steps.length - 1 ? <span className="ml-1.5 text-ink-faint">›</span> : null}
              </li>
            ))}
          </ol>
          <h2 className="text-base font-bold text-ink">{next.title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{next.text}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={next.href} className="inline-flex items-center gap-2 rounded-xl bg-ew-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-ew-secondary">
            {next.cta}<Icon name="arrowRight" className="h-4 w-4" />
          </Link>
          <button onClick={hide} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft hover:bg-white" aria-label="Hide for now">Later</button>
        </div>
      </div>
    </section>
  );
}
