import Link from 'next/link';
import BlogCard from '@/components/BlogCard';
import JsonLd from '@/components/JsonLd';
import PlayBadge from '@/components/PlayBadge';
import ProductShot from '@/components/ProductShot';
import { ApiLoginSetup, FaqList, IndependenceNote, Ticks, WhereBadge, type Where } from '@/components/ProductBits';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { getAllPosts, toSummary } from '@/lib/content';
import { EINVOICE_PLAN, EWB_PLAN, FROM_PRICE, OFFER_TEXT, PROOF_STATS } from '@/lib/offer';
import { PLANS, TRIAL, planRupees } from '@/lib/plans';
import { pageMeta, softwareAppLd, websiteLd } from '@/lib/seo';
import { INDUSTRY_NAV } from '@/lib/site';

// Redesign of 12 Dec 2026 (docs/seo/2026-12-redesign.md). Before: "E-Way Bill & GST Invoice Generator
// Software Online | E-Way Easy" (positioning of 6 Dec 2026, docs/seo/2026-12-positioning-and-signin.md).
export const metadata = pageMeta({
  title: 'E-Way Bill Generator Software Online | Web + Android App',
  description:
    `Generate GST e-way bills from invoices in 3 steps, one at a time or in bulk, on web or Android. Free for 1 month, then plans from ${FROM_PRICE} a month.`,
  path: '/',
  image: '/images/product/dashboard-1600.webp',
});

const STEPS = [
  {
    title: 'Create the invoice',
    text: 'Make the GST sales invoice in E-Way Easy, or pick one you saved. Saved parties and products fill in the GSTIN, address, HSN and tax.',
  },
  {
    title: 'Review the e-way bill',
    text: 'Part A comes from the invoice. The road distance is filled from the PIN codes, and you add the vehicle or transporter for Part B.',
  },
  {
    title: 'Generate it on the official system',
    text: 'E-Way Easy sends the request with your own API login, through an authorised GSP, to the NIC e-way bill system, which issues the e-way bill number.',
  },
  {
    title: 'Download, share and manage',
    text: 'Print or save the PDF and share it on WhatsApp. Later, update Part B, extend validity or cancel, from the web or your phone.',
  },
];

const FEATURES: { title: string; text: string; where: Where; href?: string }[] = [
  { title: 'E-way bill from an invoice', text: 'Generate from the saved invoice: check Part A, add the vehicle, submit. No retyping into the portal.', where: 'both', href: '/eway-bill-generator' },
  { title: 'Bulk e-way bills', text: 'Tick saved invoices and their e-way bills are generated one after the other, each checked like a single bill.', where: 'both', href: '/bulk-eway-bill-generation' },
  { title: 'GST sales invoice', text: 'Tax invoice, bill of supply or delivery challan, with CGST/SGST or IGST worked out as you type.', where: 'both', href: '/invoice-generator' },
  { title: 'Update Part B, extend, cancel', text: 'Change the vehicle, extend validity near expiry, or cancel within 24 hours of generation.', where: 'both', href: '/eway-bill-management-app' },
  { title: 'Consolidated e-way bill', text: 'Combine e-way bills travelling in one vehicle into one consolidated e-way bill.', where: 'both', href: '/consolidated-eway-bill' },
  { title: 'Distance from PIN codes', text: 'Road distance is filled from the dispatch and delivery PIN codes; you can still edit it.', where: 'both', href: '/tools/distance-calculator' },
  { title: 'Buyer details from the GSTIN', text: 'Type the buyer’s GSTIN and their registered name, address and state fill in.', where: 'both', href: '/tools/gstin-validator' },
  { title: 'Saved parties and products', text: 'Save buyers and products with HSN and GST rate once, then pick them on every invoice.', where: 'both' },
  { title: 'E-invoice (IRN)', text: 'The IRN and signed QR for B2B invoices, with the e-way bill in the same step if the goods move.', where: 'android', href: '/einvoice-generation' },
  { title: 'PDF, print and WhatsApp share', text: 'Print or save the invoice and e-way bill as PDF and share the details on WhatsApp.', where: 'both' },
  { title: 'Ledger and reports', text: 'Party ledgers with a PDF statement, and sales, purchase, cash and bank reports.', where: 'both' },
  { title: 'Product catalogue and orders', text: 'Share your catalogue as a PDF or a link, take customer orders and turn an order into an invoice.', where: 'android' },
  { title: 'Stock', text: 'Stock goes down with sales and up with purchases, with an alert when a product runs low.', where: 'android' },
];

