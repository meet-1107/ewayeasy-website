import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import PlanCards from '@/components/PlanCards';
import { SignupButton, TrackView } from '@/components/Tracked';
import SignInCTA from '@/components/SignInCTA';
import { EINVOICE_PLAN, EWB_PLAN, FROM_PRICE, OFFER_TEXT } from '@/lib/offer';
import { IN_EVERY_PLAN, PLANS, PLAN_FEATURES, TRIAL, planRupees, planValue } from '@/lib/plans';
import { planLimit } from '@/webapp/shared/plan';
import ComplianceNote from '@/components/ComplianceNote';
import DataTable from '@/components/DataTable';
import JsonLd from '@/components/JsonLd';
import { faqLd, pageMeta, softwareAppLd } from '@/lib/seo';
import { SITE, SUPPORT_EMAIL } from '@/lib/site';

// 27 Dec 2026: subscription plans in place of pay-as-you-go credits (docs: src/lib/plans.ts, src/lib/offer.ts).
// Before: "Pricing: ₹5 per E-Way Bill, Pay-As-You-Go Credits".
export const metadata = pageMeta({
  title: `Pricing: Plans from ${FROM_PRICE} a Month, 1 Month Free`,
  description:
    `E-Way Easy pricing: 1 month free, then plans from ${FROM_PRICE} a month with unlimited GST invoices. E-way bills from ${EWB_PLAN.price} a month. Monthly, 6-month and yearly plans.`,
  path: '/pricing',
});

const standard = PLANS.find((plan) => plan.id === 'standard')!;

const FAQ = [
  {
    q: 'Is there a free trial?',
    a: `Yes. Every new account gets 1 free month with ${OFFER_TEXT.trialHas}, up to ${TRIAL.limits.parties} customers and suppliers and ${TRIAL.limits.products} products. It starts by itself when you sign up, and you do not enter any payment details.`,
  },
  {
    q: 'What does E-Way Easy cost after the free month?',
    a: `Plans start at ${FROM_PRICE} a month. The ${EWB_PLAN.name} plan, at ${EWB_PLAN.price} a month, is the lowest one with e-way bills (${EWB_PLAN.count} a month), and ${EINVOICE_PLAN.name}, at ${EINVOICE_PLAN.price} a month, adds ${EINVOICE_PLAN.count} e-invoices a month, customer orders and stock. Paying for 6 months or a year costs less than paying month by month.`,
  },
  {
    q: 'Do I pay extra for each e-way bill?',
    a: 'No. Each plan has a number of e-way bills a month, and there is no charge per bill. Updating Part B, extending validity, cancelling and consolidated e-way bills are included with the bills you make.',
  },
  {
    q: 'Does a refused e-way bill count?',
    a: 'No. If the government portal refuses an e-way bill or e-invoice, it is given back to your plan and does not count.',
  },
  {
    q: 'How do I buy a plan?',
    a: 'In the E-Way Easy Android app, through Google Play. Open Subscription in the app, choose the plan and the period, and pay with any method Google Play offers you. The plan works at once in the web app too, on the same account. The website itself does not take payments.',
  },
  {
    q: 'Does the plan renew by itself?',
    a: 'Yes. Google Play renews it at the end of each period until you cancel. You can cancel any time in the Google Play app under Payments & subscriptions, and the plan keeps working until the end of the period you paid for.',
  },
  {
    q: 'Can I change to another plan later?',
    a: 'Yes, in the Android app at any time. What is left of the plan you have is not lost: Google Play turns its value into extra days on the new plan.',
  },
  {
    q: 'What happens to my invoices when the plan ends?',
    a: 'Nothing is deleted. You can still see, print and share everything you saved. To make new invoices, e-way bills or e-invoices you need a running plan.',
  },
  {
    q: 'How many companies can I use?',
    a: 'Every plan is for 1 company (GSTIN).',
  },
  {
    q: 'I bought credits earlier. Do they still work?',
    a: 'Yes. Credits bought before the plans came stay in your account and work for e-way bills and e-invoices, 5 credits each, until they are used up. New credits are no longer sold.',
  },
  {
    q: 'Are the free tools on this website still free?',
    a: 'Yes. The GST calculators, the online invoice generator, the templates and the data checkers on this website need no sign-up and cost nothing.',
  },
];

