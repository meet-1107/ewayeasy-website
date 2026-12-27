import Link from 'next/link';
import type { ReactNode } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductShot from '@/components/ProductShot';
import { ApiLoginSetup, IndependenceNote, Ticks, WhereBadge, type Where } from '@/components/ProductBits';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { EWB_PLAN, FROM_PRICE, OFFER_TEXT, PROOF } from '@/lib/offer';
import { faqLd, pageMeta } from '@/lib/seo';

// Redesign of 12 Dec 2026: real Android screens (business details blurred) instead of drawn phone mock-ups and
// the promotional poster; features limited to what the Android app has (artifacts/ewb-vendor-app, v1.3.35).
// Before: "E-Way Bill App for Android: Download E-Way Easy", then "Download E-Way Easy: E-Way Bill App for Android" (to 15 Dec 2026).
// Searches include "e way bill app", "eway bill mobile app" and "eway bill app download for pc", so the title names both.
export const metadata = pageMeta({
  title: 'E-Way Bill App Download for Android & PC | E-Way Easy',
  description:
    'Download the E-Way Easy e-way bill app for Android, or use it on a PC or laptop in the browser: GST invoices, e-way bills singly or in bulk. Free for 1 month.',
  path: '/download',
  image: '/images/product/android-dashboard-460.webp',
});

const FEATURES: { title: string; text: string; where: Where }[] = [
  { title: 'Create the GST sales invoice', text: 'Enter the buyer GSTIN and the name, address, state and PIN fill in. Products bring their HSN code.', where: 'both' },
  { title: 'Generate the e-way bill', text: 'Three steps: invoice, review the e-way bill, generate. Distance is filled from the PIN codes.', where: 'both' },
  { title: 'Bulk e-way bills', text: 'Tick saved invoices and their e-way bills are generated one after the other.', where: 'both' },
  { title: 'Update Part B, extend, cancel', text: 'Change the vehicle on the road, extend near expiry, or cancel within 24 hours.', where: 'both' },
  { title: 'Consolidated e-way bill', text: 'Combine the e-way bills travelling in one vehicle.', where: 'both' },
  { title: 'Share the PDF on WhatsApp', text: 'Send the invoice or e-way bill to the driver or buyer straight from the phone.', where: 'both' },
  { title: 'Buyers, products and reports', text: 'Saved buyers and products, party ledgers, and sales, purchase, cash and bank reports.', where: 'both' },
  { title: 'E-invoice (IRN)', text: 'The IRN and signed QR for B2B invoices, with the e-way bill in the same step.', where: 'android' },
  { title: 'Product catalogue', text: 'Send your products as a catalogue PDF with your logo, or as a link.', where: 'android' },
  { title: 'Customer orders', text: 'Customers order from your link, and you turn the order into an invoice.', where: 'android' },
  { title: 'Stock', text: 'Stock moves with your sales and purchases, with an alert when a product runs low.', where: 'android' },
];