const WHY = [
  { title: 'No retyping', text: 'The e-way bill is made from the saved invoice, so GSTINs, HSN codes and values match the invoice.' },
  { title: 'No charge per bill', text: 'Your plan has a number of e-way bills a month. If the portal refuses one, it does not count.' },
  { title: 'Bulk without Excel or JSON', text: 'Pick saved invoices and generate their e-way bills in one go. Nothing to fill in a template or upload.' },
  { title: 'Desk and phone', text: 'Make invoices on the computer and update the vehicle from your phone. One account, the same data.' },
  { title: 'Unlimited GST invoices', text: 'In every paid plan, with unlimited customers, suppliers and products. What you saved stays, even without a plan.' },
  { title: 'Your own API login', text: 'Bills are filed under your GSTIN with the API login you create. E-Way Easy never asks for your normal portal password.' },
];

const AUDIENCES = [
  { title: 'Traders, wholesalers & distributors', text: 'Daily dispatches to many buyers: invoice and e-way bill in one flow.', href: '/solutions/wholesalers-distributors' },
  { title: 'Manufacturers', text: 'Factory dispatches, job work and stock transfers with the right document.', href: '/solutions/manufacturers' },
  { title: 'Transporters', text: 'Part B vehicle updates en route and extensions near expiry.', href: '/solutions/transporters' },
  { title: 'CAs & accountants', text: 'Set up the API login for clients and keep invoices and bills consistent.', href: '/solutions/accountants' },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is E-Way Easy?',
    a: 'E-Way Easy is e-way bill generator software for Indian businesses. You make GST sales invoices and generate e-way bills from them, one at a time or in bulk, in your browser at ewayeasy.in or in the Android app, with one account and the same data on both.',
  },
  {
    q: 'Is E-Way Easy the government e-way bill portal?',
    a: 'No. E-Way Easy is independent software. E-way bills are generated on the official NIC e-way bill system through an authorised GST Suvidha Provider (GSP), using your own e-way bill API login. The government portal is ewaybillgst.gov.in.',
  },
  {
    q: 'How much does it cost?',
    a: `The first month is free. After it, plans start at ${FROM_PRICE} a month with unlimited GST invoices. ${EWB_PLAN.name}, at ${EWB_PLAN.price} a month, adds ${EWB_PLAN.count} e-way bills a month, and ${EINVOICE_PLAN.name}, at ${EINVOICE_PLAN.price} a month, adds ${EINVOICE_PLAN.count} e-invoices, customer orders and stock. Paying for 6 months or a year costs less.`,
  },
  {
    q: 'What is the e-way bill API login and why do I need it?',
    a: 'It is a separate username and password that you create once per GSTIN on the e-way bill portal (Registration → For GSP), for filing through software. It is not your normal portal login. You enter it in E-Way Easy once and it is verified straight away. The app shows each portal step.',
  },
  {
    q: 'Can I generate e-way bills in bulk?',
    a: 'Yes, on the web and in the Android app. Tick your saved invoices and E-Way Easy generates their e-way bills one after the other, each checked like a single bill and counted in your plan only when it is generated. There is no Excel or JSON file to prepare or upload.',
  },
  {
    q: 'Can I use it on my computer and my phone?',
    a: 'Yes. Sign in on the website from any desktop or laptop browser, and in the Android app on your phone. Invoices, parties, products and e-way bills are the same on both.',
  },
  {
    q: 'Do I get anything free to start?',
    a: `Yes. Your first month is free, with ${OFFER_TEXT.trialHas}, and you do not enter any payment details. The GST tools, templates and online invoice generator on this website are free too, without signing up.`,
  },
  {
    q: 'Does E-Way Easy create e-invoices (IRN)?',
    a: `Yes, in the Android app. For B2B tax invoices, credit notes and debit notes, E-Way Easy generates the e-invoice (IRN) on the official e-invoice system, with the signed QR printed on the invoice and the e-way bill in the same step if you want it. The free month has ${TRIAL.limits.einvoice} e-invoices, and plans from ${EINVOICE_PLAN.price} a month include them. Multi-user team logins are not available.`,
  },
];