function SupportLink() {
  return SUPPORT_EMAIL ? (
    <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Plan or payment issue')}`}>{SUPPORT_EMAIL}</a>
  ) : (
    <Link href="/contact">our contact page</Link>
  );
}

/** The free month and every plan side by side. */
function Compare() {
  const rows = [
    { label: '1 month', cells: ['Free', ...PLANS.map((plan) => planRupees(plan.prices.month))] },
    { label: '6 months', cells: ['–', ...PLANS.map((plan) => planRupees(plan.prices.half))] },
    { label: '1 year', cells: ['–', ...PLANS.map((plan) => planRupees(plan.prices.year))] },
    ...PLAN_FEATURES.map((feature) => ({
      label: `${feature.label}${feature.app ? ' (Android app)' : ''}`,
      cells: [
        // The trial's limits are for the whole free month.
        planValue(planLimit(TRIAL.limits, feature.need), { need: feature.need }),
        ...PLANS.map((plan) => planValue(planLimit(plan.limits, feature.need), feature)),
      ],
    })),
  ];
  return (
    <section aria-labelledby="compare-heading">
      <h2 id="compare-heading" className="mb-5 font-display text-2xl font-bold text-ink">Compare the plans</h2>
      <DataTable caption="E-Way Easy plans compared: prices and what each plan has" columns={['', 'Free month', ...PLANS.map((plan) => plan.name)]} rows={rows} width="wide" />
      <p className="mt-4 text-sm text-ink-faint">
        E-invoices, the product catalogue, customer orders and stock are used in the Android app. If Google Play shows a
        different price when you buy, the price in Google Play applies.
      </p>
    </section>
  );
}

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[softwareAppLd(), faqLd(FAQ)]} />
      <TrackView event="pricing_view" />
      <PageHeader
        eyebrow="Pricing"
        title={`Free for 1 Month, Then Plans from ${FROM_PRICE} a Month`}
        description={`Start with ${OFFER_TEXT.trialHas}, free for a month. Then choose the plan that fits your dispatches: unlimited GST invoices in every one, and no charge per e-way bill.`}
        crumbs={[{ name: 'Pricing', href: '/pricing' }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <SignupButton placement="pricing_hero" label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base" />
          <Link href="/download" className="btn-ghost-dark px-5 py-3.5">Get the Android app</Link>
        </div>
        <p className="mt-3 text-sm text-brand-50/80">{OFFER_TEXT.noCard}.</p>
      </PageHeader>

      <section className="border-b border-brand-900/10 bg-white">
        <div className="container grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: '1 month free', v: `${OFFER_TEXT.trialHas}` },
            { k: 'Unlimited GST invoices', v: 'In every paid plan, with unlimited parties and products' },
            { k: 'No charge per bill', v: 'E-way bills a month are part of the plan; refused ones do not count' },
            { k: 'Your data stays', v: 'See, print and share what you saved, even without a plan' },
          ].map((x) => (
            <div key={x.k} className="rounded-2xl bg-cream p-4">
              <p className="font-display text-lg font-bold text-brand-700">{x.k}</p>
              <p className="mt-1 text-sm text-ink-soft">{x.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container pt-12 md:pt-16" aria-labelledby="plans-heading">
        <h2 id="plans-heading" className="h2">Choose a plan</h2>
        <p className="mb-8 mt-3 max-w-2xl text-ink-soft">{OFFER_TEXT.buy}</p>
        <PlanCards />
        <div className="mt-6 rounded-[1.5rem] border border-brand-900/10 bg-white p-5 shadow-card md:p-6">
          <h3 className="font-display text-lg font-bold text-ink">In every plan, and in the free month</h3>
          <ul className="mt-4 grid gap-x-6 gap-y-2.5 text-[15px] text-ink sm:grid-cols-2 lg:grid-cols-3">
            {[...IN_EVERY_PLAN, 'Part B update, extension, cancellation and consolidated e-way bill'].map((item) => (
              <li key={item} className="flex items-start gap-2"><span aria-hidden className="font-bold text-brand-600">✓</span>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container py-12 md:py-16">
        <div className="mx-auto max-w-5xl"><Compare /></div>
        <div className="mx-auto mt-12 max-w-3xl space-y-12">
          <section aria-labelledby="example-heading" className="grid items-center gap-6 rounded-4xl bg-brand-700 p-6 text-white md:grid-cols-[1fr_auto] md:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sand">Example (illustrative)</p>
              <h2 id="example-heading" className="mt-2 font-display text-2xl font-bold md:text-3xl">15 dispatches a month</h2>
              <p className="mt-2 text-brand-50/90">
                A trader makes 60 invoices a month, and 15 of them need an e-way bill. {EWB_PLAN.name} covers it at {EWB_PLAN.price} a
                month: unlimited invoices and {EWB_PLAN.count} e-way bills. If the buyers also need e-invoices, {standard.name} at{' '}
                {planRupees(standard.prices.month)} a month has {standard.limits.einvoice} of them too.
              </p>
            </div>
            <SignupButton placement="pricing_example" label="Start Free Trial" className="btn-sand px-6 py-3.5" />
          </section>

          <div className="prose-content">
            <h2>How it works</h2>
            <ol>
              <li>
                <strong>Sign up and use it free for a month.</strong> The free month starts by itself, on the web or in the
                Android app, with {OFFER_TEXT.trialHas}.
              </li>
              <li>
                <strong>Choose a plan in the Android app.</strong> Open Subscription, pick a plan for a month, 6 months or a
                year, and pay through Google Play. You can do this before the free month ends.
              </li>
              <li>
                <strong>Work on the web and on the phone.</strong> The plan belongs to your account, so it works in both at
                once. The Subscription page shows what you have used this month.
              </li>
              <li>
                <strong>It renews until you cancel.</strong> Google Play renews the plan at the end of the period. Cancel any
                time in Google Play; the plan works until the period you paid for is over.
              </li>
            </ol>

            <h2>Free on this website</h2>
            <p>
              The <Link href="/tools">free tools</Link> on this website run in your browser and need no plan or sign-up:
              GST calculators, invoice and challan creators, GSTIN and bulk data checkers, and e-way bill validity tools.
              They help you prepare and check data; they do not generate e-way bills.
            </p>

            <h2>Paid, but the plan does not show?</h2>
            <p>
              Don&rsquo;t pay again straight away. Open the Subscription page in the Android app after a few minutes: it checks
              with Google Play. If the plan still isn&rsquo;t there, contact <SupportLink /> with the Google Play order number
              (it starts with GPA.), the amount and the date. See the <Link href="/refund-policy">refund policy</Link> for
              cancellations and refunds.
            </p>
          </div>

          <ComplianceNote title="Not a government service">
            <p>
              {SITE.name} is not a government portal and is not affiliated with GSTN or NIC. The e-way bill number is issued
              by the official e-way bill system. You remain responsible for the accuracy of your invoice and e-way bill
              details.
            </p>
          </ComplianceNote>

          <section aria-labelledby="pricing-faq">
            <h2 id="pricing-faq" className="h2">Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-brand-900/10 rounded-2xl border border-brand-900/10 bg-white">
              {FAQ.map((f) => (
                <details key={f.q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                    {f.q}<span className="text-brand-500 transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 leading-7 text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <div className="mx-auto mt-14 max-w-5xl">
          <SignInCTA
            variant="banner"
            placement="pricing_footer"
            title="Your first month is free"
            text={`Sign in, add your business and make your first invoice and e-way bill. ${OFFER_TEXT.noCard}.`}
            secondary={{ href: '/download', label: 'Get the Android app' }}
          />
        </div>
      </div>
    </>
  );
}
