import Link from 'next/link';
import type { ReactNode } from 'react';
import PageHeader from '@/components/PageHeader';
import SignInCTA, { SignInButton } from '@/components/SignInCTA';
import ComplianceNote from '@/components/ComplianceNote';
import JsonLd from '@/components/JsonLd';
import ProductShot from '@/components/ProductShot';
import { pageMeta, softwareAppLd } from '@/lib/seo';
import PlayLink from '@/components/PlayLink';
import { FROM_PRICE, OFFER_TEXT } from '@/lib/offer';

export const metadata = pageMeta({
  title: 'E-Way Easy Features: Invoice to E-Way Bill, Web & Android',
  description:
    'E-Way Easy features on the web and Android: GST invoice to e-way bill in 3 steps, Part B updates, extend, cancel, plus e-invoice, catalogue, orders and stock on Android.',
  path: '/features',
});

type Where = 'app' | 'android' | 'web';

interface Feature {
  title: string;
  where: Where;
  text: ReactNode;
  cta: { label: string; href: string };
  icon: ReactNode;
}

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const FEATURES: Feature[] = [
  {
    title: 'Sales Invoice Management',
    where: 'app',
    text: 'Make GST invoices in the app: buyer details fill from the GSTIN, saved products bring their HSN and rate, and CGST/SGST or IGST is worked out for you. The invoice is step one of the e-way bill flow, so the same details carry forward instead of being typed twice.',
    cta: { label: 'E-way bill vs sales invoice', href: '/eway-bill-vs-sales-invoice' },
    icon: (
      <g {...S}>
        <path d="M6 3h9l3 3v15l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 21V3Z" />
        <path d="M9 8h6M9 12h6M9 16h3" />
      </g>
    ),
  },
  {
    title: 'E-Way Bill Generation Workflow',
    where: 'app',
    text: 'A clear three-step flow: 1 Invoice → 2 Review EWB → 3 Generated. Details are checked before filing, you review them on screen, and the e-way bill number comes back from the official system.',
    cta: { label: 'How e-way bill generation works', href: '/eway-bill-generation' },
    icon: (
      <g {...S}>
        <path d="M2 7h11v9H2zM13 10h4.5L21 13.5V16h-8" />
        <circle cx="6" cy="18" r="1.8" />
        <circle cx="17" cy="18" r="1.8" />
      </g>
    ),
  },
  {
    title: 'E-Invoice (IRN) and E-Way Bill in One Step',
    where: 'android',
    text: 'New: for B2B tax invoices, credit notes and debit notes, generate the e-invoice from the saved invoice. The IRN, Ack No. and signed QR code come back from the official e-invoice system and print on the invoice PDF. Add the e-way bill in the same step if you like. Your e-way bill API login usually works for e-invoices too.',
    cta: { label: 'E-invoice in E-Way Easy', href: '/einvoice-generation' },
    icon: (
      <g {...S}>
        <path d="M6 3h9l3 3v15H6V3Z" />
        <path d="M9 8h5M9 11h3" />
        <rect x="11.5" y="13.5" width="4" height="4" rx="0.6" />
        <path d="M9 17.5h0.01M9 14.5h0.01" />
      </g>
    ),
  },
  {
    title: 'Product Catalogue',
    where: 'android',
    text: 'Tick the products to show and share them as a catalogue PDF with your logo and name, or as a link that opens in any browser.',
    cta: { label: 'Catalogue in each plan', href: '/pricing' },
    icon: (
      <g {...S}>
        <path d="M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2Z" />
        <path d="M12 6v14" />
      </g>
    ),
  },
  {
    title: 'Customer Orders',
    where: 'android',
    text: 'Customers open your link, choose products and quantities and send the order. It comes to Customer orders in the app, and you turn it into an invoice.',
    cta: { label: 'Orders in each plan', href: '/pricing' },
    icon: (
      <g {...S}>
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 8V7a3 3 0 0 1 6 0v1M9 13l2 2 4-4" />
      </g>
    ),
  },
  {
    title: 'Stock',
    where: 'android',
    text: 'Stock goes down with sales and up with purchases, for each product and variant. Set a minimum and the product list marks what is running low.',
    cta: { label: 'Stock in each plan', href: '/pricing' },
    icon: (
      <g {...S}>
        <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" />
        <path d="M4 7l8 4 8-4M12 11v10" />
      </g>
    ),
  },
  {
    title: 'Party Ledger and Reports',
    where: 'app',
    text: 'See what each customer and supplier owes, send a ledger statement as a PDF, and check sales, purchase, cash and bank reports for any period.',
    cta: { label: 'See the plans', href: '/pricing' },
    icon: (
      <g {...S}>
        <path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3" />
      </g>
    ),
  },
  {
    title: 'Manage E-Way Bills',
    where: 'app',
    text: 'After generation: update Part B (vehicle number and transporter), extend validity, cancel, or create a consolidated e-way bill for several consignments in one vehicle. Download the e-way bill PDF and share it on WhatsApp, email or print.',
    cta: { label: 'Manage e-way bills in the app', href: '/eway-bill-management-app' },
    icon: (
      <g {...S}>
        <rect x="4" y="3" width="16" height="18" rx="2.5" />
        <path d="M8 8h8M8 12h8M8 16h4M15 15.5l1.5 1.5 3-3" />
      </g>
    ),
  },
  {
    title: 'GSTIN Verification & Buyer Auto-fill',
    where: 'app',
    text: 'Enter the buyer’s GSTIN and the name, address, state and PIN code fill in automatically. For an unregistered buyer, leave the GSTIN empty and enter details yourself.',
    cta: { label: 'Documents needed for an e-way bill', href: '/documents-required-for-eway-bill' },
    icon: (
      <g {...S}>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <circle cx="9" cy="11" r="2.2" />
        <path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h3.5M14.5 13.5h2.5" />
      </g>
    ),
  },
  {
    title: 'Bill To / Ship To and Dispatch From',
    where: 'app',
    text: 'Goods going to a different address from the billing party, or leaving from a godown rather than your main office? Enter separate Bill To / Ship To and Dispatch From details so the e-way bill reflects the actual movement.',
    cta: { label: 'Read the generation guide', href: '/eway-bill-generation' },
    icon: (
      <g {...S}>
        <circle cx="5.5" cy="12" r="2.5" />
        <circle cx="18.5" cy="6" r="2.5" />
        <circle cx="18.5" cy="18" r="2.5" />
        <path d="M8 11 16 7M8 13l8 4" />
      </g>
    ),
  },
  {
    title: 'HSN Code Assistance',
    where: 'app',
    text: 'Save the HSN code with each product once. When you pick the product on an invoice, the HSN fills in automatically — and you can still edit it manually.',
    cta: { label: 'Try the free HSN code lookup', href: '/tools/hsn-code-lookup' },
    icon: (
      <g {...S}>
        <path d="M4 9h16M4 15h16M10 4 8 20M16 4l-2 16" />
      </g>
    ),
  },
  {
    title: 'Distance Calculation',
    where: 'app',
    text: 'Distance is calculated automatically from the dispatch and delivery PIN codes. If the actual route differs, edit it manually within the limits the e-way bill rules allow.',
    cta: { label: 'Read the distance rules', href: '/eway-bill-distance-rules' },
    icon: (
      <g {...S}>
        <circle cx="6" cy="6" r="2.5" />
        <path d="M6 8.5V12a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4" />
        <path d="M18 3.5c-1.9 0-3.3 1.4-3.3 3.2 0 2.3 3.3 5.3 3.3 5.3s3.3-3 3.3-5.3c0-1.8-1.4-3.2-3.3-3.2Z" />
      </g>
    ),
  },
  {
    title: 'Product and Rate Selection',
    where: 'app',
    text: 'Keep a saved product list and search it while creating the invoice. Pick a product instead of retyping its name, HSN and details every time.',
    cta: { label: 'Quantity and tax calculator', href: '/tools/quantity-and-tax-calculator' },
    icon: (
      <g {...S}>
        <path d="M12 3 20 7v10l-8 4-8-4V7l8-4Z" />
        <path d="m4 7 8 4 8-4M12 11v10" />
      </g>
    ),
  },
  {
    title: 'Saved Transporters & Vehicles',
    where: 'app',
    text: 'Save the transporters and vehicles you use regularly, along with buyers and products. Pick them when filling Part B instead of retyping a Transporter ID or vehicle number.',
    cta: { label: 'For transporters', href: '/solutions/transporters' },
    icon: (
      <g {...S}>
        <path d="M2 7h11v9H2zM13 10h4.5L21 13.5V16h-8" />
        <circle cx="6" cy="18" r="1.8" />
        <circle cx="17" cy="18" r="1.8" />
        <path d="M5 11h5" />
      </g>
    ),
  },
  {
    title: 'Invoice Number Series',
    where: 'app',
    text: 'Set an invoice pre-series once and the app numbers invoices in your own series automatically, helping avoid gaps and duplicate numbers.',
    cta: { label: 'Use the GST invoice template', href: '/sales-invoice-templates/gst-tax-invoice' },
    icon: (
      <g {...S}>
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <path d="M7 9h2v6M13 9h3l-3 6h3" />
      </g>
    ),
  },
  {
    title: 'Bank Details on Invoices',
    where: 'app',
    text: 'Add your bank details once and they appear on your GST invoices, along with your business details, HSN codes and tax rates, so buyers know where to pay.',
    cta: { label: 'See a GST invoice layout', href: '/sales-invoice-templates/gst-tax-invoice' },
    icon: (
      <g {...S}>
        <path d="M3 9.5 12 4l9 5.5M4.5 10v8M9 10v8M15 10v8M19.5 10v8M3 20h18" />
      </g>
    ),
  },
  {
    title: 'Invoice Preview and Printing',
    where: 'app',
    text: 'Preview the sales invoice in the app before saving, so you can catch a wrong quantity, rate or buyer detail before the e-way bill step. Need an invoice from your computer? Use the free online invoice generator, with or without GST.',
    cta: { label: 'Free invoice generator', href: '/invoice-generator' },
    icon: (
      <g {...S}>
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="3" />
      </g>
    ),
  },
  {
    title: 'Bulk E-Way Bills',
    where: 'app',
    text: 'Many dispatches a day? Tick your saved invoices and their e-way bills are generated one after another, each with the same checks as a single bill and counted in your plan only when it succeeds. No upload file to prepare.',
    cta: { label: 'How bulk e-way bills work', href: '/bulk-eway-bill-generation' },
    icon: (
      <g {...S}>
        <rect x="7" y="3" width="13" height="13" rx="2" />
        <path d="M4 7v11a2 2 0 0 0 2 2h11" />
        <path d="M10.5 8h6M10.5 11.5h4" />
      </g>
    ),
  },
  {
    title: 'Business Productivity Dashboard',
    where: 'app',
    text: 'The dashboard shows your business name and GSTIN, total sales for the financial year, invoice and e-way bill counts, recent activity, and your plan with the days left.',
    cta: { label: 'See the app screens', href: '#screens' },
    icon: (
      <g {...S}>
        <path d="M4 20V11M10 20V5M16 20v-6M21 20H3" />
      </g>
    ),
  },
  {
    title: 'Secure Sign-in & API Login',
    where: 'app',
    text: 'Sign in with email or Google. Connect your e-way bill system API login once with in-app guidance; it is stored encrypted and used only for the bills you ask for. You can export your data at any time.',
    cta: { label: 'E-way bill API login setup', href: '/eway-bill-api-setup' },
    icon: (
      <g {...S}>
        <rect x="5" y="10.5" width="14" height="10" rx="2" />
        <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" />
      </g>
    ),
  },
  {
    title: 'Desktop and Mobile',
    where: 'app',
    text: 'Use E-Way Easy in any desktop browser at ewayeasy.in or in the Android app, with one account and the same data: make invoices at the desk and update the vehicle from the road. Help is available inside the app.',
    cta: { label: 'Get the Android app', href: '/download' },
    icon: (
      <g {...S}>
        <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
        <path d="M10.5 18.5h3" />
      </g>
    ),
  },
];