const GUIDES = [
  { title: 'How to generate an e-way bill', text: 'Portal steps, Part A and Part B', href: '/eway-bill-generation' },
  { title: 'Bulk e-way bill generation', text: 'Saved invoices or the Excel → JSON tool', href: '/bulk-eway-bill-generation' },
  { title: 'E-way bill rules', text: 'When it is needed, limits and exemptions', href: '/eway-bill-rules' },
  { title: 'Part A and Part B explained', text: 'Who fills each part, and when', href: '/blog/eway-bill-part-a-and-part-b-explained' },
  { title: 'Documents required', text: 'What to keep ready and what travels', href: '/documents-required-for-eway-bill' },
  { title: 'Error codes and fixes', text: 'Plain fixes for portal rejections', href: '/eway-bill-common-errors' },
];

const TOOLS = [
  { title: 'PIN to PIN distance & validity', href: '/tools/distance-calculator' },
  { title: 'Free GST invoice generator', href: '/invoice-generator' },
  { title: 'E-way bill eligibility checker', href: '/tools/eway-bill-eligibility-checker' },
  { title: 'GSTIN validator', href: '/tools/gstin-validator' },
];

export default function Home() {
  const posts = getAllPosts().slice(0, 3).map(toSummary);

  return (
    <>
      <JsonLd data={[websiteLd(), softwareAppLd()]} />

      {/* Hero: product first */}
      <section className="relative overflow-hidden bg-brand-700 text-white">
        <div aria-hidden className="absolute inset-0 bg-hero-grid" />
        <div aria-hidden className="absolute -right-40 -top-24 h-[28rem] w-[28rem] rounded-full bg-brand-500/40 blur-3xl" />
        <div className="container relative grid items-center gap-10 pb-16 pt-10 md:pb-20 md:pt-14 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
          <div>
            <h1 className="inline-flex rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sand ring-1 ring-white/20 sm:text-sm">
              Generate E-Way Bills &amp; GST Sales Invoices Online
            </h1>
            <p className="mt-5 font-display text-[2.35rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.35rem]">
              Generate E-Way Bills from Your Invoices
            </p>
            <p className="mt-5 max-w-xl text-lg leading-8 text-brand-50/90">
              Create the GST sales invoice, review the e-way bill and generate it on the official NIC system. One
              bill or many from saved invoices, on the web or the Android app.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <SignupButton placement="home_hero" event="hero_signup_click" label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
              <TrackedLink href="/download" event="app_download_click" placement="home_hero" className="btn-ghost-dark px-5 py-3.5 text-base">
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="currentColor" d="M17.6 9.5 19.4 6.4a.5.5 0 0 0-.9-.5l-1.8 3.1A11 11 0 0 0 12 8a11 11 0 0 0-4.7 1L5.5 5.9a.5.5 0 0 0-.9.5l1.8 3.1A10.4 10.4 0 0 0 1 18h22a10.4 10.4 0 0 0-5.4-8.5ZM7 15.3a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Zm10 0a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Z" /></svg>
                Download Android App
              </TrackedLink>
            </div>
            <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="home_hero" className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-sand underline-offset-4 hover:underline">
              Explore Bulk Generation <span aria-hidden>→</span>
            </TrackedLink>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-brand-50/85">
              {[OFFER_TEXT.trial, OFFER_TEXT.plansFrom, OFFER_TEXT.noCard, 'Web + Android'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><span aria-hidden className="text-sand">✓</span>{t}</li>
              ))}
            </ul>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-sand">
              <span className="sm:whitespace-nowrap">{PROOF_STATS.slice(0, 2).join(' · ')}</span>
              <span className="sm:whitespace-nowrap">{PROOF_STATS.slice(2).join(' · ')}</span>
            </p>
          </div>
          <ProductShot
            name="dashboard"
            priority
            dark
            sizes="(min-width: 1200px) 640px, (min-width: 1024px) 52vw, 100vw"
            alt="E-Way Easy web app dashboard: invoice and e-way bill totals, Generate E-Way Bill and Create Sales Invoice buttons, and the latest e-way bill with its number, validity and Part A details (sample data)"
          />
        </div>
      </section>

      {/* Independence */}
      <section className="border-b border-brand-900/10 bg-sand/70">
        <div className="container flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between">
          <IndependenceNote className="max-w-4xl" />
          <Link href="/eway-bill-api-setup" className="shrink-0 text-sm font-semibold text-brand-700 underline underline-offset-2">How filing works</Link>
        </div>
      </section>

      {/* Product overview */}
      <section className="section" aria-labelledby="overview-h">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Product overview</p>
            <h2 id="overview-h" className="h2 mt-3">Invoice, e-way bill and bulk generation in one place</h2>
            <p className="mt-4 text-ink-soft">
              The truck is waiting and the e-way bill still means retyping the invoice into the portal. E-Way Easy makes the e-way
              bill from the invoice you already saved.
            </p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {[
              { shot: 'invoice' as const, tag: 'GST sales invoice', title: 'Create the invoice', text: 'Pick the buyer and products; tax, totals and amount in words update in the live preview.', href: '/invoice-generator', cta: 'GST invoice generator', alt: 'Create Sales Invoice screen in the E-Way Easy web app with buyer, items and a live invoice preview (sample data)' },
              { shot: 'generate' as const, tag: 'E-way bill generator', title: 'Generate the e-way bill', text: 'Part A from the invoice, distance from PIN codes, vehicle for Part B. Then generate on the official system.', href: '/eway-bill-generator', cta: 'E-way bill generator', alt: 'Generate E-Way Bill screen in the E-Way Easy web app showing the transport details step with distance and vehicle number (sample data)' },
              { shot: 'bulk' as const, tag: 'Bulk generation', title: 'Many bills from saved invoices', text: 'Tick ready invoices and generate their e-way bills one after the other. No Excel, no JSON.', href: '/bulk-eway-bill-generation', cta: 'Bulk e-way bill generation', alt: 'Bulk E-Way Bill screen in the E-Way Easy web app with four ready invoices ticked and a Generate 4 e-way bills button (sample data)' },
            ].map((c) => (
              <article key={c.tag} className="flex flex-col rounded-[1.75rem] border border-brand-900/10 bg-white p-4 shadow-card">
                <ProductShot name={c.shot} alt={c.alt} caption={false} sizes="(min-width: 1024px) 380px, 100vw" />
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">{c.tag}</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-ink">{c.title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-7 text-ink-soft">{c.text}</p>
                  {c.shot === 'bulk' ? (
                    <TrackedLink href={c.href} event="bulk_cta_click" placement="home_overview" className="mt-4 text-sm font-semibold text-brand-700 hover:underline">{c.cta} →</TrackedLink>
                  ) : (
                    <Link href={c.href} className="mt-4 text-sm font-semibold text-brand-700 hover:underline">{c.cta} →</Link>
                  )}
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-ink-faint">Real E-Way Easy web app screens, shown with sample data.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="section scroll-mt-20 bg-white" aria-labelledby="how-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">How it works</p>
            <h2 id="how-h" className="h2 mt-3">From invoice to e-way bill in four steps</h2>
          </div>
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
            <ol className="grid gap-4 sm:grid-cols-2">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-3xl border border-brand-900/10 bg-cream p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-display text-sm font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ol>
            <ApiLoginSetup />
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <SignupButton placement="home_steps" label="Start Free Trial" className="btn-green px-6 py-3.5 text-base" />
            <Link href="/how-it-works" className="btn-ghost px-5 py-3.5">See every step</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" aria-labelledby="features-h">
        <div className="container">
          <p className="eyebrow">Features</p>
          <h2 id="features-h" className="h2 mt-2 max-w-3xl">Everything for e-way bills and GST invoices</h2>
          <p className="mt-3 max-w-3xl text-ink-soft">Each card says where it works today: in the web app at ewayeasy.in, in the Android app, or both.</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const body = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-ink">{f.title}</h3>
                    <WhereBadge where={f.where} />
                  </div>
                  <p className="mt-2 text-[15px] leading-7 text-ink-soft">{f.text}</p>
                </>
              );
              return (
                <li key={f.title}>
                  {f.href ? (
                    <Link href={f.href} className="block h-full rounded-[1.25rem] border border-brand-900/10 bg-white p-5 transition hover:border-brand-500 hover:shadow-card">{body}</Link>
                  ) : (
                    <div className="h-full rounded-[1.25rem] border border-brand-900/10 bg-white p-5">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-sm text-ink-soft">
            New: <Link href="/einvoice-generation" className="font-semibold text-brand-700 underline">e-invoice (IRN) with the e-way bill in one step</Link>, in the Android app.
            Not included: multi-user team logins. See the{' '}
            <Link href="/features" className="font-semibold text-brand-700 underline">full feature list</Link>.
          </p>
        </div>
      </section>

      {/* Web + Android continuity */}
      <section className="section bg-brand-700 text-white" aria-labelledby="sync-h">
        <div className="container grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">Web + Android</p>
            <h2 id="sync-h" className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">Start on the desk, finish on the road</h2>
            <p className="mt-4 max-w-xl text-brand-50/90">
              Make invoices on a big screen in the office and update the vehicle from your phone when the truck changes. One
              account: the same businesses, invoices, parties, products and e-way bills on both.
            </p>
            <Ticks
              dark
              className="mt-6"
              items={[
                'Web app: open ewayeasy.in in any browser and sign in. Nothing to install.',
                'Android app: the same account, plus e-invoices, catalogue, customer orders and stock.',
                'Bulk generation, Part B updates, extensions and cancellations on both.',
              ]}
            />
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <SignupButton placement="home_sync_web" label="Start on the web" className="btn-sand px-5 py-3" />
              <PlayBadge placement="home-sync" />
            </div>
          </div>
          <div className="grid grid-cols-[1fr_auto] items-end gap-4 sm:gap-6">
            <ProductShot name="invoices" dark caption={false} sizes="(min-width: 1024px) 520px, 70vw" alt="My Invoices list in the E-Way Easy web app with invoice numbers, buyers, amounts and e-way bill status (sample data)" />
            <ProductShot name="android-invoice" dark caption={false} className="w-[118px] sm:w-[170px]" sizes="170px" alt="New invoice screen in the E-Way Easy Android app (business details blurred)" />
            <p className="col-span-2 text-center text-xs text-brand-100/75">Real screens: web app with sample data; Android app with business details blurred.</p>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="section" aria-labelledby="why-h">
        <div className="container">
          <p className="eyebrow">Why businesses use it</p>
          <h2 id="why-h" className="h2 mt-2 max-w-3xl">Less typing, fewer rejections, one price a month</h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <li key={w.title} className="rounded-3xl border border-brand-900/10 bg-white p-6">
                <h3 className="font-display text-lg font-bold text-ink">{w.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-ink-soft">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Industries */}
      <section className="section bg-white" aria-labelledby="who-h">
        <div className="container">
          <p className="eyebrow">Industries</p>
          <h2 id="who-h" className="h2 mt-2">Built for businesses that move goods</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((a) => (
              <li key={a.title}>
                <Link href={a.href} className="group flex h-full flex-col rounded-[1.25rem] border border-brand-900/10 bg-cream p-5 transition hover:border-brand-500">
                  <h3 className="font-display text-base font-bold text-ink">{a.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">{a.text}</p>
                  <span className="mt-3 text-sm font-semibold text-brand-700">See how <span aria-hidden>→</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            {INDUSTRY_NAV.map((x) => (
              <Link key={x.href} href={x.href} className="rounded-full border border-brand-900/10 bg-white px-3.5 py-1.5 text-sm font-medium text-ink hover:border-brand-500 hover:text-brand-700">{x.label}</Link>
            ))}
            <Link href="/industries" className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-brand-700 underline">All industries</Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section bg-sand/60" aria-labelledby="pricing-h">
        <div className="container grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="pricing-h" className="h2 mt-2">{OFFER_TEXT.trial}, then plans from {FROM_PRICE} a month</h2>
            <Ticks
              className="mt-6"
              items={[
                <><strong>The free month has {OFFER_TEXT.trialHas}.</strong> {OFFER_TEXT.noCard}.</>,
                `${OFFER_TEXT.invoices}.`,
                `${OFFER_TEXT.ewbFrom}. No charge per bill, and a bill the portal refuses does not count.`,
                OFFER_TEXT.buy,
              ]}
            />
            <Link href="/pricing" className="btn-ghost mt-7">Full pricing</Link>
          </div>
          <div className="rounded-4xl bg-white p-6 shadow-card md:p-8">
            <ul className="divide-y divide-brand-900/10">
              {PLANS.map((plan) => (
                <li key={plan.id} className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0">
                  <span>
                    <span className="block font-display text-lg font-bold text-ink">{plan.name}</span>
                    <span className="block text-sm text-ink-soft">
                      {plan.limits.ewb ? `${plan.limits.ewb} e-way bills${plan.limits.einvoice ? ` + ${plan.limits.einvoice} e-invoices` : ''} a month` : 'GST invoices and catalogue'}
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-display text-2xl font-extrabold text-brand-700">{planRupees(plan.prices.month)}<span className="text-sm font-semibold text-ink-soft"> / month</span></span>
                </li>
              ))}
            </ul>
            <SignupButton placement="home_pricing" label="Start Free Trial" className="btn-green mt-6 px-6 py-3.5 text-base" />
          </div>
        </div>
      </section>

      {/* Guides */}
      <section className="section bg-white" aria-labelledby="learn-h">
        <div className="container grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow">Guides</p>
            <h2 id="learn-h" className="h2 mt-2">E-way bill guides</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {GUIDES.map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="block h-full rounded-2xl border border-brand-900/10 bg-cream px-4 py-3.5 hover:border-brand-500">
                    <span className="font-semibold text-ink">{g.title}</span>
                    <span className="block text-sm text-ink-soft">{g.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/guides" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">All guides</Link>
          </div>
          <div>
            <p className="eyebrow">Free tools</p>
            <h2 className="h2 mt-2">Free e-way bill tools</h2>
            <ul className="mt-6 grid gap-2">
              {TOOLS.map((t) => (
                <li key={t.href}><Link href={t.href} className="flex items-center justify-between rounded-xl border border-brand-900/10 bg-cream px-4 py-3 font-medium text-ink hover:border-brand-500">{t.title}<span aria-hidden className="text-brand-500">→</span></Link></li>
              ))}
            </ul>
            <Link href="/tools" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">All free tools</Link>
          </div>
        </div>
        <div className="container mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="h2">Latest from the blog</h2>
            <Link href="/blog" className="btn-ghost">View all articles</Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <BlogCard key={p.slug} post={p} />)}
          </div>
        </div>
      </section>

      {/* FAQ (visible only: FAQ rich results are limited to government and health sites) */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">Questions about E-Way Easy</h2>
          <FaqList items={FAQ} className="mt-8" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-20">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-brand-700 p-8 text-white shadow-lift md:p-12">
            <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-60" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">Your next e-way bill, from the invoice you already made</h2>
                <p className="mt-3 max-w-xl text-brand-50/90">Start on the web or Android. The first month is free, with {OFFER_TEXT.trialHas}.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <SignupButton placement="home_final" label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base" />
                <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="home_final" className="btn-ghost-dark px-5 py-3.5">Bulk generation</TrackedLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