const STEPS: { title: string; text: string }[] = [
  { title: 'Install and set up once', text: 'Install E-Way Easy from Google Play, sign in with Google or e-mail, add your GSTIN and connect your e-way bill API login with the in-app guide.' },
  { title: 'Create the invoice', text: 'Tap Create invoice, enter the buyer GSTIN and add products. Saved buyers and products are picked from a list.' },
  { title: 'Review the e-way bill', text: 'Check the details taken from the invoice and the distance from the PIN codes; add the vehicle for Part B.' },
  { title: 'Generate and share', text: 'Tap Generate. The e-way bill number comes back from the official NIC system; share the PDF on WhatsApp or print it.' },
];

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const NEEDS: { title: string; text: string; icon: ReactNode }[] = [
  { title: 'An Android phone', text: 'On a computer, sign in to the same account at ewayeasy.in.', icon: <g {...S}><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></g> },
  { title: 'Your business GSTIN', text: 'Seller details are saved once and used on every invoice.', icon: <g {...S}><path d="M4 21V8l8-5 8 5v13" /><path d="M9 21v-6h6v6" /></g> },
  { title: 'The e-way bill API login', text: 'Created once per GSTIN on the portal; separate from your normal login.', icon: <g {...S}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></g> },
  { title: 'Nothing to pay to start', text: `The first month is free. Then plans from ${FROM_PRICE} a month, bought in the app.`, icon: <g {...S}><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18M16 14.5h2" /></g> },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is E-Way Easy a government app?',
    a: 'No. E-Way Easy is independent software and is not affiliated with the Government of India, GSTN or NIC. E-way bills are generated on the official NIC e-way bill system through an authorised GST Suvidha Provider (GSP), and the official portal stays available to you at all times.',
  },
  {
    q: 'Is there an e-way bill app for PC or laptop?',
    a: 'Yes. On a PC or laptop, open ewayeasy.in in any browser and sign in: the web app needs no download. It uses the same account and data as the Android app. E-invoices, the catalogue, customer orders and stock are only in the Android app.',
  },
  {
    q: 'Can I generate bulk e-way bills in the Android app?',
    a: 'Yes. Tick your saved invoices and the app generates their e-way bills one after the other, each checked like a single bill and counted in your plan only when it is generated. There is no Excel or JSON upload.',
  },
  {
    q: 'Is it the same account as the web app?',
    a: 'Yes. Sign in with the same Google account or e-mail and you see the same businesses, invoices, buyers, products and e-way bills on the phone and at ewayeasy.in. A plan bought in the app works on the web too.',
  },
  {
    q: 'Do I need my e-way bill portal login?',
    a: 'You need the e-way bill API login, a separate username and password created once per GSTIN on the portal under Registration → For GSP. You enter it once in the app, with guided steps; it is stored encrypted and used only for the bills you ask for. Never share your portal password or OTP over phone, WhatsApp or e-mail.',
  },
  {
    q: 'How much does it cost?',
    a: `The first month is free, with ${OFFER_TEXT.trialHas}. Then plans start at ${FROM_PRICE} a month with unlimited GST invoices, and plans with e-way bills start at ${EWB_PLAN.price} a month. You buy the plan in the Android app through Google Play, and it works on the web too.`,
  },
  {
    q: 'Is E-Way Easy available on iPhone?',
    a: 'There is no iPhone app at this time. On an iPhone, iPad or any computer, sign in to the web app at ewayeasy.in in the browser.',
  },
];

