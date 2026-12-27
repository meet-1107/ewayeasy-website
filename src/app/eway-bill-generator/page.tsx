import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductHero from '@/components/ProductHero';
import ProductShot from '@/components/ProductShot';
import { ApiLoginSetup, FaqList, IndependenceNote, Ticks } from '@/components/ProductBits';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { EWB_PLAN, FROM_PRICE, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees } from '@/lib/plans';
import { pageMeta, softwareAppLd } from '@/lib/seo';

// Product page for "e-way bill generator" searches (new, 12 Dec 2026). The how-to guide for the portal stays at
// /eway-bill-generation and post-generation actions at /eway-bill-management-app, so the three don't compete.
const PATH = '/eway-bill-generator';
const DESCRIPTION =
  'Create GST e-way bills online from your sales invoice: Part A from the invoice, distance from PIN codes, Part B from your vehicle. Web + Android. Free for 1 month.';

export const metadata = pageMeta({
  title: 'E-Way Bill Generator Online | Create E-Way Bills from Invoice',
  description: DESCRIPTION,
  path: PATH,
  image: '/images/product/generate-1600.webp',
});

const NEXT = '/app/eway-bill/generate';

const STEPS: { shot: 'invoice' | 'generate' | 'ewb-view'; title: string; text: string; points: string[]; alt: string }[] = [
  {
    shot: 'invoice',
    title: 'Pick or create the sales invoice',
    text: 'The e-way bill repeats what is on your invoice, so it starts there. Make the GST sales invoice in E-Way Easy or choose one you saved.',
    points: ['Buyer details fill in from the GSTIN', 'Saved products bring their HSN code and GST rate', 'CGST/SGST or IGST worked out on every line'],
    alt: 'Create Sales Invoice screen in the E-Way Easy web app with the buyer, item lines and a live invoice preview (sample data)',
  },
  {
    shot: 'generate',
    title: 'Check Part A, add the transport details',
    text: 'Part A comes from the invoice. Choose the transport mode, enter the vehicle number or a transporter ID for Part B, and check the distance.',
    points: ['Road, rail, air or ship', 'Distance filled from the dispatch and delivery PIN codes', 'A bill summary beside the form before you submit'],
    alt: 'Generate E-Way Bill screen, transport details step: transport mode Road, vehicle number GJ03AB1234, distance 215 km and a bill summary (sample data)',
  },
  {
    shot: 'ewb-view',
    title: 'Generate, then print or share',
    text: 'Submit and the NIC e-way bill system issues the 12-digit e-way bill number, with its valid-until time. Download the PDF, print it or share it on WhatsApp.',
    points: ['Validity comes from the portal, based on distance', 'Update Part B, extend or cancel from the same screen', 'No charge per bill; a refused bill does not count'],
    alt: 'A generated e-way bill in the E-Way Easy web app with its number, valid-until time, Download PDF, Print and Share on WhatsApp buttons, and the bill actions (sample data)',
  },
];

const PLATFORM: { feature: string; web: string; android: string }[] = [
  { feature: 'Generate an e-way bill from a GST invoice', web: 'Yes', android: 'Yes' },
  { feature: 'Bulk e-way bills from saved invoices', web: 'Yes', android: 'Yes' },
  { feature: 'Update Part B, extend, cancel', web: 'Yes', android: 'Yes' },
  { feature: 'Consolidated e-way bill', web: 'Yes', android: 'Yes' },
  { feature: 'GST sales invoice with live preview', web: 'Yes', android: 'Yes' },
  { feature: 'E-invoice (IRN) with the e-way bill', web: 'No', android: 'Yes' },
  { feature: 'Catalogue, customer orders and stock', web: 'No', android: 'Yes' },
  { feature: 'PDF, print and WhatsApp share', web: 'Yes', android: 'Yes' },
  { feature: 'Buy or change a plan', web: 'No, in the Android app', android: 'Yes, through Google Play' },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Can I generate an e-way bill online without logging in to the portal each time?',
    a: 'Yes. After a one-time API login setup for your GSTIN, E-Way Easy files e-way bills on the official NIC system for you. You sign in to E-Way Easy (Google or e-mail) and never type your normal portal password into it.',
  },
  {
    q: 'Is the e-way bill made in E-Way Easy valid?',
    a: 'Yes. E-Way Easy does not issue e-way bills itself. Each bill is generated on the official NIC e-way bill system through an authorised GSP, and the e-way bill number and validity come from that system, the same as a bill made on ewaybillgst.gov.in.',
  },
  {
    q: 'How much does it cost to generate an e-way bill?',
    a: `There is no charge per bill. The first month is free, with ${TRIAL.limits.ewb} e-way bills. After it, the ${EWB_PLAN.name} plan has ${EWB_PLAN.count} e-way bills a month and unlimited GST invoices at ${EWB_PLAN.price} a month; larger plans have more. If the portal refuses a bill, it does not count.`,
  },
  {
    q: 'What do I need before my first e-way bill?',
    a: 'Your GSTIN and business details, and the e-way bill API username and password created once on the portal under Registration → For GSP, choosing Chartered Information Systems Private Limited as the GSP. The app shows each portal screen.',
  },
  {
    q: 'Can I generate an e-way bill for an invoice made in Tally or other software?',
    a: 'Yes. Make the same invoice in E-Way Easy with the same number, date and values, and generate the e-way bill from it; saved parties and products make it quick. Invoices are not imported from other software.',
  },
  {
    q: 'Can I generate many e-way bills at once?',
    a: 'Yes. Bulk generation lets you tick saved invoices and generates their e-way bills one after the other, with no Excel or JSON upload.',
  },
];