const TAG: Record<Where, { label: string; className: string }> = {
  app: { label: 'In the app', className: 'bg-brand-50 text-brand-700 ring-brand-500/20' },
  android: { label: 'Android app', className: 'bg-brand-50 text-brand-700 ring-brand-500/20' },
  web: { label: 'On this website', className: 'bg-amber-300/25 text-amber-600 ring-amber-500/30' },
};

function FeatureCard({ f, index }: { f: Feature; index: number }) {
  const id = `feature-${index}`;
  const tag = TAG[f.where];
  return (
    <article aria-labelledby={id} className="card group flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
            f.where !== 'web' ? 'bg-brand-700 text-white' : 'bg-amber-500 text-brand-950'
          }`}
          aria-hidden
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6">{f.icon}</svg>
        </span>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${tag.className}`}>{tag.label}</span>
      </div>
      <h3 id={id} className="mt-5 font-display text-lg font-semibold leading-snug text-ink">{f.title}</h3>
      <p className="mt-2 text-sm leading-6 text-ink-soft">{f.text}</p>
      <Link
        href={f.cta.href}
        className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand-700 hover:text-brand-800"
      >
        {f.cta.label}
        <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
      </Link>
    </article>
  );
}

export default function FeaturesPage() {
  const appCount = FEATURES.filter((f) => f.where !== 'web').length;
  return (
    <>
      <JsonLd data={softwareAppLd()} />
      <PageHeader
        eyebrow="Features"
        title="Everything E-Way Easy does — and what it doesn’t"
        description="From the sales invoice to a generated e-way bill in three steps, in your desktop browser or on your Android phone. Each feature is tagged: in the app (web and Android unless marked Android app), or free on this website."
        crumbs={[{ name: 'Features', href: '/features' }]}
      >
        <div className="flex flex-wrap gap-3">
          <SignInButton placement="features_hero" />
          <PlayLink placement="features_page" className="btn-ghost-dark">Android app</PlayLink>
          <a href="#all-features" className="btn-ghost-dark">See all features</a>
        </div>
      </PageHeader>

      {/* Workflow */}
      <section className="section" aria-labelledby="workflow">
        <div className="container">
          <div className="max-w-2xl">
            <p className="eyebrow">How it works</p>
            <h2 id="workflow" className="h2 mt-2">Invoice → Review EWB → Generated</h2>
            <p className="mt-4 text-ink-soft">
              The sales invoice is the starting point. Buyer, product, HSN and distance details flow into the e-way bill
              review screen, where you check everything before generation.
            </p>
          </div>
          <ol className="mt-10 grid gap-8 lg:grid-cols-3">
            {[
              { n: 1, t: 'Sales invoice', shot: 'invoice' as const, alt: 'E-Way Easy sales invoice screen with buyer GSTIN verified, address filled and a live invoice preview (sample data)' },
              { n: 2, t: 'Review e-way bill', shot: 'generate' as const, alt: 'E-Way Easy generate e-way bill screen with transport mode, vehicle, distance and the bill summary (sample data)' },
              { n: 3, t: 'Generated', shot: 'ewb-view' as const, alt: 'Generated e-way bill with its number, validity, Download PDF, Print and Share on WhatsApp (sample data)' },
            ].map((x) => (
              <li key={x.n}>
                <p className="mb-3 flex items-center gap-2 font-display font-semibold text-ink">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white" aria-hidden>{x.n}</span>
                  {x.t}
                </p>
                <ProductShot name={x.shot} alt={x.alt} sizes="(max-width: 1024px) 94vw, 400px" />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Feature grid */}
      <section id="all-features" className="section scroll-mt-20 bg-white" aria-labelledby="features-heading">
        <div className="container">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Features</p>
              <h2 id="features-heading" className="h2 mt-2">Built around the details you type every day</h2>
            </div>
            <ul className="flex flex-wrap gap-2 text-xs" aria-label="Legend">
              <li className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700 ring-1 ring-inset ring-brand-500/20">
                In the app · {appCount}
              </li>
              <li className="rounded-full bg-amber-300/25 px-3 py-1 font-semibold text-amber-600 ring-1 ring-inset ring-amber-500/30">
                On this website · {FEATURES.length - appCount}
              </li>
            </ul>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <FeatureCard key={f.title} f={f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Screens */}
      <section id="screens" className="section scroll-mt-20" aria-labelledby="screens-heading">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Real app screens</p>
            <h2 id="screens-heading" className="h2 mt-2">See it before you install</h2>
            <ul className="mt-6 space-y-4 text-ink-soft">
              <li className="flex gap-3">
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white" aria-hidden>1</span>
                <span>
                  <strong className="text-ink">Dashboard</strong> — business name and GSTIN, financial-year sales, invoice and
                  e-way bill counts, and recent activity.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white" aria-hidden>2</span>
                <span>
                  <strong className="text-ink">New invoice</strong> — saved seller details, buyer GSTIN with auto-fill, saved
                  buyers and products, and your invoice number series.
                </span>
              </li>
            </ul>
            <p className="mt-6 text-xs text-ink-faint">Real Android app screens · business details blurred. The same account works in the web app.</p>
            <p className="mt-3 text-sm text-ink-faint">
              {OFFER_TEXT.trial}, then plans from {FROM_PRICE} a month. No charge per e-way bill. See <a className="underline" href="/pricing">pricing</a>.
            </p>
          </div>
          <div className="relative mx-auto flex w-full max-w-md items-start justify-center gap-4 sm:gap-6">
            <div aria-hidden className="absolute inset-x-4 top-10 bottom-0 rounded-[3rem] bg-gradient-to-br from-amber-400/30 via-brand-400/25 to-transparent blur-2xl" />
            <ProductShot
              name="android-dashboard"
              alt="E-Way Easy Android app dashboard with total sales for the financial year, Create invoice, and invoice and e-way bill counts (business details blurred)"
              className="relative w-[210px]"
              caption={false}
            />
            <ProductShot
              name="android-invoice"
              alt="E-Way Easy Android app new invoice screen with the 3-step progress bar, seller details and buyer GSTIN auto-fill (business details blurred)"
              className="relative mt-12 hidden w-[210px] sm:block"
              caption={false}
            />
          </div>
        </div>
      </section>

      {/* Honest limits */}
      <section className="container pb-16 md:pb-20" aria-labelledby="limits">
        <div className="mx-auto max-w-3xl">
          <h2 id="limits" className="sr-only">What the app does not do</h2>
          <ComplianceNote title="Honest limits">
            <p>
              E-way bills are filed on the official NIC e-way bill system through an authorised GST Suvidha Provider (GSP),
              using your own e-way bill API login. E-Way Easy is not a government portal and is not affiliated with the
              Government of India, GSTN or NIC.
            </p>
            <p>
              Bulk file upload (Excel/JSON) and an iPhone app are not app features. E-invoices (IRN) are in the Android app
              only, one invoice at a time, and are filed on the official e-invoice system (IRP) through the same GSP. Invoices
              are not imported from other software; products can be imported from a CSV file in the Android app. Features can
              differ between app versions, so check the latest version on Google Play.
            </p>
            <p>
              Choosing between the app, the official portal and billing software? See the{' '}
              <Link href="/compare" className="font-medium text-brand-700 underline underline-offset-2">comparison</Link>.
            </p>
            <p>
              For the rules themselves, see the <Link href="/eway-bill-rules" className="font-medium text-brand-700 underline underline-offset-2">e-way bill rules</Link> and
              the <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline underline-offset-2">official e-way bill portal</a>.
            </p>
          </ComplianceNote>
        </div>
      </section>

      <div className="container pb-16 md:pb-24">
        <SignInCTA
          variant="banner"
          placement="features_footer"
          title="Try the 3-step flow today"
          text="Save your buyers and products once, then go from sales invoice to generated e-way bill in three steps, on desktop or Android."
          secondary={{ href: '/download', label: 'Get the Android app' }}
        />
      </div>
    </>
  );
}
