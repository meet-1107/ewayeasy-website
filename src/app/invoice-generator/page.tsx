import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import ComplianceNote from '@/components/ComplianceNote';
import DataTable from '@/components/DataTable';
import InvoiceGeneratorSwitch from '@/components/InvoiceGeneratorSwitch';
import JsonLd from '@/components/JsonLd';
import PlayBadge from '@/components/PlayBadge';
import SignInCTA, { SignInButton } from '@/components/SignInCTA';
import { EWB_PLAN, FROM_PRICE, OFFER_TEXT } from '@/lib/offer';
import { CheckList, StepList } from '@/components/feature-pages/FeatureBlocks';
import ProductShot from '@/components/ProductShot';
import { FaqList, ReadingList, SectionIntro, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { LANG_TAG } from '@/lib/locale';
import { absoluteUrl, faqLd, pageMeta } from '@/lib/seo';
import { INVOICE_PHOTOS } from '@/lib/industry-photos';

// The free tool stays on top; the text below answers what people search for around it (owner's plan, 30 Dec 2026).
const PATH = '/invoice-generator';
const TITLE = 'Free Online Invoice Generator India: GST & Non-GST PDF';
const DESCRIPTION =
  'Make GST or non-GST invoices online for free. Add products, calculate GST, choose a design, add a UPI QR and download the PDF without signing up.';

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const STEPS = [
  {
    title: 'Choose With GST or Without GST',
    text: 'With GST makes a tax invoice with GSTIN, HSN codes, place of supply and tax columns. Without GST makes a simple bill with no tax columns. Then pick a design.',
  },
  {
    title: 'Fill in the buyer and the items',
    text: 'Add your business, the buyer, and each item with its quantity, rate and GST rate. Tax, total and the amount in words change as you type.',
  },
  {
    title: 'Check the preview, then download',
    text: 'The preview shows the page as it will print. Download the PDF, print it on A4 or a thermal roll, or share it on WhatsApp.',
  },
];

const GST_FIELDS = [
  'Your business name, address and GSTIN',
  'Invoice number and date',
  'Buyer’s name, address and GSTIN, if registered',
  'Ship-to address, when it is different',
  'Place of supply, with the state',
  'HSN or SAC code of each item',
  'Quantity, unit, rate and discount',
  'Taxable value, GST rate and tax amount',
];
const PLAIN_FIELDS = [
  'Your shop or business name and address',
  'Bill number and date',
  'Customer’s name and phone number',
  'Items with quantity and rate',
  'Discount and other charges',
  'Total, in figures and in words',
  'UPI QR code or bank details for payment',
];

const GST_EXAMPLE = [
  { label: 'Goods value', cells: ['20 pieces × ₹500 = ₹10,000', '20 pieces × ₹500 = ₹10,000'] },
  { label: 'Seller and place of supply', cells: ['Both in Gujarat', 'Gujarat to Maharashtra'] },
  { label: 'Tax at 18%', cells: ['CGST 9% ₹900 + SGST 9% ₹900', 'IGST 18% ₹1,800'] },
  { label: 'Invoice total', cells: ['₹11,800', '₹11,800'] },
];

const DESIGNS = [
  { label: 'Classic or Modern', cells: ['Any business, a clean everyday invoice'] },
  { label: 'Trade or Wholesale', cells: ['Goods with many lines: every column is boxed, like a printed bill book'] },
  { label: 'Compact', cells: ['Long lists that should stay on one page'] },
  { label: 'Letterhead or Service', cells: ['Professionals and service firms, with the name in the centre'] },
  { label: 'Bold', cells: ['Shops that want their own colour to stand out'] },
];

const CHECKS = [
  { label: 'Place of supply', text: 'It decides between CGST + SGST and IGST. For goods you send, it is normally the state where the delivery ends. If the goods go elsewhere on your buyer’s instruction, it stays the state of the buyer you bill.' },
  { label: 'Buyer’s GSTIN', text: <>One wrong letter and the buyer cannot claim the tax. Check it with the <Link href="/tools/gstin-validator" className={linkClass}>GSTIN validator</Link>.</> },
  { label: 'HSN code and GST rate', text: <>Rates change, and the same item can have two codes. Look it up in the <Link href="/tools/hsn-code-lookup" className={linkClass}>HSN code list</Link>.</> },
  { label: 'Invoice number', text: 'No longer than 16 characters, and never used twice in the same financial year.' },
  { label: 'UPI QR', text: 'Scan it once with your own phone before the first invoice goes out. The money goes to the UPI ID you typed.' },
  { label: 'Page end', text: 'If the preview says the invoice runs on to a second page, try the Compact design or shorter item details.' },
];

const FAQ: Faq[] = [
  {
    q: 'Is this invoice generator really free?',
    a: 'Yes. Making, downloading and printing invoices on this page is free, with no watermark and no limit on the number of invoices.',
  },
  {
    q: 'Do I need to sign up?',
    a: 'No. Open the page, fill in the invoice and download the PDF. You sign in only if you want to keep your invoices in an account or make an e-way bill or e-invoice from them.',
  },
  {
    q: 'Can I make an invoice without GST?',
    a: 'Yes. Choose Without GST for a simple bill with no tax columns. It suits sellers who are not registered under GST. Composition dealers and sellers of exempt goods issue a bill of supply, which also carries no GST.',
  },
  {
    q: 'Can I download the invoice as a PDF and print it on A4?',
    a: 'Yes. The PDF is made for A4, and you can also choose A5, Letter or Legal. For a shop counter there is a receipt for 58 mm and 80 mm thermal printers. The preview shows where each page ends before you print.',
  },
  {
    q: 'Can I add a UPI QR code to the invoice?',
    a: 'Yes. Type your UPI ID and a QR code prints on the invoice. You can put the invoice total in the code, so the buyer does not type it, or leave the amount open. The payment goes straight to your UPI ID; EwayEasy does not handle it.',
  },
  {
    q: 'Is my invoice data uploaded anywhere?',
    a: 'No. The invoice is filled in and turned into a PDF inside your browser. Drafts, saved products and your invoice number series stay in this browser on your device. They are sent to EwayEasy only if you tap Save & generate e-way bill and sign in.',
  },
  {
    q: 'Can I generate an e-way bill from this invoice?',
    a: `Yes, after you sign in. Tap Save & generate e-way bill and this invoice opens in your EwayEasy account, with nothing typed again. Add the vehicle, check the distance and generate. The first month is free, with ${OFFER_TEXT.trialHas}.`,
  },
  {
    q: 'Can I create an e-invoice (IRN) here?',
    a: 'Not on this free page. It makes the invoice document, not the IRN. If e-invoicing applies to you, sign in to EwayEasy and generate the IRN and signed QR from the saved invoice, or use the government’s e-invoice portal.',
  },
  {
    q: 'Can the buyer’s name and address fill in from their GSTIN?',
    a: 'Not on this free page, which works without any GST connection. After you sign in to EwayEasy, typing the buyer’s GSTIN fills their registered name, address and state.',
  },
  {
    q: 'Is an invoice made here automatically GST compliant?',
    a: 'No tool can promise that. The GST layout has the fields Rule 46 of the CGST Rules asks for, and the sums are worked out for you. Whether the invoice is right depends on what you enter: the GSTIN, HSN code, rate and place of supply.',
  },
  {
    q: 'Can I download the invoice in Excel?',
    a: 'This generator makes a PDF. If you prefer a spreadsheet, download the free invoice formats in Excel, which have the formulas built in.',
  },
];

const COMPARE_ROWS = [
  { label: 'Price', cells: ['Free', `${OFFER_TEXT.trial}, then plans from ${FROM_PRICE} a month`] },
  { label: 'Sign-up', cells: ['Not needed', 'Google or e-mail; business GSTIN once'] },
  { label: 'Good for', cells: ['A few invoices, or trying a design', 'Billing every day'] },
  { label: 'Where invoices are kept', cells: ['In this browser only', 'In your account, on web and phone'] },
  { label: 'Buyer details from GSTIN', cells: ['Typed by you', 'Filled automatically'] },
  { label: 'Saved products', cells: ['Saved in this browser', 'With variants, photos and a catalogue PDF'] },
  { label: 'E-way bill from the invoice', cells: ['After you sign in', `Yes, in plans from ${EWB_PLAN.price} a month`] },
  { label: 'Payments and party ledger', cells: ['No', 'Yes'] },
];

function Fields({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2 text-[15px] leading-6 text-ink-soft">
      {items.map((t) => (
        <li key={t} className="flex gap-2.5"><span aria-hidden className="font-bold text-brand-600">✓</span>{t}</li>
      ))}
    </ul>
  );
}

export default function InvoiceGeneratorPage() {
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'EwayEasy Free Invoice Generator',
            url: absoluteUrl(PATH),
            description: DESCRIPTION,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Any (web browser)',
            browserRequirements: 'Requires JavaScript',
            inLanguage: LANG_TAG,
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
            featureList: [
              'GST tax invoice and non-GST bill',
              'Ready-made invoice designs',
              'Automatic CGST/SGST or IGST',
              'Live totals and amount in words',
              'UPI QR code on the invoice',
              'Invoice number series',
              'Saved products',
              'Logo, currency and paper size',
              'PDF download and print',
              'Thermal receipt printing (58 mm and 80 mm)',
              'Share the invoice PDF on WhatsApp',
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: 'How to make an invoice online for free',
            step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text })),
          },
          faqLd(FAQ),
        ]}
      />

      <header className="no-print relative overflow-hidden bg-brand-900 text-white">
        <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-60" />
        <div className="container relative py-6 md:py-9">
          <Breadcrumbs crumbs={[{ name: 'Free tools', href: '/tools' }, { name: 'Invoice generator', href: PATH }]} light />
          <h1 className="mt-3 max-w-4xl font-display text-[28px] font-bold leading-tight md:text-5xl">
            Free Online Invoice Generator: GST &amp; Non-GST Bill Maker
          </h1>
          <p className="mt-3 max-w-3xl text-brand-100/90 md:text-lg">
            Pick a design, add your items and download the PDF. GST, totals and the amount in words are worked out for you.
            No sign-up, no watermark, and nothing you type is uploaded.
          </p>
          <ul className="mt-4 hidden flex-wrap gap-2 sm:flex lg:flex-nowrap lg:whitespace-nowrap" aria-label="Generator features">
            {['100% free', 'No sign-up', 'With or without GST', 'UPI QR', 'PDF & print', 'Thermal 58/80 mm', 'Data stays on your device'].map((f) => (
              <li key={f} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">{f}</li>
            ))}
          </ul>
        </div>
      </header>

      <section aria-label="Invoice generator" className="container py-6 md:py-8">
        <InvoiceGeneratorSwitch />
      </section>

      <div className="no-print">
        <div className="container pb-4">
          <SignInCTA
            placement="invoice_generator_mid"
            title="Need regular business billing?"
            text="Keep your invoices, buyers and products in one account, and make the e-way bill or e-invoice from the same invoice."
          />
        </div>

        <section className="section" aria-labelledby="about">
          <div className="container">
            <SectionIntro id="about" eyebrow="GST and non-GST" title="Free online invoice generator for GST and non-GST businesses">
              <p>
                If you are registered under GST and charge tax, make a GST invoice. If you are not registered, make a simple
                bill: you cannot charge GST or show it. It depends on your registration, not on the buyer. Not sure? Read{' '}
                <Link href="/blog/invoice-with-gst-vs-without-gst" className={linkClass}>invoice with GST vs without GST</Link>.
              </p>
            </SectionIntro>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <article className="overflow-hidden rounded-[1.5rem] border-2 border-brand-700 bg-white p-6">
                <div className="relative -mx-6 -mt-6 mb-5 aspect-[16/9]">
                  <Image src={INVOICE_PHOTOS.withGst.src} alt={INVOICE_PHOTOS.withGst.alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                </div>
                <h3 className="font-display text-xl font-bold text-ink">Create a GST invoice online</h3>
                <p className="mt-2 leading-7 text-ink-soft">For registered sellers. The With GST form has a place for each of these:</p>
                <Fields items={GST_FIELDS} />
                <Link href="/sales-invoice-templates/gst-tax-invoice" className="mt-5 inline-block text-sm font-semibold text-brand-700 underline">
                  GST invoice format explained →
                </Link>
              </article>
              <article className="overflow-hidden rounded-[1.5rem] border-2 border-ink/20 bg-white p-6">
                <div className="relative -mx-6 -mt-6 mb-5 aspect-[16/9]">
                  <Image src={INVOICE_PHOTOS.withoutGst.src} alt={INVOICE_PHOTOS.withoutGst.alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                </div>
                <h3 className="font-display text-xl font-bold text-ink">Create a simple bill without GST</h3>
                <p className="mt-2 leading-7 text-ink-soft">For sellers who are not registered. The Without GST form keeps it short:</p>
                <Fields items={PLAIN_FIELDS} />
                <Link href="/sales-invoice-templates/simple-sales-invoice" className="mt-5 inline-block text-sm font-semibold text-brand-700 underline">
                  Simple bill format →
                </Link>
              </article>
            </div>
            <p className="mt-3 text-xs text-ink-faint">Photos: {INVOICE_PHOTOS.withGst.credit} and {INVOICE_PHOTOS.withoutGst.credit} on Unsplash. Illustrative.</p>
          </div>
        </section>

        <section className="section bg-white" aria-labelledby="how">
          <div className="container">
            <SectionIntro id="how" eyebrow="How it works" title="How to make an invoice in 3 steps">
              <p>It works in the browser of your phone or computer. A refresh does not lose your work.</p>
            </SectionIntro>
            <StepList steps={STEPS} />
          </div>
        </section>

        <section className="section" aria-labelledby="gst-sum">
          <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.2fr]">
            <SectionIntro id="gst-sum" eyebrow="The sums" title="How is GST calculated on the invoice?">
              <p>
                Each item is quantity × rate, less its discount. GST is added on that value at the item’s own rate. If your state
                and the place of supply are the same, the tax is split into CGST and SGST. If they differ, it is IGST.
              </p>
              <p>
                You do not have to trust the total blindly. Open <strong className="text-ink">How this total is worked out</strong>{' '}
                under the invoice and it shows every step. For a single figure, use the{' '}
                <Link href="/tools/gst-calculator" className={linkClass}>GST calculator</Link>.
              </p>
            </SectionIntro>
            <DataTable
              caption="The same sale within a state and to another state"
              columns={['', 'Same state', 'Another state']}
              rows={GST_EXAMPLE}
            />
          </div>
        </section>

        <section className="section bg-white" aria-labelledby="designs">
          <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.2fr]">
            <SectionIntro id="designs" eyebrow="Designs" title="Which invoice design should you choose?">
              <p>
                Choose by what you sell, not by colour. A design changes only the look: the fields and the sums stay the same, and
                you can switch at any time without typing again.
              </p>
            </SectionIntro>
            <DataTable caption="Invoice designs and what each is good for" columns={['Design', 'Good for']} rows={DESIGNS} />
          </div>
        </section>

        <section className="section" aria-labelledby="checks">
          <div className="container">
            <SectionIntro id="checks" eyebrow="Before you send it" title="Six things to check on every invoice">
              <p>A generator adds up correctly. It cannot know that a GSTIN or an HSN code belongs to someone or something else.</p>
            </SectionIntro>
            <CheckList items={CHECKS} />
          </div>
        </section>

        <section className="section bg-white" aria-labelledby="privacy">
          <div className="container grid grid-cols-1 gap-10 lg:grid-cols-2">
            <SectionIntro id="privacy" eyebrow="Privacy" title="Where does your invoice data go?">
              <p>
                Nowhere. The form and the PDF both work inside your browser. Your draft, saved products and invoice numbers stay on
                this device, so clearing the browser’s data removes them too. Download the PDFs you want to keep.
              </p>
            </SectionIntro>
            <SectionIntro id="who" eyebrow="Who it is for" title="Who can use this invoice generator?">
              <p>
                Shops, traders and wholesalers, manufacturers, freelancers and service firms in India, registered under GST or not.
                For a composition dealer or exempt goods, use a{' '}
                <Link href="/invoice-format-excel#bill-of-supply" className={linkClass}>bill of supply</Link> instead. For a price
                before the sale, make a <Link href="/tools/quotation-generator" className={linkClass}>quotation</Link>. For goods sent
                without a sale, make a <Link href="/tools/delivery-challan-generator" className={linkClass}>delivery challan</Link>.
              </p>
            </SectionIntro>
          </div>
        </section>

        <section className="section" aria-labelledby="compare">
          <div className="container">
            <SectionIntro id="compare" eyebrow="Free tool or account" title="Online invoice generator vs billing software">
              <p>For a few invoices a month, this page is enough. When the same buyers and products come back every week, an account saves the typing.</p>
            </SectionIntro>
            <div className="mt-8 max-w-4xl">
              <DataTable
                caption="Free online invoice generator compared with an EwayEasy account"
                columns={['', 'This page', 'EwayEasy account (web and Android)']}
                rows={COMPARE_ROWS}
              />
            </div>
          </div>
        </section>

        <section className="section bg-brand-950 text-white" aria-labelledby="app">
          <div className="container grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">EwayEasy · web &amp; Android</p>
              <h2 id="app" className="mt-3 font-display text-3xl font-bold md:text-4xl">
                Need more than a PDF invoice?
              </h2>
              <p className="mt-4 leading-7 text-brand-100/90">
                In an EwayEasy account you type the buyer’s GSTIN and the name, address and state fill in. Pick a saved product and
                its HSN code, rate and GST come with it. The saved invoice then does the rest of the work.
              </p>
              <ul className="mt-6 space-y-3 text-brand-100/90">
                <li>• <strong className="text-white">E-way bill</strong> from the same invoice, with the distance filled from the PIN codes.</li>
                <li>• <strong className="text-white">E-invoice (IRN)</strong> with the signed QR, if it applies to you.</li>
                <li>• <strong className="text-white">Catalogue and orders:</strong> a customer’s order becomes the invoice.</li>
                <li>• <strong className="text-white">{OFFER_TEXT.trial}.</strong> Then plans from {FROM_PRICE} a month, with unlimited GST invoices.</li>
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <SignInButton placement="invoice_generator_app" />
                <PlayBadge placement="invoice-generator-app" />
                <Link href="/gst-billing-software" className="btn-ghost-dark">See the billing software</Link>
              </div>
            </div>
            <ProductShot
              name="invoice"
              dark
              alt="EwayEasy sales invoice screen after sign-in: buyer GSTIN verified with name and address filled, HSN and GST worked out, and a live invoice preview (sample data)"
            />
          </div>
        </section>

        <FaqList id="faq" faq={FAQ} />

        <section className="section bg-white" aria-labelledby="learn">
          <div className="container">
            <SectionIntro id="learn" eyebrow="Invoice formats and rules" title="More about invoices in India" />
            <ReadingList
              items={[
                { href: '/invoice-format-excel', label: 'Invoice format in Excel', text: 'GST, non-GST, bill of supply, proforma, quotation and challan, with formulas.' },
                { href: '/gst-invoice-rules', label: 'GST invoice rules', text: 'Mandatory fields under Rule 46, numbering, copies, time limits and bill of supply.' },
                { href: '/blog/invoice-vs-bill-vs-receipt', label: 'Invoice vs bill vs receipt', text: 'What each document means in India and which one your buyer needs.' },
                { href: '/blog/how-to-calculate-gst-on-sales-invoice', label: 'How to calculate GST on an invoice', text: 'Discounts, mixed rates, CGST/SGST vs IGST and rounding, worked out.' },
                { href: '/blog/how-to-make-gst-invoice-on-mobile', label: 'Make a GST invoice on your phone', text: 'Step by step in the app, with buyer auto-fill from GSTIN.' },
                { href: '/tools/invoice-number-generator', label: 'Invoice number generator', text: 'Plan a series that stays within 16 characters.' },
              ]}
            />
          </div>
        </section>

        <section className="container pb-4 pt-12">
          <div className="mx-auto max-w-3xl">
            <ComplianceNote title="Please note">
              <p>
                This generator helps you prepare an invoice; it does not file anything with the government or check that
                the details are correct. Businesses covered by e-invoicing must also report B2B invoices to the Invoice
                Registration Portal. See the{' '}
                <Link href="/gst-invoice-rules" className={linkClass}>GST invoice rules</Link>, and confirm current rules on the{' '}
                <a href="https://www.gst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>GST portal</a>.
                EwayEasy is not affiliated with GSTN, NIC or CBIC.
              </p>
            </ComplianceNote>
          </div>
        </section>

        <div className="container py-16 md:py-20">
          <SignInCTA
            variant="banner"
            placement="invoice_generator_footer"
            title="Billing every day? Let the saved invoice do the rest"
            text="Buyer details from the GSTIN, saved products, and the e-way bill and e-invoice from the same invoice, on your desktop or Android phone."
            secondary={{ href: '/eway-bill-generator', label: 'E-way bill generator' }}
          />
        </div>
      </div>
    </>
  );
}
