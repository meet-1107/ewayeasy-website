import type { ReactNode } from 'react';
import Link from 'next/link';
import ComplianceNote from '@/components/ComplianceNote';
import DataTable from '@/components/DataTable';
import DocumentPicker from '@/components/DocumentPicker';
import DownloadCTA from '@/components/DownloadCTA';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { StepList } from '@/components/feature-pages/FeatureBlocks';
import { FaqList, ProblemGrid, ReadingList, SectionIntro, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { EXCEL_FORMATS, excelFile, excelFormat, excelImage, type ExcelFormat } from '@/lib/excelFormats';
import type { DocumentId } from '@/lib/invoiceDocument';
import { LANG_TAG } from '@/lib/locale';
import { absoluteUrl, faqLd, pageMeta } from '@/lib/seo';

const PATH = '/invoice-format-excel';
const DESCRIPTION =
  'Download free GST and non-GST invoice formats in Excel. Editable templates with automatic GST, HSN, totals in words and A4 PDF printing. Preview each one first.';

export const metadata = pageMeta({
  title: 'Invoice Format in Excel Free Download | GST & Non-GST',
  description: DESCRIPTION,
  path: PATH,
});

const COMPARE_ROWS = [
  { label: 'GST tax invoice', cells: ['Registered, charging GST', 'Yes, CGST + SGST or IGST', 'Yes, if registered and eligible'] },
  { label: 'Bill without GST', cells: ['Not registered', 'No', 'No'] },
  { label: 'Bill of supply', cells: ['Composition dealer, or registered and selling exempt goods', 'No', 'No'] },
  { label: 'Proforma invoice', cells: ['Anyone, before the supply', 'Shown as an estimate', 'No, wait for the tax invoice'] },
  { label: 'Quotation', cells: ['Anyone, before the order', 'Shown as an estimate', 'No'] },
  { label: 'Delivery challan', cells: ['Any business sending goods without a sale', 'Only if it is a supply', 'No'] },
];

const GST_FIELDS = [
  { label: 'Your name, address and GSTIN', cells: ['A4 to C6', 'As on your registration certificate'] },
  { label: 'Invoice number and date', cells: ['J4, J5', 'Up to 16 characters, never repeated in the same financial year'] },
  { label: 'Buyer’s name, address and GSTIN', cells: ['A9 to F11', 'GSTIN only if the buyer is registered'] },
  { label: 'Ship to', cells: ['H9', 'Only when the goods go somewhere else'] },
  { label: 'Place of supply', cells: ['L6', 'Two-digit state code. It decides the type of tax'] },
  { label: 'Item, HSN/SAC, quantity and unit', cells: ['Rows 15 to 24', 'One row for each item or size'] },
  { label: 'Rate, discount and GST %', cells: ['F, G and I', 'Type the rate before tax, and 18 instead of 18%'] },
  { label: 'Reverse charge', cells: ['J7', 'Yes or No from the list'] },
  { label: 'Signature', cells: ['J40', 'Signed by you or someone you have authorised'] },
];

const FORMULA_ROWS = [
  { label: 'Taxable value', cells: ['Quantity × rate, less discount', '=ROUND(D15*F15-IF(G15="",0,G15),2)'] },
  { label: 'CGST and SGST', cells: ['Half the rate each, when F6 and L6 match', '=ROUND(H15*I15/200,2)'] },
  { label: 'IGST', cells: ['The full rate, when F6 and L6 differ', '=ROUND(H15*I15/100,2)'] },
  { label: 'Round off', cells: ['Difference to the nearest rupee', '=ROUND(M25,0)-M25'] },
];

const EXAMPLE_ROWS = [
  { label: 'Taxable value (500 × ₹41.75)', cells: ['₹20,875.00', '₹20,875.00'] },
  { label: 'Cell B12 says', cells: ['Intra-state: CGST + SGST', 'Inter-state: IGST'] },
  { label: 'CGST 9% + SGST 9%', cells: ['₹1,878.75 + ₹1,878.75', 'None'] },
  { label: 'IGST 18%', cells: ['None', '₹3,757.50'] },
  { label: 'Round off', cells: ['+₹0.50', '+₹0.50'] },
  { label: 'Invoice total', cells: ['₹24,633.00', '₹24,633.00'] },
];

const TRADES = [
  { label: 'Hardware and pipes', cells: ['PVC elbow, 110 mm, brand', 'PCS, MTR, KGS'] },
  { label: 'Electrical', cells: ['Copper wire, 1.5 sq mm, 90 m coil, red', 'ROL, MTR, NOS'] },
  { label: 'Construction material', cells: ['Cement, grade, 50 kg bag', 'BAG, TON, SQM'] },
  { label: 'Wholesale', cells: ['Item, pack size, number of packs in a carton', 'BOX, CTN, DOZ'] },
  { label: 'Retail counter', cells: ['The short name printed on the pack', 'PCS, PAC, KGS'] },
  { label: 'Services', cells: ['The work done and the period, with a SAC code', 'Quantity 1, unit NOS'] },
];

const STEPS = [
  { title: 'Download the blank file', text: 'Keep it as your master copy. Open the filled sample beside it for the first invoice.' },
  { title: 'Fill your own details once', text: 'Name, address, GSTIN, state code, bank details and terms. Save the master again.' },
  { title: 'Save a copy for this invoice', text: 'Put the invoice number in the file name. Never type into the master.' },
  { title: 'Enter the number and the date', text: 'Use the next number in your series.' },
  { title: 'Add the buyer', text: 'Copy the GSTIN from their registration certificate or an old invoice.' },
  { title: 'Set the place of supply', text: 'Type the state code in L6, then read B12. It says CGST + SGST or IGST.' },
  { title: 'Fill the items', text: 'Yellow cells only: description, HSN, quantity, unit, rate, discount and GST %.' },
  { title: 'Need more than 10 rows?', text: 'Copy a whole item row, right-click a row in the middle of the list and choose Insert Copied Cells. The totals grow with it.' },
  { title: 'Check the total', text: 'Work out one line on a calculator. If it matches, the rest will too.' },
  { title: 'Look at the print preview', text: 'The page is already set to A4, one page wide. A long list moves to page 2 with the headings repeated.' },
  { title: 'Save as PDF and send that', text: 'File, Save As, PDF. In Google Sheets: File, Download, PDF. Do not send the Excel file, because anyone can change it.' },
];

const MISTAKES = [
  { title: 'Saving over last month’s invoice', text: 'The old invoice is gone, and the old number goes out again. Start from the master each time.' },
  { title: 'Changing the buyer but not the place of supply', text: 'The tax follows cell L6, not the buyer’s address. A Pune buyer with code 24 left in L6 gets the wrong tax.' },
  { title: 'Typing over a white cell', text: 'The number you type stays, whatever you change later. Undo with Ctrl+Z, or copy the same column’s cell from the row below and paste it back.' },
  { title: 'Pasting numbers from WhatsApp or a PDF', text: 'They can carry a hidden space, and Excel then shows #VALUE! in that row or leaves it out of the total. Type the number again.' },
  { title: 'Deleting the hidden sheet', text: 'The amount in words reads from a hidden sheet called Words. If you delete it, that line shows an error.' },
  { title: 'Entering a rate that already includes GST', text: 'The sheet adds GST on top of the rate. Take the tax out first, or the buyer pays it twice.' },
];

const FAQ: Faq[] = [
  {
    q: 'Is an Excel invoice valid under GST?',
    a: 'Yes, if it has the particulars listed in Rule 46 of the CGST Rules and a proper invoice number. GST law does not name any software. If e-invoicing applies to your business, a B2B invoice also needs an IRN, and an Excel file cannot get one by itself.',
  },
  {
    q: 'Does the Excel format calculate GST automatically?',
    a: 'Yes. Type your state code and the place of supply. If they match, the sheet works out CGST and SGST at half the rate each. If they differ, it works out IGST. The totals, the round-off and the amount in words also fill in by formula.',
  },
  {
    q: 'Which invoice format should I use if I am not registered under GST?',
    a: 'Use the bill without GST. It has no GSTIN, HSN or tax columns, because a seller who is not registered cannot charge GST.',
  },
  {
    q: 'What is the difference between a non-GST invoice and a bill of supply?',
    a: 'A non-GST bill is for a seller who is not registered at all. A bill of supply is a GST document. A composition dealer, or a registered seller of exempt goods, issues it with their GSTIN but without tax.',
  },
  {
    q: 'Can I edit the Excel invoice format?',
    a: 'Yes. Nothing is locked and there is no password. Add your logo, change the colours and edit the terms. Leave the white cells alone, because they hold the formulas.',
  },
  {
    q: 'Can I save the Excel invoice as a PDF?',
    a: 'Yes. In Excel choose File, Save As, PDF. In Google Sheets choose File, Download, PDF. Every format is already set to print on A4, one page wide.',
  },
  {
    q: 'Do the files open in Google Sheets, WPS Office and LibreOffice?',
    a: 'They use only basic formulas and have no macros, so they are made to open in all of them. Check the total and the amount in words once after you open a file in another program.',
  },
  {
    q: 'Can I make an e-way bill from an Excel invoice?',
    a: 'Not directly. You type the same details on the e-way bill portal or in an app. If you make the invoice in EwayEasy instead, the e-way bill opens from the saved invoice.',
  },
  {
    q: 'Can I generate an e-invoice from Excel?',
    a: 'Not from this file. The government’s offline tool has its own Excel sheet that creates an upload file for the e-invoice portal. Billing software can send the invoice for you.',
  },
  {
    q: 'Is Excel or billing software better for invoices?',
    a: 'Excel is fine for a few invoices a month from one computer. Billing software is better when you repeat the same buyers and items, bill from a phone, or need e-way bills and e-invoices.',
  },
];

const code = (text: string) => <code className="text-[13px]">{text}</code>;

/** One format of the library: preview, what is inside and both downloads. */
function FormatCard({ f }: { f: ExcelFormat }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[1.5rem] border border-brand-900/15 bg-white shadow-card">
      <a href={excelImage(f, 1200)} target="_blank" rel="noopener" className="block border-b border-brand-900/10 bg-white" aria-label={`${f.name}: open the large preview`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={excelImage(f, 600)}
          alt={f.imageAlt}
          width={600}
          height={Math.round(f.height / 2)}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover object-top"
        />
      </a>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-bold text-ink">{f.name}</h3>
        <p className="mt-1 text-sm font-semibold text-brand-700">{f.who}</p>
        <ul className="mt-3 flex-1 space-y-1.5 text-[15px] leading-6 text-ink-soft">
          {f.points.map((p) => <li key={p} className="flex gap-2"><span aria-hidden className="font-bold text-brand-600">✓</span>{p}</li>)}
        </ul>
        <Downloads f={f} />
      </div>
    </article>
  );
}

function Downloads({ f }: { f: ExcelFormat }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
      <a href={excelFile(f, true)} download className="btn-primary !px-5" aria-label={`${f.name}: download the blank Excel file`}>Blank .xlsx</a>
      <a href={excelFile(f)} download className="btn-ghost !px-5" aria-label={`${f.name}: download the filled sample`}>Filled sample</a>
      {f.online && <Link href={f.online.href} className="text-sm font-semibold text-brand-700 underline">{f.online.label}</Link>}
    </div>
  );
}

