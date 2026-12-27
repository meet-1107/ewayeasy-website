import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import DownloadCTA from '@/components/DownloadCTA';
import PlayBadge from '@/components/PlayBadge';
import { SignupButton } from '@/components/Tracked';
import ComplianceNote from '@/components/ComplianceNote';
import JsonLd from '@/components/JsonLd';
import { SectionIntro, ReadingList, FaqList, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { StepList, CheckList } from '@/components/feature-pages/FeatureBlocks';
import { EINVOICE_PLAN, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees } from '@/lib/plans';
import { pageMeta, faqLd } from '@/lib/seo';

const PATH = '/einvoice-generation';

export const metadata = pageMeta({
  title: 'E-Invoice (IRN) Generation App: IRN, QR and E-Way Bill',
  description:
    'Generate the e-invoice (IRN) for B2B invoices, credit and debit notes on the web or Android, with the signed QR on the PDF and the e-way bill in the same step.',
  path: PATH,
});

const FAQ: Faq[] = [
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
    a: `There is no charge per e-invoice. The free month has ${TRIAL.limits.einvoice} e-invoices, and plans with e-invoices start at ${EINVOICE_PLAN.price} a month with ${EINVOICE_PLAN.count} a month. An e-way bill made in the same step counts as one e-way bill of the plan. If the portal refuses the e-invoice, it does not count.`,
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
    q: 'What if I tap Generate twice?',
    a: 'You get the same IRN back and it is not counted again. The portal allows one IRN per document number, and the app keeps track of the request.',
  },
];

export default function EinvoiceGenerationPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />
      <PageHeader
        eyebrow="New · Web and Android"
        title="E-invoice (IRN) on the web or your phone, with the e-way bill in the same step"
        description="Turn a saved B2B invoice into an e-invoice in EwayEasy. The IRN, Ack No. and signed QR code come back from the official e-invoice system and print on your invoice PDF. Add the e-way bill in the same step if the goods are moving."
        crumbs={[
          { name: 'Features', href: '/features' },
          { name: 'E-invoice generation', href: PATH },
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <SignupButton placement="einvoice_hero" label="Start on the web" className="btn-sand px-5 py-3" />
          <PlayBadge placement="einvoice-hero" />
          <a href="#steps" className="btn-ghost-dark">See the steps</a>
        </div>
      </PageHeader>

      <section className="section" aria-labelledby="what">
        <div className="container">
          <SectionIntro id="what" eyebrow="What you get" title="One tap from a saved invoice to its IRN">
            <p>
              An e-invoice is a B2B invoice reported to the official Invoice Registration Portal (IRP), which returns an
              Invoice Reference Number (IRN) and a signed QR code. EwayEasy sends the invoice you already saved, so nothing
              is typed twice.
            </p>
          </SectionIntro>
          <CheckList
            items={[
              {
                label: 'IRN, Ack No. and signed QR on the PDF',
                text: 'They show on the invoice in the app and print under the header of every copy you share or print.',
              },
              {
                label: 'E-way bill in the same step',
                text: 'Tick it when the goods move: the portal makes the e-way bill with the IRN, and it joins your e-way bills like any other.',
              },
              {
                label: 'Tax invoices, credit notes and debit notes',
                text: 'For B2B documents to GST-registered buyers. Additional charges such as freight go on as items with their SAC code.',
              },
              {
                label: 'Checked before it is sent',
                text: 'The app checks the invoice for details the portal would refuse, and asks for anything missing, before any call.',
              },
              {
                label: 'Counted only when the portal makes it',
                text: 'If the portal refuses, nothing is taken from your plan. A repeat request returns the same IRN and is not counted again.',
              },
              {
                label: 'One IRN per number',
                text: 'If the invoice number already has an IRN on the portal, made outside the app, the app says so and does not count it.',
              },
            ]}
          />
        </div>
      </section>

      <section id="steps" className="section scroll-mt-20 bg-white" aria-labelledby="steps-heading">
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
                text: (
                  <>
                    Open E-Invoice and turn it on for the GSTIN that is covered. Not sure if you are? Use the{' '}
                    <Link href="/tools/einvoice-applicability-checker" className={linkClass}>e-invoice applicability checker</Link>.
                  </>
                ),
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
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="rules">
        <div className="container max-w-3xl">
          <h2 id="rules" className="h2">Portal rules the app follows</h2>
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
              { href: '/einvoice-guide', label: 'E-invoice under GST', text: 'What an IRN and signed QR are, who needs them and how they work.' },
              { href: '/einvoice-api-login', label: 'E-invoice API login', text: 'When your e-way bill API login is enough, and how to make one if not.' },
              { href: '/blog/einvoice-vs-eway-bill', label: 'E-invoice vs e-way bill', text: 'When you need one, the other or both.' },
              { href: '/tools/einvoice-applicability-checker', label: 'E-invoice applicability checker', text: 'A free first check of whether e-invoicing applies to you.' },
            ]}
          />
        </div>
      </section>

      <FaqList id="faq" faq={FAQ} />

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
