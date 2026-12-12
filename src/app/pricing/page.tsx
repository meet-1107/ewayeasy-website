import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ProductShot from '@/components/ProductShot';
import { SignupButton, TrackView } from '@/components/Tracked';
import SignInCTA from '@/components/SignInCTA';
import { OFFER, OFFER_TEXT } from '@/lib/offer';
import ComplianceNote from '@/components/ComplianceNote';
import DataTable from '@/components/DataTable';
import JsonLd from '@/components/JsonLd';
import { faqLd, pageMeta, softwareAppLd } from '@/lib/seo';
import { SITE, SUPPORT_EMAIL } from '@/lib/site';
import { PRICING, formatPaise, pricesArePublished, type CreditPack } from '@/lib/pricing';

export const metadata = pageMeta({
  title: 'Pricing: ₹5 per E-Way Bill, Pay-As-You-Go Credits',
  description:
    'E-Way Easy pricing: ₹5 (5 credits) per successful e-way bill action, 1 credit = ₹1. Invoices free, no subscription, credits never expire, failed actions refunded.',
  path: '/pricing',
});

const perAction = PRICING.creditsPerEwayBill ?? 5;
const perActionRupees = perAction * PRICING.rupeesPerCredit;

const FAQ = [
  {
    q: 'How much does one e-way bill cost?',
    a: `Generating a new e-way bill costs ${perAction} credits, which is ₹${perActionRupees}, because 1 credit = ₹${PRICING.rupeesPerCredit}. Updating Part B, a consolidated e-way bill, cancelling and extending validity also cost ${perAction} credits each.`,
  },
  {
    q: 'Am I charged if the e-way bill fails?',
    a: 'No. Credits are taken only when the action succeeds. If the government portal rejects it, the credits are refunded to your wallet automatically.',
  },
  {
    q: 'Do I need a subscription?',
    a: 'No. There is no yearly subscription. You buy credits when you need them, and they are used only for e-way bill actions that succeed.',
  },
  {
    q: 'How do I pay for credits?',
    a: 'From the wallet in E-Way Easy. In the web app you pay by UPI (scan the QR code or use any UPI app); credits are added once the payment is confirmed, usually within a few hours. In the Android app, you pay through Google Play’s official billing. It is the same wallet in both.',
  },
  {
    q: 'Do credits expire?',
    a: 'No. Credits never expire, and the same balance is used in the web app and the Android app.',
  },
  {
    q: 'What does 20 e-way bills cost?',
    a: `20 × ₹${perActionRupees} = ₹${20 * perActionRupees}, if all 20 are generated. Any the portal refuses are not charged. The invoices for them are free.`,
  },
  {
    q: 'Does looking up a buyer’s GSTIN cost anything?',
    a: 'Verifying a new party GSTIN (filling the name and address from the GSTIN) is free for the first 20 lookups on your account, then 1 credit each. A GSTIN you have verified before is always free. The wallet shows how many free lookups are left.',
  },
  {
    q: 'Are sales invoices free?',
    a: 'Yes. Creating, saving, printing and sharing GST sales invoices does not use credits. Credits are used only for e-way bill actions that succeed.',
  },
  {
    q: 'Is there a free trial?',
    a: `There is no time-limited trial because there is no plan to trial. Signing up and making invoices is free, and new accounts get ${OFFER_TEXT.freeCredits}, enough for a first e-way bill.`,
  },
  {
    q: 'Do I have to buy a big pack?',
    a: 'No. You buy credits when you need them and use them per action. Packs start at 50 credits for ₹50, and you can also add any other amount from the wallet.',
  },
  {
    q: 'Can I get a refund for credits I bought?',
    a: 'Purchased credits are not refundable. If your payment went through but the credits were not added to your wallet, contact us and we will either add the credits or refund that payment. See the refund policy for details.',
  },
  {
    q: 'Can I pay from the website?',
    a: 'Yes, from the wallet in the web app after you sign in at ewayeasy.in, by UPI. The public pages of this website do not take payments, and nobody from E-Way Easy will ask you to pay outside the wallet.',
  },
];

function SupportLink() {
  return SUPPORT_EMAIL ? (
    <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Wallet or payment issue')}`}>{SUPPORT_EMAIL}</a>
  ) : (
    <Link href="/contact">our contact page</Link>
  );
}