/** Section about one document: text on the left, the filled sheet on the right. */
function FormatSection({ id, eyebrow, title, white, children }: { id: DocumentId; eyebrow: string; title: string; white?: boolean; children: ReactNode }) {
  const f = excelFormat(id);
  return (
    <section className={`section ${white ? 'bg-white' : ''}`} aria-labelledby={f.anchor}>
      <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
        <div>
          <SectionIntro id={f.anchor} eyebrow={eyebrow} title={title}>{children}</SectionIntro>
          <Downloads f={f} />
        </div>
        <a href={excelImage(f, 1200)} target="_blank" rel="noopener" className="block overflow-hidden rounded-2xl border border-brand-900/15 bg-white shadow-card" aria-label={`${f.name}: open the large preview`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={excelImage(f, 1200)}
            srcSet={`${excelImage(f, 600)} 600w, ${excelImage(f, 1200)} 1200w`}
            sizes="(max-width: 1023px) 100vw, 560px"
            alt={f.imageAlt}
            width={f.width}
            height={f.height}
            loading="lazy"
            decoding="async"
            className="max-h-[560px] w-full object-cover object-top"
          />
        </a>
      </div>
    </section>
  );
}

export default function InvoiceFormatExcelPage() {
  return (
    <>
      <JsonLd
        data={[
          ...EXCEL_FORMATS.map((f) => ({
            '@context': 'https://schema.org',
            '@type': 'DigitalDocument',
            name: `${f.name} format in Excel`,
            url: absoluteUrl(excelFile(f, true)),
            encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            isAccessibleForFree: true,
            inLanguage: LANG_TAG,
            publisher: { '@type': 'Organization', name: 'EwayEasy' },
          })),
          faqLd(FAQ),
        ]}
      />
      <PageHeader
        eyebrow="Free download · .xlsx · no sign-up"
        title="Invoice Format in Excel: Free GST and Non-GST Templates"
        description="Six editable Excel formats that work out the GST, the total and the amount in words. See each one filled in, then download a blank copy."
        crumbs={[{ name: 'Free tools', href: '/tools' }, { name: 'Invoice format in Excel', href: PATH }]}
      >
        <div className="flex flex-wrap gap-3">
          <a href={excelFile(excelFormat('gst'), true)} download className="btn-amber">Download GST invoice format</a>
          <a href={excelFile(excelFormat('simple'), true)} download className="btn-ghost-dark">Download bill without GST</a>
        </div>
        <p className="mt-3 text-sm text-brand-100/90">Both buttons give the blank file. The filled samples are just below.</p>
      </PageHeader>

      <section className="section" aria-labelledby="formats">
        <div className="container">
          <SectionIntro id="formats" eyebrow="Preview, then download" title="Six invoice formats in Excel">
            <p>
              Every format comes in two files: a <strong className="text-ink">blank</strong> one to use, and a{' '}
              <strong className="text-ink">filled sample</strong> that shows what goes where. Tap a picture to see it large.
              Names and figures in the samples are made up.
            </p>
          </SectionIntro>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {EXCEL_FORMATS.map((f) => <FormatCard key={f.id} f={f} />)}
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="choose">
        <div className="container">
          <SectionIntro id="choose" eyebrow="Two questions" title="Which invoice format do you need?">
            <p>
              It depends on your GST registration and on what you are doing today. Answer both and take the file. For the
              reasoning, read <Link href="/blog/invoice-with-gst-vs-without-gst" className={linkClass}>invoice with GST vs without GST</Link>.
            </p>
          </SectionIntro>
          <div className="mt-8"><DocumentPicker /></div>
          <div className="mt-8">
            <DataTable
              caption="Six documents compared: who issues them, whether they show GST and whether the buyer can claim credit"
              columns={['Document', 'Who issues it', 'Shows GST?', 'Can the buyer claim credit?']}
              rows={COMPARE_ROWS}
              width="wide"
            />
          </div>
        </div>
      </section>

      <FormatSection id="gst" eyebrow="With GST" title="GST tax invoice format in Excel">
        <p>
          For a registered seller charging GST. Rule 46 of the CGST Rules lists what a tax invoice must show, and the sheet has a
          place for each item. If you need an e-invoice, its IRN and QR code come from the e-invoice portal, not from Excel. You fill the yellow cells. The white ones calculate.
        </p>
        <p>
          Not sure about a field? The <Link href="/gst-invoice-rules" className={linkClass}>GST invoice rules</Link> guide explains
          each one.
        </p>
      </FormatSection>

      <section className="container pb-16 md:pb-20" aria-label="Fields and formulas of the GST invoice format">
        <div className="grid grid-cols-1 gap-10">
          <div>
            <h3 className="font-display text-xl font-bold text-ink">What to fill, and in which cell</h3>
            <div className="mt-4">
              <DataTable caption="Fields of the GST invoice format in Excel" columns={['Field', 'Cell', 'What to know']} rows={GST_FIELDS} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-ink">What calculates by itself</h3>
              <div className="mt-4">
                <DataTable
                  caption="Formulas of the GST invoice format, shown for item row 15"
                  columns={['Result', 'Rule', 'Formula']}
                  rows={FORMULA_ROWS.map((r) => ({ label: r.label, cells: [r.cells[0], code(r.cells[1])] }))}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-ink-soft">
                In the file, each formula also keeps the cell empty until you fill the row. Freight is not a separate line: add it as
                an item with its own GST rate.
              </p>
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-ink">One cell changes the tax</h3>
              <div className="mt-4">
                <DataTable
                  caption="The same sale from Maharashtra to a buyer in the state and to a buyer in Madhya Pradesh"
                  columns={['Line', 'Pune buyer (L6 is 27)', 'Indore buyer (L6 is 23)']}
                  rows={EXAMPLE_ROWS}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-ink-soft">
                Made-up example: a Nashik seller, 500 boxes, and 18% only as a sample rate. Look up your product’s code in the{' '}
                <Link href="/tools/hsn-code-lookup" className={linkClass}>HSN code list</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FormatSection id="simple" eyebrow="Without GST" title="Non-GST invoice format in Excel" white>
        <p>
          For shops and small sellers who are not registered. It needs only your shop’s name, the bill number and date, the customer,
          and each item with quantity and rate.
        </p>
        <p>
          Do not add a GST line to it. Only a registered seller can collect GST. The line at the bottom, “Seller not registered under
          GST”, tells a business buyer why there is no tax to claim.
        </p>
      </FormatSection>

      <FormatSection id="supply" eyebrow="Registered, but no tax" title="Bill of supply format in Excel">
        <p>
          Two kinds of registered sellers use it. A composition dealer keeps the line at the top, because the law asks for those
          words. A regular seller of exempt goods clears that line.
        </p>
        <p>
          Selling taxable and exempt items to the same unregistered customer? Rule 46A allows one combined invoice. See{' '}
          <Link href="/gst-invoice-rules#when-you-do-not-charge-gst-bill-of-supply" className={linkClass}>bill of supply in the invoice rules</Link>.
        </p>
      </FormatSection>

      <FormatSection id="proforma" eyebrow="Before the supply" title="Proforma invoice format in Excel" white>
        <p>
          Send it when the buyer needs a document to approve the payment. Type the advance as a percentage and the sheet shows the
          advance to pay now and the balance.
        </p>
        <p>
          It is not a tax invoice, so give it its own number series. When the goods go, make the tax invoice with a new number and
          date.
        </p>
      </FormatSection>

      <FormatSection id="quotation" eyebrow="Before the order" title="Quotation format in Excel">
        <p>
          A price without a date can be held against you months later. This format has a valid-until date, delivery and payment terms,
          and a line where the customer accepts.
        </p>
        <p>Write clearly whether freight and GST are included. Most arguments after a quotation are about those two.</p>
      </FormatSection>

      <FormatSection id="challan" eyebrow="Goods without a sale" title="Delivery challan format in Excel" white>
        <p>
          For goods sent for job work, to an exhibition, on line sales or for your own use. Choose the reason from the list, and answer
          whether the movement is a supply. The tax columns stay empty when it is not.
        </p>
        <p>
          A challan is made in three copies, and the marking changes in cell I2. An e-way bill may still be needed: check with the{' '}
          <Link href="/tools/eway-bill-eligibility-checker" className={linkClass}>e-way bill eligibility checker</Link>.
        </p>
      </FormatSection>

      <section className="section" aria-labelledby="trades">
        <div className="container">
          <SectionIntro id="trades" eyebrow="For your trade" title="How to fill the item rows for your business">
            <p>
              You do not need a different file for hardware, retail or services. The columns are the same, and what changes is how you
              write the item. Give every size its own row, with the size in the name, so the buyer can match it with the goods.
            </p>
          </SectionIntro>
          <div className="mt-8 max-w-4xl">
            <DataTable caption="How to write items and units in the Excel invoice format by trade" columns={['Trade', 'Write the item like this', 'Common units']} rows={TRADES} />
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-ink-soft">
            Many sizes with different rates? Keeping them in Excel means typing them again for every bill. In EwayEasy you save the
            sizes once under the product. See the{' '}
            <Link href="/product-catalogue-maker" className={linkClass}>product catalogue with variants</Link>.
          </p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="how">
        <div className="container">
          <SectionIntro id="how" eyebrow="Step by step" title="How to use the Excel invoice format">
            <p>The first invoice takes a few minutes, because you fill your own details. After that, you change only the buyer and the items.</p>
          </SectionIntro>
          <StepList steps={STEPS} />
        </div>
      </section>

      <section className="section" aria-labelledby="mistakes">
        <div className="container">
          <SectionIntro id="mistakes" eyebrow="Before it goes out" title="Common mistakes in an Excel invoice">
            <p>Excel adds correctly. Most wrong invoices come from a cell that was not changed, or a formula that was typed over.</p>
          </SectionIntro>
          <ProblemGrid items={MISTAKES} />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="software">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionIntro id="software" eyebrow="Excel or software" title="When should you move from Excel to billing software?">
              <p>Excel is enough for a few invoices a month from one computer. It starts to cost you time when any of these is true:</p>
            </SectionIntro>
            <ul className="mt-5 space-y-3 text-ink-soft">
              <li><strong className="text-ink">You type the same buyers and items every week.</strong> Software keeps them, with the HSN code and rate.</li>
              <li><strong className="text-ink">Your goods need e-way bills.</strong> The same details are typed twice, and a mismatch can stop the vehicle.</li>
              <li><strong className="text-ink">E-invoicing applies to you.</strong> A spreadsheet cannot get an IRN by itself.</li>
              <li><strong className="text-ink">You bill away from the desk.</strong> A phone screen is a poor place for a 13-column sheet.</li>
              <li><strong className="text-ink">You cannot say who has paid.</strong> One file per invoice does not add up into a party’s balance.</li>
            </ul>
            <p className="mt-5 text-ink-soft">
              Read the longer comparison: <Link href="/blog/billing-software-vs-excel" className={linkClass}>billing software vs Excel</Link>.
            </p>
          </div>
          <aside className="rounded-[1.5rem] border border-brand-900/10 bg-cream p-6">
            <h3 className="font-display text-xl font-bold text-ink">Not ready for software?</h3>
            <p className="mt-2 leading-7 text-ink-soft">
              The free online generator makes the same invoice in your browser, on a phone too. It has ready designs and a UPI QR, and it
              needs no sign-up.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/invoice-generator" className="btn-primary">Open the invoice generator</Link>
              <Link href="/gst-billing-software" className="btn-ghost">See the billing software</Link>
            </div>
          </aside>
        </div>
      </section>

      <FaqList id="faq" faq={FAQ} />

      <section className="section bg-white" aria-labelledby="learn">
        <div className="container">
          <SectionIntro id="learn" eyebrow="Related" title="Tools and guides for your next invoice" />
          <ReadingList
            items={[
              { href: '/gst-invoice-rules', label: 'GST invoice rules', text: 'The fields every tax invoice must show, numbering, copies and time limits.' },
              { href: '/tools/gstin-validator', label: 'GSTIN validator', text: 'Check the buyer’s GSTIN format and check digit.' },
              { href: '/eway-bill-generator', label: 'E-way bill generator', text: 'Make the e-way bill from a saved invoice.' },
              { href: '/bulk-eway-bill-generation', label: 'Bulk e-way bills from Excel', text: 'For many invoices at once, with the columns that are needed.' },
              { href: '/eway-bill-correction', label: 'E-way bill correction', text: 'What you can change after a mistake, and what you must cancel.' },
              { href: '/sales-invoice-templates', label: 'Sales invoice templates', text: 'Fill a template online and download the PDF.' },
            ]}
          />
        </div>
      </section>

      <section className="container pb-4 pt-12">
        <div className="mx-auto max-w-3xl">
          <ComplianceNote title="Please note">
            <p>
              These formats are a starting point with made-up sample values. You are responsible for the tax rates, the details and
              any e-invoicing requirement that applies to you. Check current rules on the{' '}
              <a href="https://www.gst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>GST portal</a>.
            </p>
          </ComplianceNote>
        </div>
      </section>

      <div className="container py-16 md:py-20">
        <DownloadCTA placement="invoice-format-excel" />
      </div>
    </>
  );
}