export default function EwayBillGeneratorPage() {
  return (
    <>
      <JsonLd data={softwareAppLd(DESCRIPTION)} />

      <ProductHero
        crumbs={[{ name: 'E-Way Bill Generator', href: PATH }]}
        eyebrow={`Web + Android · ${OFFER_TEXT.trial}`}
        title="E-Way Bill Generator Online for Indian Businesses"
        intro={
          <p>
            Create the e-way bill from your GST sales invoice in three steps: Part A from the invoice, distance from the PIN codes,
            Part B from your vehicle. Generated on the official NIC system, from your computer or Android phone.
          </p>
        }
        actions={
          <>
            <SignupButton placement="generator_hero" next={NEXT} label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
            <TrackedLink href="/download" event="app_download_click" placement="generator_hero" className="btn-ghost-dark px-5 py-3.5">Download Android App</TrackedLink>
          </>
        }
        note={<>{OFFER_TEXT.trial} · {OFFER_TEXT.plansFrom} · Many at once? <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="generator_hero" className="underline underline-offset-2">Bulk generation</TrackedLink></>}
        visual={
          <ProductShot
            name="generate"
            priority
            dark
            sizes="(min-width: 1200px) 620px, (min-width: 1024px) 52vw, 100vw"
            alt="Generate E-Way Bill screen in the E-Way Easy web app: three steps (invoice details, transport details, review and generate) with the transport mode, vehicle number, distance and a bill summary (sample data)"
          />
        }
      />

      <section className="border-b border-brand-900/10 bg-sand/70">
        <div className="container py-5"><IndependenceNote /></div>
      </section>

      {/* Three steps with the real screens */}
      <section className="section" aria-labelledby="steps-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">How the generator works</p>
            <h2 id="steps-h" className="h2 mt-2">From invoice to e-way bill in three steps</h2>
            <p className="mt-4 text-ink-soft">
              Prefer the portal? Our guide to{' '}
              <Link href="/eway-bill-generation" className="font-semibold text-brand-700 underline">generating an e-way bill on the official portal</Link>{' '}
              covers every field.
            </p>
          </div>
          <ol className="mt-12 space-y-16">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                <div className={i % 2 ? 'lg:order-2' : ''}>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-700 font-display font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-ink">{s.title}</h3>
                  <p className="mt-3 text-[17px] leading-8 text-ink-soft">{s.text}</p>
                  <Ticks className="mt-5" items={s.points} />
                </div>
                <ProductShot name={s.shot} alt={s.alt} sizes="(min-width: 1024px) 560px, 100vw" className={i % 2 ? 'lg:order-1' : ''} />
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center gap-3">
            <SignupButton placement="generator_steps" next={NEXT} label="Start Free Trial" className="btn-green px-6 py-3.5 text-base" />
            <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="generator_steps" className="btn-ghost px-5 py-3.5">Generate many at once</TrackedLink>
          </div>
        </div>
      </section>

      {/* API login */}
      <section className="section bg-white" aria-labelledby="api-h">
        <div className="container grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow">One-time setup</p>
            <h2 id="api-h" className="h2 mt-2">Your own API login, once per GSTIN</h2>
            <p className="mt-4 text-ink-soft">
              The e-way bill system lets software file bills only with an API login that you create and control. E-Way Easy
              stores it encrypted and uses it only for the e-way bill actions you ask for.
            </p>
            <ApiLoginSetup className="mt-6" />
          </div>
          <ProductShot
            name="api-login"
            className="mx-auto w-full max-w-[460px]"
            sizes="(min-width: 1024px) 460px, 90vw"
            alt="API login form in the E-Way Easy web app: GSTIN, API username in the format SAMPLE@2020_API_ABC, API password and a Save and verify button (sample data)"
          />
        </div>
      </section>

      {/* After generating + web/Android */}
      <section className="section" aria-labelledby="after-h">
        <div className="container grid items-start gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">After the bill is generated</p>
            <h2 id="after-h" className="h2 mt-2">Plans change. The bill can follow.</h2>
            <p className="mt-4 text-ink-soft">
              An e-way bill cannot be edited once generated, but these actions are allowed on the official system, and E-Way Easy
              files each of them there. They are included in your plan.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { t: 'Update Part B', d: 'New vehicle or transporter on the same e-way bill.', href: '/blog/how-to-update-vehicle-details-in-eway-bill' },
                { t: 'Extend validity', d: 'Near expiry, for a genuine delay.', href: '/blog/what-to-do-when-eway-bill-expires' },
                { t: 'Cancel', d: 'Within 24 hours, if not verified in transit.', href: '/eway-bill-cancellation' },
                { t: 'Consolidate', d: 'Several bills in one vehicle.', href: '/consolidated-eway-bill' },
              ].map((a) => (
                <li key={a.t}>
                  <Link href={a.href} className="block h-full rounded-2xl border border-brand-900/10 bg-white p-4 hover:border-brand-500">
                    <span className="font-display font-bold text-ink">{a.t}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{a.d}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/eway-bill-management-app" className="mt-5 inline-block text-sm font-semibold text-brand-700 underline">Managing e-way bills in E-Way Easy</Link>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Web app or Android app</h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-brand-900/10 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">Where each e-way bill feature works today</caption>
                <thead>
                  <tr className="bg-brand-700 text-white">
                    <th scope="col" className="px-4 py-3 font-semibold">Feature</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Web</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Android</th>
                  </tr>
                </thead>
                <tbody>
                  {PLATFORM.map((r, i) => (
                    <tr key={r.feature} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                      <th scope="row" className="px-4 py-2.5 font-medium text-ink">{r.feature}</th>
                      <td className="px-4 py-2.5 text-ink-soft">{r.web}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{r.android}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-ink-faint">One account works in both: the same businesses, invoices and e-way bills.</p>
            <div className="mt-5"><PlayBadge placement="generator-table" /></div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section bg-sand/60" aria-labelledby="price-h">
        <div className="container grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="price-h" className="h2 mt-2">{OFFER_TEXT.trial}, then {OFFER_TEXT.ewbFrom.toLowerCase()}</h2>
            <Ticks
              className="mt-6"
              items={[
                <><strong>The free month has {OFFER_TEXT.trialHas}.</strong></>,
                'Updating Part B, extending, cancelling and consolidated e-way bills are included.',
                'Refused by the portal? It does not count in your plan.',
                `Only need invoices? Plans start at ${FROM_PRICE} a month.`,
              ]}
            />
          </div>
          <div className="rounded-4xl bg-white p-6 shadow-card md:p-8">
            <p className="font-semibold text-ink">E-way bills a month in each plan</p>
            <ul className="mt-3 divide-y divide-brand-900/10 text-ink-soft">
              {PLANS.filter((plan) => plan.limits.ewb !== 0).map((plan) => (
                <li key={plan.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span><strong className="text-ink">{plan.name}</strong> · {plan.limits.ewb} e-way bills</span>
                  <span className="whitespace-nowrap font-display font-bold text-brand-700">{planRupees(plan.prices.month)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <SignupButton placement="generator_pricing" next={NEXT} label="Start Free Trial" className="btn-green px-6 py-3.5 text-base" />
              <Link href="/pricing" className="btn-ghost px-5 py-3.5">Full pricing</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">E-way bill generator questions</h2>
          <FaqList items={FAQ} className="mt-8" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-16">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-brand-700 p-8 text-white shadow-lift md:p-12">
            <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-60" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">Your next e-way bill, from the invoice you already made</h2>
                <p className="mt-3 max-w-xl text-brand-50/90">Start on the web or Android. The first month is free, with {TRIAL.limits.ewb} e-way bills.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <SignupButton placement="generator_final" next={NEXT} label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base" />
                <TrackedLink href="/download" event="app_download_click" placement="generator_final" className="btn-ghost-dark px-5 py-3.5">Android app</TrackedLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container"><LinkHub current={PATH} /></div>
      </section>
    </>
  );
}
