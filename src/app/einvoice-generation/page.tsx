import Link from 'next/link';
import DownloadCTA from '@/components/DownloadCTA';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductHero from '@/components/ProductHero';
import ProductShot from '@/components/ProductShot';
import WorkflowStrip, { type FlowStep } from '@/components/WorkflowStrip';
import { SignupButton } from '@/components/Tracked';
import ComplianceNote from '@/components/ComplianceNote';
import JsonLd from '@/components/JsonLd';
import DataTable from '@/components/DataTable';
import { SectionIntro, ReadingList, FaqList, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { StepList, CheckList } from '@/components/feature-pages/FeatureBlocks';
import { EINVOICE_PLAN, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees } from '@/lib/plans';
import { pageMeta, faqLd } from '@/lib/seo';

// Product page for "e-invoice software" and "e-invoice generator". The rules in full are in /einvoice-guide, and who must
// comply is in /tools/einvoice-applicability-checker: this page shows how the work is done in EwayEasy. Every claim about
// the app was checked in its code (lib/einvoice.ts and the server's einvoice route) on 30 Dec 2026.
const PATH = '/einvoice-generation';

export const metadata = pageMeta({
  title: 'E-Invoice Software & Generator App: IRN, QR & E-Way Bill',
  description:
    'Generate e-invoices from your saved GST invoices. Get the IRN, signed QR code and Ack No. on the PDF, with the e-way bill in the same step. Web and Android.',
  path: PATH,
  image: '/images/product/einvoice-1600.webp',
});

const FLOW: FlowStep[] = [
  { by: 'You', title: 'Saved GST invoice', text: 'Make the invoice as always, or open one you saved. Nothing is typed a second time.' },
  { by: 'EwayEasy', title: 'Checked first', text: 'The number, GSTINs, HSN and SAC codes and values are checked before anything is sent.' },
  { by: 'Official system', title: 'Registered on the IRP', text: 'The Invoice Registration Portal validates the invoice and registers it under your GSTIN.' },
  { by: 'Official system', title: 'IRN and signed QR', text: 'The portal returns the IRN, Ack No., Ack date and the signed QR code.' },
  { by: 'EwayEasy', title: 'PDF to share', text: 'They print on your invoice PDF. The e-way bill is there too, if you asked for it.' },
];

const CHECKED: { label: string; text: string }[] = [
  { label: 'Invoice number', text: 'Up to 16 letters, digits, / and -, and not starting with 0, / or -. The portal refuses anything else.' },
  { label: 'Buyer’s GSTIN', text: 'It must be there, be valid, and not be your own. A sale to a consumer has no e-invoice.' },
  { label: 'HSN and SAC codes', text: 'Every item needs its HSN code: at least 6 digits if your turnover was above ₹5 crore last year, otherwise at least 4. Freight or packing needs a SAC code; the app asks for a missing one.' },
  { label: 'Credit and debit notes', text: 'If the note names the original invoice, its date must be there as well.' },
  { label: 'E-way bill details', text: 'If you want the e-way bill too, the vehicle number or transporter ID must be filled in.' },
  { label: 'One IRN per number', text: 'A number that already has an IRN, or whose IRN was cancelled, is stopped with the reason.' },
];

const FIXES: { problem: string; why: string; fix: React.ReactNode }[] = [
  {
    problem: 'The API login is not accepted',
    why: 'The GST portal login was typed, or the API user was made for other software.',
    fix: <>Use the API login made for our GSP. If the e-invoice portal refuses it, make a new one with the <Link href="/einvoice-api-login" className={linkClass}>API login steps</Link>.</>,
  },
  {
    problem: 'The invoice number already has an IRN',
    why: 'It was registered before, perhaps from other software or on the portal.',
    fix: 'Check the IRN shown in the message. If that is the same sale, use it. If it is another sale, give this invoice its own number.',
  },
  {
    problem: 'The IRN of this number was cancelled',
    why: 'The portal never registers a cancelled number again.',
    fix: 'Give the corrected invoice a new number, then generate.',
  },
  {
    problem: 'The buyer has no GSTIN, or a wrong one',
    why: 'E-invoices are for registered buyers. One wrong character makes a GSTIN invalid.',
    fix: <>Check it with the <Link href="/tools/gstin-validator" className={linkClass}>GSTIN validator</Link> and ask the buyer for the registration certificate.</>,
  },
  {
    problem: 'An additional charge has no SAC code',
    why: 'On an e-invoice, freight, packing or loading is an item with its own code.',
    fix: 'Enter the SAC code when the app asks. It is saved on the invoice.',
  },
  {
    problem: 'The IRN cannot be cancelled',
    why: 'More than 24 hours have passed, or an e-way bill made with the IRN is still active.',
    fix: <>Cancel the <Link href="/eway-bill-cancellation" className={linkClass}>e-way bill</Link> first. After 24 hours, issue a credit note against the invoice.</>,
  },
];

const COMPARE: { label: string; cells: string[] }[] = [
  { label: 'Works from', cells: ['Details you enter, or a file you prepare', 'The GST invoice saved in EwayEasy', 'The sales voucher in your books'] },
  { label: 'E-way bill with it', cells: ['Yes', 'Yes, in the same step or later', 'Usually; check the product'] },
  { label: 'Many e-invoices at once', cells: ['Yes, with the bulk tool and a file upload', 'No, one invoice at a time', 'Often; check the product and plan'] },
  { label: 'Works on a phone', cells: ['Made for a computer', 'Yes, Android app and any browser', 'Varies'] },
  { label: 'Your own invoice design', cells: ['The portal’s print format', 'Yes, IRN and QR print on your invoice PDF', 'Yes, usually'] },
  { label: 'Full accounting', cells: ['No', 'No: invoices, ledgers, cash and bank entries, no double-entry books', 'Yes'] },
  { label: 'Cost', cells: ['No charge', `Free for 1 month, then from ${EINVOICE_PLAN.price} a month`, 'A licence or plan; ask the vendor'] },
];

const FAQ: Faq[] = [
  {
    q: 'What is e-invoice software?',
    a: 'It is billing software that reports your B2B invoice to the official Invoice Registration Portal (IRP) and brings back the IRN and signed QR code. The software does not create a government invoice, and the portal does not make your invoice for you: you make it, the portal registers it.',
  },
  {
    q: 'Who has to generate e-invoices?',
    a: 'GST-registered businesses whose aggregate turnover exceeded ₹5 crore in any financial year from 2017-18, for B2B invoices, credit notes and debit notes, unless an exemption applies. Check with the free e-invoice applicability checker and confirm against the latest notification.',
  },
  {
    q: 'Do I need a new API login for e-invoices?',
    a: 'Usually not. If your e-way bill API login was made for our GSP, EwayEasy uses it for e-invoices too. The app checks it once with the e-invoice portal and asks for a separate e-invoice API login only if that portal does not accept it.',
  },
  {
    q: 'What does an e-invoice cost?',
    a: `There is no charge per e-invoice. The free month has ${TRIAL.limits.einvoice} e-invoices, and plans with e-invoices start at ${EINVOICE_PLAN.price} a month with ${EINVOICE_PLAN.count} a month. An e-way bill made in the same step counts as one e-way bill of the plan. If the portal refuses the invoice, nothing is counted.`,
  },
  {
    q: 'Can I cancel an e-invoice?',
    a: 'Yes, within 24 hours of the IRN, as the portal allows. If an e-way bill was made with it, cancel the e-way bill first. The portal never gives a cancelled invoice number another IRN, so reissue the invoice under a new number. After 24 hours, issue a credit note instead.',
  },
  {
    q: 'Can I make e-invoices on a computer?',
    a: 'Yes. Sign in at ewayeasy.in in any browser and open E-Invoice. The web app and the Android app share one account, so an invoice made at the desk can also get its IRN from your phone.',
  },
  {
    q: 'Can I generate e-invoices in bulk?',
    a: 'Not in EwayEasy: it makes them one invoice at a time. If you register hundreds of invoices a day, the bulk tool of the official e-invoice portal or an ERP connection suits you better. E-way bills can be made in bulk from saved invoices.',
  },
  {
    q: 'What if I tap Generate twice, or the internet drops?',
    a: 'Tap Generate again. You get the same IRN back and it is not counted twice. The portal allows one IRN per document number, and the app keeps track of the request.',
  },
];

export default function EinvoiceGenerationPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />
      <ProductHero
        crumbs={[{ name: 'Features', href: '/features' }, { name: 'E-invoice software', href: PATH }]}
        eyebrow={`Web + Android · ${OFFER_TEXT.trial}`}
        title="E-Invoice Generation App: IRN and QR Code from Your GST Invoice"
        intro={
          <p>
            Turn a saved B2B invoice into an e-invoice. The IRN, Ack No. and signed QR code come back from the official system and
            print on your invoice. Add the e-way bill in the same step if the goods are moving.
          </p>
        }
        actions={
          <>
            <SignupButton placement="einvoice_hero" label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
            <Link href="/tools/einvoice-applicability-checker" className="btn-ghost-dark px-5 py-3.5">Do I need e-invoices?</Link>
          </>
        }
        note={<>{TRIAL.limits.einvoice} e-invoices in the free month · {OFFER_TEXT.noCard}</>}
        visual={
          <ProductShot
            name="einvoice"
            priority
            dark
            sizes="(min-width: 1200px) 620px, (min-width: 1024px) 52vw, 100vw"
            alt="Top of a tax invoice PDF made in EwayEasy with the e-invoice QR code, IRN, Ack No. and Ack date above the buyer’s details and three product lines (sample data)"
          />
        }
      />

      <section id="how-it-works" className="section scroll-mt-20" aria-labelledby="flow">
        <div className="container">
          <SectionIntro id="flow" eyebrow="How it works" title="From a GST invoice to its IRN and QR code">
            <p>
              An e-invoice is your own B2B invoice, reported to the official Invoice Registration Portal (IRP). The portal registers
              it and returns a unique Invoice Reference Number (IRN) and a signed QR code. In EwayEasy you make the invoice once and
              tap Generate e-invoice.
            </p>
          </SectionIntro>
          <WorkflowStrip className="mt-10" label="How an e-invoice is made in EwayEasy" steps={FLOW} />
          <p className="mt-6 max-w-3xl text-sm text-ink-soft">
            Your part is the first box. The invoice stays yours to get right: the portal checks the format, not whether the HSN code
            or the tax rate suits your goods.
          </p>
        </div>
      </section>

      <section id="applies" className="section scroll-mt-20 bg-white" aria-labelledby="who">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">Who should use this</p>
            <h2 id="who" className="h2 mt-2">First check whether e-invoicing applies to you</h2>
            <p className="mt-4 text-ink-soft">
              E-invoicing applies when your aggregate turnover crossed ₹5 crore in any financial year from 2017-18 and you sell to
              GST-registered buyers or export. Turnover is counted for all GSTINs under one PAN. Some businesses, such as banks,
              insurers and goods transport agencies, are exempt.
            </p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-l-4 border-brand-600 bg-brand-50 p-5">
                <dt className="font-display text-lg font-bold text-ink">More than ₹5 crore</dt>
                <dd className="mt-1 text-sm leading-6 text-ink-soft">E-invoices are mandatory for B2B sales, since 1 August 2023 (Notification 10/2023 – Central Tax).</dd>
              </div>
              <div className="rounded-2xl border-l-4 border-amber-500 bg-amber-50 p-5">
                <dt className="font-display text-lg font-bold text-ink">₹10 crore or more</dt>
                <dd className="mt-1 text-sm leading-6 text-ink-soft">Report each invoice within 30 days of its date, since 1 April 2025. After that the portal refuses it.</dd>
              </div>
            </dl>
            <p className="mt-4 rounded-2xl border border-brand-900/10 bg-cream p-5 text-sm leading-6 text-ink-soft">
              <strong className="text-ink">New from 1 January 2027:</strong> covered businesses must also report the invoices they
              issue to themselves for reverse-charge purchases from unregistered persons and for import of services (Notification
              04/2026 – Central Tax). EwayEasy makes e-invoices for sales only, so plan these with your accountant.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-900/10 bg-cream p-5">
                <h3 className="font-semibold text-ink">A good fit</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-ink-soft">
                  <li>Wholesalers and manufacturers billing registered buyers</li>
                  <li>Dispatches that need the e-way bill as well</li>
                  <li>A few to a few dozen e-invoices a day</li>
                  <li>Owners who work from the shop and the road</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-brand-900/10 bg-cream p-5">
                <h3 className="font-semibold text-ink">Not the right tool</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-ink-soft">
                  <li>Sales only to consumers: no IRN is needed</li>
                  <li>Export invoices: not supported in EwayEasy yet</li>
                  <li>Hundreds of invoices a day from an ERP</li>
                  <li>Teams that need a separate login for each person</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="rounded-4xl bg-brand-700 p-7 text-white md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">Free check, no sign-up</p>
            <h3 className="mt-2 font-display text-2xl font-bold">Is e-invoicing mandatory for you?</h3>
            <p className="mt-3 text-brand-50/90">
              Answer a few questions on turnover, business type and buyers. You get a first answer with the reason behind it.
            </p>
            <Link href="/tools/einvoice-applicability-checker" className="btn-sand mt-6 px-5 py-3">Check applicability</Link>
            <p className="mt-5 text-sm text-brand-50/85">
              The rule in full, with exemptions and an example, is in the{' '}
              <Link href="/einvoice-guide#who-must-issue-e-invoices" className="font-semibold text-sand underline underline-offset-2">e-invoice guide</Link>.
            </p>
          </div>
        </div>
      </section>

      <section id="steps" className="section scroll-mt-20" aria-labelledby="steps-heading">
        <div className="container">
          <SectionIntro id="steps-heading" eyebrow="Setup" title="Turn it on once, then generate from any saved invoice">
            <p>Setup is a one-time step per GSTIN. Most users who already file e-way bills in EwayEasy need nothing new.</p>
          </SectionIntro>
          <StepList
            steps={[
              {
                title: 'Open EwayEasy',
                text: 'Sign in at ewayeasy.in in any browser, or install the latest version of the Android app from Google Play.',
              },
              {
                title: 'Switch e-invoice on for your GSTIN',
                text: 'Open E-Invoice and turn it on for the GSTIN that is covered. For everyone else the invoice screens stay as they are.',
              },
              {
                title: 'Use your e-way bill API login',
                text: (
                  <>
                    Your e-way bill API login made for our GSP usually works for e-invoices too, and the app checks it once.
                    Only if the e-invoice portal refuses it, create an e-invoice API login with the{' '}
                    <Link href="/einvoice-api-login" className={linkClass}>step-by-step guide</Link>.
                  </>
                ),
              },
              {
                title: 'Generate e-invoice',
                text: 'Open a saved B2B tax invoice, credit note or debit note and choose Generate e-invoice, with or without the e-way bill. Share the PDF with the IRN and QR.',
              },
            ]}
          />
        </div>
      </section>

      <section id="checks" className="section scroll-mt-20 bg-white" aria-labelledby="checks-h">
        <div className="container">
          <SectionIntro id="checks-h" eyebrow="Before it is sent" title="What EwayEasy checks before the portal does">
            <p>
              A refused invoice costs time while the truck waits. EwayEasy looks for these points first and tells you what to correct.
              If the portal still refuses, nothing is taken from your plan.
            </p>
          </SectionIntro>
          <CheckList items={CHECKED} />
        </div>
      </section>

      <section id="problems" className="section scroll-mt-20" aria-labelledby="problems-h">
        <div className="container">
          <SectionIntro id="problems-h" eyebrow="When it does not go through" title="Common e-invoice problems and how to fix them">
            <p>Most refusals come from the login, the invoice number or a missing code. Find yours and correct that one point.</p>
          </SectionIntro>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-900/10 bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">E-invoice problems, their cause and the fix</caption>
              <thead className="bg-brand-700 text-white">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Problem</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Why it happens</th>
                  <th scope="col" className="px-5 py-3 font-semibold">What to do</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-900/10">
                {FIXES.map((r) => (
                  <tr key={r.problem} className="align-top">
                    <th scope="row" className="w-1/4 px-5 py-3.5 font-semibold text-ink">{r.problem}</th>
                    <td className="px-5 py-3.5 text-ink-soft">{r.why}</td>
                    <td className="px-5 py-3.5 text-ink-soft">{r.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="compare" className="section scroll-mt-20 bg-white" aria-labelledby="compare-h">
        <div className="container">
          <SectionIntro id="compare-h" eyebrow="Honest comparison" title="E-invoice software or the official portal?">
            <p>
              The official portal is free and does the job for a few invoices a month. Software saves the second typing when you make
              your invoices in it anyway. Accounting software makes sense when it already holds your full books.
            </p>
          </SectionIntro>
          <div className="mt-8">
            <DataTable
              caption="The official e-invoice portal compared with EwayEasy and accounting software"
              columns={['What to compare', 'Official e-invoice portal', 'EwayEasy', 'Accounting software']}
              rows={COMPARE}
              width="wide"
            />
          </div>
          <p className="mt-4 max-w-3xl text-sm text-ink-faint">
            The last column describes a category, not one product. The portal is at{' '}
            <a href="https://einvoice1.gst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>einvoice1.gst.gov.in</a>;
            its tools can change.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="price">
        <div className="container max-w-4xl">
          <SectionIntro id="price" eyebrow="Pricing" title="Plans with e-invoices">
            <p>
              {OFFER_TEXT.trial}, with {TRIAL.limits.einvoice} e-invoices. After that, e-invoices are part of these plans, with no charge
              per invoice. See <Link href="/pricing" className={linkClass}>pricing</Link> for everything in each plan.
            </p>
          </SectionIntro>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-900/10 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-50 text-ink">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Plan</th>
                  <th scope="col" className="px-5 py-3 font-semibold">E-invoices a month</th>
                  <th scope="col" className="px-5 py-3 font-semibold">E-way bills a month</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Price a month</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-900/10 text-ink-soft">
                {PLANS.filter((plan) => plan.limits.einvoice !== 0).map((plan) => (
                  <tr key={plan.id}>
                    <th scope="row" className="px-5 py-3 font-semibold text-ink">{plan.name}</th>
                    <td className="px-5 py-3">{plan.limits.einvoice}</td>
                    <td className="px-5 py-3">{plan.limits.ewb}</td>
                    <td className="px-5 py-3">{planRupees(plan.prices.month)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <SignupButton placement="einvoice_pricing" label="Start on the web" className="btn-green px-5 py-3" />
            <PlayBadge placement="einvoice-pricing" />
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="rules">
        <div className="container max-w-3xl">
          <h2 id="rules" className="h2">Portal rules to remember</h2>
          <ul className="mt-6 space-y-3 text-ink-soft">
            {[
              'An IRN can be cancelled only within 24 hours. After that, correct the invoice with a credit note.',
              'If an e-way bill was made with the IRN, cancel the e-way bill first, then the e-invoice.',
              'A cancelled invoice number never gets an IRN again: reissue the invoice under a new number.',
              'Each document number gets one IRN per GSTIN and document type.',
              'Businesses with aggregate turnover of ₹10 crore or more must report an invoice to the IRP within 30 days of its date.',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white">✓</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-soft">
            The full picture, from who needs it to common mistakes, is in the <Link href="/einvoice-guide" className={linkClass}>e-invoice guide</Link>.
          </p>
        </div>
      </section>

      <section className="container py-12" aria-labelledby="independence">
        <div className="mx-auto max-w-3xl">
          <h2 id="independence" className="sr-only">Independence disclaimer</h2>
          <ComplianceNote title="EwayEasy is independent">
            <p>
              E-invoices are filed on the official e-invoice system (IRP) through an authorised GST Suvidha Provider (GSP),
              using your own API login. EwayEasy is a private app, not an IRP or a government portal, and is not affiliated
              with the Government of India, GSTN or NIC.
            </p>
            <p>
              You can always use the{' '}
              <a href="https://einvoice1.gst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                official e-invoice portal
              </a>{' '}
              directly. You are responsible for the accuracy of what you file. Also read our{' '}
              <Link href="/disclaimer" className={linkClass}>disclaimer</Link>.
            </p>
          </ComplianceNote>
        </div>
      </section>

      <section className="section pt-0" aria-labelledby="read-next">
        <div className="container">
          <SectionIntro id="read-next" eyebrow="Read next" title="More on e-invoices" />
          <ReadingList
            items={[
              { href: '/blog/einvoice-vs-gst-invoice', label: 'E-invoice vs GST invoice', text: 'The same bill before and after it is registered, side by side.' },
              { href: '/blog/irn-and-einvoice-qr-code', label: 'IRN and QR code explained', text: 'What they contain, and how to check an invoice you received.' },
              { href: '/blog/einvoice-cancellation', label: 'Cancel an e-invoice', text: 'What is possible within 24 hours, and what to do after.' },
              { href: '/blog/einvoice-vs-eway-bill', label: 'E-invoice vs e-way bill', text: 'When you need one, the other or both.' },
            ]}
          />
        </div>
      </section>

      <FaqList id="faq" faq={FAQ} />

      <section className="section pb-0">
        <div className="container"><LinkHub current={PATH} /></div>
      </section>

      <div className="container py-16 md:py-24">
        <DownloadCTA
          placement="einvoice-footer"
          title="E-invoice and e-way bill from one invoice"
          text="Switch e-invoice on for your GSTIN and generate the IRN from any saved B2B invoice, on your Android phone or at ewayeasy.in."
        />
      </div>
    </>
  );
}
