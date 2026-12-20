import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import { SignupButton } from '@/components/Tracked';
import ComplianceNote from '@/components/ComplianceNote';
import DataTable from '@/components/DataTable';
import JsonLd from '@/components/JsonLd';
import { SectionIntro, ReadingList, FaqList, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { pageMeta, faqLd } from '@/lib/seo';
import { PRICING } from '@/lib/pricing';

// This page compares categories only: the third column is "billing or accounting software" in
// general, and no company or product is named. We hold no verified, dated data on any competitor's
// price, rating or features, so any named comparison must wait until that data exists, with its
// sources and the date it was checked shown on the page. Keep that column to "varies by product".

// 12 Dec 2026: updated for the web app and bulk generation; columns in the order portal, E-Way Easy, software.
// Before: "E-Way Bill App vs Portal vs Billing Software".
const PATH = '/compare';
const DESCRIPTION =
  'Compare the official e-way bill portal, E-Way Easy (web and Android) and full accounting software on cost, devices, invoices, bulk generation and setup.';

export const metadata = pageMeta({
  title: 'E-Way Bill Portal vs E-Way Easy vs Accounting Software',
  description: DESCRIPTION,
  path: PATH,
});

const CREDITS = PRICING.creditsPerEwayBill ?? 5;
const RUPEES = CREDITS * PRICING.rupeesPerCredit;
const VARIES = 'Varies by product';

const COMPARISON = [
  {
    label: 'Best for',
    cells: [
      'Anyone who wants to work directly on the government system, including high-volume filers using its bulk tool',
      'GST-registered businesses that want the invoice and e-way bill in one flow, on a computer or phone, paying per bill',
      'Businesses that want billing, accounts, inventory and reports in one system',
    ],
  },
  { label: 'Device', cells: ['Web browser', 'Web browser on any computer, and the Android app (one account)', VARIES] },
  {
    label: 'Creating the sales invoice',
    cells: ['No, you enter details from an invoice you already have', 'Yes, free, with a live preview', 'Yes, usually the main purpose'],
  },
  {
    label: 'E-way bill generation',
    cells: [
      'Yes, directly on the official system',
      'Yes, from the saved invoice, filed on the official NIC system through an authorised GSP with your own API login',
      VARIES,
    ],
  },
  {
    label: 'Bulk generation',
    cells: [
      'Yes: fill the official Excel template, convert it to JSON and upload it',
      'Yes: tick saved invoices; bills are generated one after the other, with no file upload',
      VARIES,
    ],
  },
  {
    label: 'Invoice from other software',
    cells: ['Enter the details, or use the bulk tool', 'Import the invoice PDF in the Android app and review it', VARIES],
  },
  {
    label: 'Part B, extend, cancel, consolidate',
    cells: ['Yes, on the portal', `Yes, on web and Android, ₹${RUPEES} per successful action`, VARIES],
  },
  {
    label: 'Cost',
    cells: [
      'No charge for using the official portal',
      `₹${RUPEES} per successful action (${CREDITS} credits); invoices free; no subscription`,
      'Varies, usually a plan or licence; check the vendor',
    ],
  },
  {
    label: 'Setup needed',
    cells: [
      'Register on the portal with your GSTIN and sign in with your portal login',
      'Sign up, add your GSTIN and create the e-way bill API login once per GSTIN, guided in the app',
      VARIES,
    ],
  },
  {
    label: 'Team logins',
    cells: ['Sub-users with limited roles', 'No: one sign-in per account', 'Often, depending on the plan'],
  },
];

const FAQ: Faq[] = [
  {
    q: 'Does the official e-way bill portal charge for use?',
    a: `There is no charge for using the official portal at ewaybillgst.gov.in. E-Way Easy is a separate private app, and it charges ${CREDITS} credits (₹${RUPEES}) for each e-way bill action that succeeds.`,
  },
  {
    q: 'Does E-Way Easy replace the official e-way bill portal?',
    a: 'No. E-Way Easy files on the official NIC e-way bill system through an authorised GST Suvidha Provider (GSP), using your own e-way bill API login, and the e-way bill number comes from that system. It is independent and not affiliated with the Government of India, GSTN or NIC.',
  },
  {
    q: 'Can E-Way Easy generate e-way bills in bulk?',
    a: 'Yes, from invoices saved in E-Way Easy, on the web and in the Android app. Tick the invoices and their e-way bills are generated one after the other, each charged only if it is generated. It does not take Excel or JSON files; for data exported from an ERP, the official bulk tool is the better route.',
  },
  {
    q: 'Do I need billing software if I use E-Way Easy?',
    a: 'Not to create the invoice for a dispatch, because E-Way Easy makes the GST invoice as part of the e-way bill flow. It is not accounting software, though. If you need full accounts, keep your billing software and import its invoice PDFs in the Android app, reviewing the details before you generate.',
  },
];

export default function ComparePage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />
      <PageHeader
        eyebrow="Compare"
        title="Official Portal, E-Way Easy or Accounting Software: Which Fits?"
        description="Three ways to handle e-way bills, what each one does, what it costs and when it is the wrong choice."
        crumbs={[{ name: 'Compare', href: PATH }]}
      />

      <section className="section" aria-labelledby="quick-answer">
        <div className="container">
          <div className="max-w-3xl">
            <h2 id="quick-answer" className="h2">Quick answer</h2>
            <p className="mt-4 text-lg leading-8 text-ink-soft">
              Use the official portal if you want to work directly on the government system at no charge, or upload large
              files from an ERP with its bulk tool. Use E-Way Easy if you want to make the invoice and generate the e-way bill
              from it, one at a time or in bulk, on a computer or Android phone, at ₹{RUPEES} per successful action with no
              subscription. Use full accounting software if you need invoicing, accounts and inventory in one system; how it
              handles e-way bills varies by product, so check with the vendor.
            </p>
          </div>

          <h2 id="comparison" className="h2 mb-8 mt-12">Side-by-side comparison</h2>
          <DataTable
            caption="The official e-way bill portal compared with E-Way Easy and full accounting software"
            columns={['What to compare', 'Official e-way bill portal (ewaybillgst.gov.in)', 'E-Way Easy (web + Android)', 'Full accounting software']}
            rows={COMPARISON}
            width="wide"
          />
          <p className="mt-4 max-w-3xl text-sm text-ink-faint">
            The last column describes a category, not any one product. Portal features and rules can change, so confirm them on
            the{' '}
            <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
              official e-way bill portal
            </a>.
          </p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="when-fits">
        <div className="container">
          <SectionIntro id="when-fits" eyebrow="Honest advice" title="When each one fits" />
          <div className="prose-content mt-8 max-w-3xl">
            <h3>The official portal fits when</h3>
            <ul>
              <li>You are comfortable entering details yourself and only occasionally need an e-way bill.</li>
              <li>You file high volumes and can prepare data for the <Link href="/bulk-eway-bill-generation">official bulk generation tool</Link>.</li>
              <li>You want to work on the government system directly, with nothing in between.</li>
            </ul>

            <h3>E-Way Easy fits when</h3>
            <ul>
              <li>You want the invoice and e-way bill in one flow, so nothing is typed twice.</li>
              <li>You dispatch several invoices a day and want their e-way bills <Link href="/bulk-eway-bill-generation">in bulk without a file upload</Link>.</li>
              <li>You work at a desk and on the road: the web app and Android app share one account.</li>
              <li>You prefer paying per successful bill to a yearly plan.</li>
            </ul>

            <h3>Billing or accounting software fits when</h3>
            <ul>
              <li>You need full accounts, reports and inventory in one place.</li>
              <li>Several staff work on the same books. Check how e-way bills are handled and what the plan costs before you buy.</li>
            </ul>

            <h3>E-Way Easy is not the right choice when</h3>
            <ul>
              <li>Your invoices are made in an ERP and you need to upload them in large files or by integration.</li>
              <li>Your team needs multi-user accounts with separate logins.</li>
              <li>You need full accounting, not just invoices and e-way bills.</li>
              <li>You need e-invoices in bulk or from the web: E-Way Easy makes them one invoice at a time in the Android app.</li>
              <li>You need a native iPhone app (the web app works in any browser).</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="read-next">
        <div className="container">
          <SectionIntro id="read-next" eyebrow="Read next" title="Related pages" />
          <ReadingList
            items={[
              {
                href: '/pricing',
                label: 'E-Way Easy pricing',
                text: 'Credit packs, what each action costs, and when credits are refunded.',
              },
              {
                href: '/invoice-pdf-to-eway-bill',
                label: 'Invoice PDF to e-way bill',
                text: 'How PDF import works, and what to check before you generate.',
              },
              {
                href: '/bulk-eway-bill-generation',
                label: 'Bulk e-way bill generation',
                text: 'Bulk from saved invoices in E-Way Easy, and the official Excel → JSON tool.',
              },
              {
                href: '/eway-bill-api-setup',
                label: 'E-way bill API login setup',
                text: 'The one-time setup that connects the app to your API login.',
              },
            ]}
          />
          <div className="mx-auto mt-12 max-w-3xl">
            <ComplianceNote title="Not a government service">
              <p>
                E-Way Easy is independent and not affiliated with the Government of India, GSTN or NIC. The e-way bill number is
                issued by the official e-way bill system, and you remain responsible for the accuracy of what you file.
              </p>
            </ComplianceNote>
          </div>
        </div>
      </section>

      <FaqList id="faq" faq={FAQ} />

      <div className="container py-16">
        <div className="relative overflow-hidden rounded-4xl bg-brand-700 p-8 text-white shadow-lift md:p-12">
          <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-60" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="font-display text-3xl font-bold leading-tight">Try E-Way Easy on your next dispatch</h2>
              <p className="mt-3 max-w-xl text-brand-50/90">Invoices are free. {CREDITS} credits (₹{RUPEES}) per e-way bill action, charged only when it succeeds.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <SignupButton placement="compare_final" label="Start Generating Free" className="btn-sand px-6 py-3.5 text-base" />
              <div className="rounded-xl bg-white p-2"><PlayBadge placement="compare-final" /></div>
            </div>
          </div>
        </div>
      </div>
      <div className="container pb-20"><LinkHub current={PATH} /></div>
    </>
  );
}
