import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Small shared pieces for the product pages (home, /eway-bill-generator, /bulk-eway-bill-generation,
 * /download). The wording here is the one place for the independence statement and the API login
 * explanation, so every page says them the same way.
 */

export type Where = 'both' | 'web' | 'android';

/** Where a feature works today. Keep in step with the apps (website repo src/app/app, Android app artifacts/ewb-vendor-app). */
export function WhereBadge({ where }: { where: Where }) {
  const label = where === 'both' ? 'Web + Android' : where === 'web' ? 'Web' : 'Android';
  const cls = where === 'both' ? 'bg-brand-50 text-brand-700 ring-brand-700/15' : 'bg-sand text-brand-800 ring-brand-800/15';
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${cls}`}>{label}</span>;
}

/** E-Way Easy is not a government site; NIC issues the bill through an authorised GSP. */
export function IndependenceNote({ className = '', dark = false }: { className?: string; dark?: boolean }) {
  return (
    <p className={`text-sm leading-6 ${dark ? 'text-brand-100/85' : 'text-ink-soft'} ${className}`}>
      <strong className={dark ? 'text-white' : 'text-ink'}>Independent software, not a government website.</strong>{' '}
      E-way bills are generated on the official NIC e-way bill system, through an authorised GST Suvidha Provider (GSP),
      using your own e-way bill API login. The government portal is ewaybillgst.gov.in.
    </p>
  );
}

const API_STEPS: ReactNode[] = [
  <>Log in to <span className="whitespace-nowrap">ewaybillgst.gov.in</span> with your normal e-way bill login and open <strong>Registration → For GSP</strong>.</>,
  <>Verify with the OTP sent to your registered mobile, then choose the GSP <strong>Chartered Information Systems Private Limited</strong>.</>,
  <>Create the API username: the portal shows a grey part, you add any 3 letters or digits (for example <code className="rounded bg-brand-50 px-1 font-semibold text-brand-800">ABC@2020_API_XYZ</code>). Set a password of up to 15 letters and digits.</>,
  <>Enter that username and password once in E-Way Easy. It is checked with the portal straight away and shows <strong>Verified</strong>.</>,
];

/** The one-time e-way bill API login, per GSTIN. Separate from the normal portal login. */
export function ApiLoginSetup({ className = '', headingLevel = 'h3' }: { className?: string; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <div className={`rounded-3xl border border-brand-900/10 bg-white p-6 shadow-card md:p-7 ${className}`}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">Before your first bill · once per GSTIN</p>
      <H className="mt-2 font-display text-xl font-bold text-ink">Set up your e-way bill API login</H>
      <p className="mt-2 text-[15px] leading-7 text-ink-soft">
        Software can only file e-way bills with an <strong className="text-ink">API username and password</strong> that you create on
        the e-way bill portal. It is separate from your normal portal login, and you do it once for each GSTIN.
      </p>
      <ol className="mt-5 space-y-3">
        {API_STEPS.map((s, i) => (
          <li key={i} className="flex gap-3 text-sm leading-6 text-ink-soft">
            <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm text-ink-soft">
        The app walks you through each portal screen.{' '}
        <Link href="/eway-bill-api-setup" className="font-semibold text-brand-700 underline underline-offset-2">Read the API login guide</Link>
      </p>
    </div>
  );
}

/** Visible FAQ list. Pages decide separately whether FAQPage markup is appropriate. */
export function FaqList({ items, className = '' }: { items: { q: string; a: ReactNode }[]; className?: string }) {
  return (
    <div className={`divide-y divide-brand-900/10 rounded-2xl border border-brand-900/10 bg-white ${className}`}>
      {items.map((f) => (
        <details key={f.q} className="group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <h3 className="text-base font-semibold">{f.q}</h3>
            <span aria-hidden className="text-xl leading-none text-brand-600 transition group-open:rotate-45">+</span>
          </summary>
          <div className="mt-3 leading-7 text-ink-soft">{f.a}</div>
        </details>
      ))}
    </div>
  );
}

/** A tick list used on the product pages. */
export function Ticks({ items, dark = false, className = '' }: { items: ReactNode[]; dark?: boolean; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map((t, i) => (
        <li key={i} className={`flex gap-2.5 ${dark ? 'text-brand-50' : 'text-ink'}`}>
          <svg viewBox="0 0 20 20" className={`mt-1 h-4 w-4 shrink-0 ${dark ? 'text-sand' : 'text-brand-600'}`} aria-hidden><path fill="currentColor" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" /></svg>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