export default function DownloadPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />

      {/* Hero */}
      <header className="relative overflow-hidden bg-brand-700 text-white">
        <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-70" />
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/40 blur-3xl" />
        <div className="container relative grid items-center gap-10 pb-14 pt-8 md:pt-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Breadcrumbs crumbs={[{ name: 'Download', href: '/download' }]} light />
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-sand">Android app · same account as the web</p>
            <h1 className="mt-3 font-display text-[2.1rem] font-extrabold leading-[1.1] tracking-tight md:text-5xl">
              E-Way Bill App for Android and PC: Download E-Way Easy
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-brand-50/90">
              Create the sales invoice, review the e-way bill and generate it on your phone. Generate many bills at once, and update the vehicle from the road.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <div className="rounded-2xl bg-white p-2.5"><PlayBadge placement="download-hero" /></div>
              <SignupButton placement="download_hero_web" label="Or start on the web" className="btn-ghost-dark px-5 py-3" />
            </div>
            <Ticks
              dark
              className="mt-7 text-sm"
              items={[`${PROOF.installs} installs · rated ${PROOF.rating}★ on Google Play`, `${OFFER_TEXT.trial}, then plans from ${FROM_PRICE} a month`, 'Bulk generation, e-invoices and stock']}
            />
          </div>
          <div className="mx-auto grid w-full max-w-[460px] grid-cols-2 items-start gap-4 sm:gap-6">
            <ProductShot name="android-dashboard" priority dark caption={false} sizes="(min-width: 640px) 220px, 44vw" alt="E-Way Easy Android app home screen: total sales for the year with the Create invoice button, invoice and e-way bill counts (business name blurred)" />
            <ProductShot name="android-invoice" dark caption={false} className="mt-12" sizes="(min-width: 640px) 220px, 44vw" alt="New invoice screen in the E-Way Easy Android app: steps Invoice, Review EWB and Generated, with the buyer GSTIN field that fills name, address, state and PIN (seller details blurred)" />
            <p className="col-span-2 text-center text-xs text-brand-100/75">Real Android app screens · business details blurred</p>
          </div>
        </div>
      </header>

      <section className="border-b border-brand-900/10 bg-sand/70">
        <div className="container py-5"><IndependenceNote /></div>
      </section>

      {/* What the app does */}
      <section className="section" aria-labelledby="features-h">
        <div className="container">
          <p className="eyebrow">In the Android app</p>
          <h2 id="features-h" className="h2 mt-2 max-w-3xl">What you can do on your phone</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-[1.25rem] border border-brand-900/10 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-ink">{f.title}</h3>
                  <WhereBadge where={f.where} />
                </div>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{f.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            New in the Android app: <Link href="/einvoice-generation" className="font-semibold text-brand-700 underline">e-invoice (IRN)</Link>, with the e-way bill in the same step.
            Not included: multi-user team logins. Features can differ between app versions; update the app from Google Play.
          </p>
        </div>
      </section>

      {/* First bill */}
      <section className="section bg-white" aria-labelledby="first-bill">
        <div className="container grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">Walkthrough</p>
            <h2 id="first-bill" className="h2 mt-2">Your first e-way bill in 4 steps</h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-3xl border border-brand-900/10 bg-cream p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-display text-sm font-bold text-white" aria-hidden>{i + 1}</span>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-ink-soft">
              Not sure an e-way bill is needed? Try the{' '}
              <Link href="/tools/eway-bill-eligibility-checker" className="font-medium text-brand-700 underline underline-offset-2">eligibility checker</Link>{' '}
              or read <Link href="/eway-bill-generation" className="font-medium text-brand-700 underline underline-offset-2">how to generate an e-way bill</Link>.
            </p>
          </div>
          <ApiLoginSetup />
        </div>
      </section>

      {/* Web + Android */}
      <section className="section" aria-labelledby="web-h">
        <div className="container grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="eyebrow">Web + Android</p>
            <h2 id="web-h" className="h2 mt-2">Same account at your desk</h2>
            <p className="mt-4 text-ink-soft">
              Sign in at ewayeasy.in on any computer with the same Google account or e-mail. Invoices, buyers, products and e-way
              bills are the same in both, so you can make invoices on a big screen and handle the vehicle on the phone.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <SignupButton placement="download_web" label="Start on the web" className="btn-green px-5 py-3" />
              <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="download_web" className="btn-ghost px-5 py-3">Bulk generation</TrackedLink>
            </div>
          </div>
          <ProductShot name="invoices" sizes="(min-width: 1024px) 600px, 100vw" alt="My Invoices list in the E-Way Easy web app with invoice numbers, buyers, amounts and e-way bill status (sample data)" />
        </div>
      </section>

      {/* What you need */}
      <section className="section bg-white" aria-labelledby="needs">
        <div className="container">
          <p className="eyebrow">Before you start</p>
          <h2 id="needs" className="h2 mt-2">What you need</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {NEEDS.map((n) => (
              <li key={n.title} className="rounded-3xl border border-brand-900/10 bg-cream p-5">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-700" aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-6 w-6">{n.icon}</svg>
                </span>
                <h3 className="mt-4 font-display font-semibold text-ink">{n.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{n.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq">
        <div className="container max-w-3xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq" className="h2 mt-2">Questions before you download</h2>
          <div className="mt-8 divide-y divide-brand-900/10 rounded-3xl border border-brand-900/10 bg-white">
            {FAQ.map((f, i) => (
              <details key={f.q} className="group p-5 md:p-6" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-45" aria-hidden>
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  </span>
                </summary>
                <p className="mt-3 leading-7 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container pb-16" aria-labelledby="bottom-cta">
        <div className="relative overflow-hidden rounded-4xl bg-brand-700 p-8 text-center text-white shadow-lift md:p-12">
          <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-50" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">Ready?</p>
            <h2 id="bottom-cta" className="mx-auto mt-2 max-w-xl font-display text-2xl font-bold md:text-4xl">Invoice bana. E-Way Easy se bhejo.</h2>
            <p className="mx-auto mt-3 max-w-lg text-brand-50/90">Get E-Way Easy for Android and set up your business, buyers and products in one sitting.</p>
            <div className="mt-8 inline-block rounded-2xl bg-white p-3 text-ink"><PlayBadge placement="download-bottom" /></div>
          </div>
        </div>
      </section>

      <section className="container pb-20"><LinkHub current="/download" /></section>
    </>
  );
}