function ActionCosts() {
  return (
    <section aria-labelledby="costs-heading" className="card p-6 md:p-8">
      <p className="eyebrow">What each action costs</p>
      <h2 id="costs-heading" className="mt-2 font-display text-2xl font-bold text-ink">
        {perAction} credits (₹{perActionRupees}) per e-way bill action
      </h2>
      <ul className="mt-5 divide-y divide-brand-900/10">
        {PRICING.actionCosts.map((a) => (
          <li key={a.action} className="flex items-center justify-between gap-4 py-3.5">
            <span className="text-ink-soft">{a.action}</span>
            <span className="whitespace-nowrap font-display font-bold text-ink">
              {a.credits} credits <span className="font-sans text-sm font-normal text-ink-faint">· ₹{a.credits * PRICING.rupeesPerCredit}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex gap-2 rounded-2xl bg-brand-50 p-4 text-sm text-brand-800">
        <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden><path d="m5 10.5 3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
        <span>{PRICING.notes[0]}</span>
      </p>
    </section>
  );
}

const packLabel = (p: CreditPack) => `${p.credits.toLocaleString('en-IN')} credits, ${formatPaise(p.pricePaise)}`;

function Glance() {
  const packs = [...PRICING.creditPacks].sort((a, b) => a.credits - b.credits);
  const rows = [
    { label: 'Cost per e-way bill action', cells: [`₹${perActionRupees} (${perAction} credits)`] },
    { label: 'Actions covered', cells: [PRICING.actionCosts.map((a) => a.action).join(', ')] },
    { label: '1 credit', cells: [`₹${PRICING.rupeesPerCredit}`] },
    { label: 'Smallest pack', cells: [packLabel(packs[0])] },
    { label: 'Largest listed pack', cells: [packLabel(packs[packs.length - 1])] },
    ...(PRICING.customAmount
      ? [{ label: 'Custom amount', cells: ['Yes, add any other number of credits from the wallet'] }]
      : []),
    { label: 'Subscription', cells: ['None, no yearly subscription'] },
    { label: 'Credits expire', cells: ['Never; one wallet for web and Android'] },
    { label: 'New party GSTIN lookup', cells: ['First 20 free, then 1 credit each; a GSTIN verified before is free'] },
    { label: 'Rejected by portal', cells: ['₹0, credits are returned to your wallet automatically'] },
    { label: 'Payment', cells: ['UPI in the web app; Google Play billing in the Android app'] },
    { label: 'Sales invoices', cells: ['Free, no credits used'] },
    { label: 'To start', cells: [OFFER_TEXT.freeCredits] },
  ];
  return (
    <section aria-labelledby="glance-heading">
      <h2 id="glance-heading" className="mb-5 font-display text-2xl font-bold text-ink">Pricing at a glance</h2>
      <DataTable caption="E-Way Easy pricing at a glance" columns={['Item', 'Detail']} rows={rows} width="fit" />
    </section>
  );
}

function Packs() {
  const rows = PRICING.creditPacks.map((p) => ({
    label: `${p.credits.toLocaleString('en-IN')} credits`,
    cells: [formatPaise(p.pricePaise), `${Math.floor(p.credits / perAction)} e-way bills`],
  }));
  if (PRICING.customAmount) {
    rows.push({
      label: 'Any other amount',
      cells: [`₹${PRICING.rupeesPerCredit} per credit`, `1 e-way bill for every ${perAction} credits`],
    });
  }
  return (
    <section aria-labelledby="packs-heading">
      <p className="eyebrow">Buy credits in the app</p>
      <h2 id="packs-heading" className="mb-5 mt-2 font-display text-2xl font-bold text-ink">What each pack covers</h2>
      <DataTable
        caption={`E-Way Easy credit packs, with the number of e-way bills each covers at ${perAction} credits per bill`}
        columns={['Credits', 'Price', 'E-way bills covered']}
        rows={rows}
        width="fit"
      />
      <p className="mt-4 text-sm text-ink-faint">
        Each pack covers any mix of e-way bill actions. Prices as shown in the app wallet. If the app ever shows a
        different price, the price in the app applies.
      </p>
    </section>
  );
}

export default function PricingPage() {
  const published = pricesArePublished();

  return (
    <>
      <JsonLd data={[softwareAppLd(), faqLd(FAQ)]} />
      <TrackView event="pricing_view" />
      <PageHeader
        eyebrow="Pricing · pay as you go"
        title={`Simple E-Way Bill Pricing – ₹${perActionRupees} per Successful Action`}
        description={`${SITE.name} uses wallet credits: 1 credit = ₹${PRICING.rupeesPerCredit}, and each e-way bill action costs ${perAction} credits, taken only when it succeeds. Invoices are free and there is no subscription.`}
        crumbs={[{ name: 'Pricing', href: '/pricing' }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <SignupButton placement="pricing_hero" label="Start Generating Free" className="btn-sand px-6 py-3.5 text-base" />
          <Link href="/bulk-eway-bill-generation" className="btn-ghost-dark px-5 py-3.5">Bulk generation pricing</Link>
        </div>
        <p className="mt-3 text-sm text-brand-50/80">{OFFER_TEXT.freeCredits}.</p>
      </PageHeader>

      <section className="border-b border-brand-900/10 bg-white">
        <div className="container grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: `₹${PRICING.rupeesPerCredit} = 1 credit`, v: 'Buy any amount from the wallet' },
            { k: 'Invoices free', v: 'GST sales invoices never use credits' },
            { k: 'No subscription', v: 'Credits never expire' },
            { k: 'Refund on failure', v: 'Refused by the portal? Credits come back automatically' },
          ].map((x) => (
            <div key={x.k} className="rounded-2xl bg-cream p-4">
              <p className="font-display text-lg font-bold text-brand-700">{x.k}</p>
              <p className="mt-1 text-sm text-ink-soft">{x.v}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="container py-12 md:py-16">
        <div className="mx-auto max-w-3xl space-y-12">
          <section aria-labelledby="example-heading" className="grid items-center gap-6 rounded-4xl bg-brand-700 p-6 text-white md:grid-cols-[1fr_auto] md:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sand">Example</p>
              <h2 id="example-heading" className="mt-2 font-display text-2xl font-bold md:text-3xl">20 e-way bills × ₹{perActionRupees} = ₹{20 * perActionRupees}</h2>
              <p className="mt-2 text-brand-50/90">
                Generate 20 e-way bills, one at a time or in bulk, and 100 credits are used. If 2 are refused by the portal you pay
                for 18 (₹{18 * perActionRupees}); the rest stays in your wallet. The 20 invoices cost nothing.
              </p>
            </div>
            <SignupButton placement="pricing_example" label="Start Generating Free" className="btn-sand px-6 py-3.5" />
          </section>

          {published && (
            <>
              <Glance />
              <ActionCosts />
              <Packs />
            </>
          )}

          <ProductShot
            name="wallet"
            caption="The wallet in the E-Way Easy web app (real screen, sample data): balance, packs, UPI payment and what each action costs."
            sizes="(min-width: 768px) 768px, 100vw"
            alt="Wallet screen in the E-Way Easy web app with the credit balance, credit packs, UPI payment and the cost of each action (sample data)"
          />

          <div className="prose-content">
            <h2>Example (illustrative)</h2>
            <p>
              A distributor dispatches about 60 consignments a month and changes the vehicle on 5 of them. That is 60 new
              e-way bills plus 5 Part B updates = 65 actions × {perAction} credits = {65 * perAction} credits, or ₹
              {65 * perActionRupees}. A 250-credit pack plus a 100-credit pack (₹350) covers it, or add exactly 325 credits using
              &ldquo;Other amount&rdquo;. Credits for any action the portal rejects come back to the wallet.
            </p>

            <h2>How wallet credits work</h2>
            <ol>
              <li>
                <strong>Add credits from the app.</strong> Open the Wallet in {SITE.name}, pick a pack or enter any other
                amount, and tap <strong>Add credits</strong>. On the web you pay by UPI; in the Android app, through Google
                Play billing. There is no yearly subscription.
              </li>
              <li>
                <strong>Credits are used per e-way bill action.</strong> Generating, updating Part B, consolidating,
                cancelling and extending validity each use {perAction} credits.
              </li>
              <li>
                <strong>You pay only for actions that succeed.</strong> If the government portal rejects an action, its
                credits go back to your wallet automatically.
              </li>
              <li>
                <strong>Keep an eye on your balance.</strong> The wallet shows available credits, credits used and counts of
                e-way bills generated, Part B updates, consolidated and cancelled. It warns you when the balance is low.
                Credits never expire.
              </li>
            </ol>

            <h2>Other charges</h2>
            <p>
              Verifying a new party&rsquo;s GSTIN (to fill their name and address) is free for the first 20 lookups on your
              account, then 1 credit each; a GSTIN you verified before is always free. Saving parties and products, printing
              and sharing PDFs, reports and the API login setup cost nothing.
            </p>

            <h2>Free on this website</h2>
            <p>
              The <Link href="/tools">free tools</Link> on this website run in your browser and need no credits or sign-up:
              GST calculators, invoice and challan creators, GSTIN and bulk data checkers, and e-way bill validity tools.
              They help you prepare and check data; they do not generate e-way bills.
            </p>

            <h2>Before you buy</h2>
            <ul>
              <li>Add your business in the app and check the GSTIN shown on the dashboard.</li>
              <li>Make sure you have a stable internet connection when you generate.</li>
              <li>Check the amount on the payment screen before you pay.</li>
            </ul>

            <h2>Payment taken but credits not added?</h2>
            <p>
              Don&rsquo;t pay again straight away. Reopen the wallet after a few minutes. If the credits still aren&rsquo;t
              there, contact <SupportLink /> with the payment reference, amount, date and a screenshot. We will either add
              the credits to your wallet or refund that payment. Purchased credits themselves are not refundable; see the{' '}
              <Link href="/refund-policy">refund policy</Link>.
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
            title="Start free: invoices cost nothing"
            text={`Sign in, add your business and connect the e-way bill API login to get ${OFFER.freeCreditsAfterApiLogin} free credits. After that, each e-way bill action costs ${perAction} credits, charged only when it succeeds.`}
            secondary={{ href: '/download', label: 'Get the Android app' }}
          />
        </div>
      </div>
    </>
  );
}
