'use client';
import { useState } from 'react';
import { ewbHtml, invoiceBrand, invoiceHtml, invoicePdfLabel } from '../shared/documents';
import { withInvoiceStyle, type Business, type EwbRecord, type Invoice } from '../shared/domain';
import { ewbShareText, invoiceShareText, whatsappUrl } from '../flow';
import { printDocument } from '../print';
import { useStore } from '../store';
import { usePlan } from '../usePlan';
import { Icon } from '../ui';
import { Modal, useDialog } from './Dialog';
import { SecondaryButton } from './Buttons';

type Doc = { kind: 'invoice'; invoice: Invoice } | { kind: 'ewb'; ewb: EwbRecord; invoice?: Invoice | null };

/** The printable HTML (the app's own builders) and the PDF's name for a document. */
function documentOf(doc: Doc, business: Business | null | undefined) {
  if (doc.kind === 'invoice') return { html: invoiceHtml(withInvoiceStyle(doc.invoice, business), doc.invoice.kind === 'purchase' ? {} : invoiceBrand(business, doc.invoice.sellerGstin)), label: invoicePdfLabel(doc.invoice), share: invoiceShareText(doc.invoice) };
  return { html: ewbHtml(doc.ewb, doc.ewb.provider === 'sandbox', doc.invoice), label: `EWB ${doc.ewb.ewbNumber}`, share: ewbShareText(doc.ewb) };
}

/**
 * Preview · Download PDF · Print · Share on WhatsApp for an invoice or e-way bill. The PDF is the
 * app's printed layout (documents.ts) through the browser's print dialog ("Save as PDF").
 * WhatsApp gets a text summary with the number: a browser cannot attach the file.
 */
export function DocumentActions({ doc, layout = 'row', show = ['preview', 'download', 'print', 'whatsapp'] }: { doc: Doc; layout?: 'row' | 'grid'; show?: ('preview' | 'download' | 'print' | 'whatsapp')[] }) {
  const store = useStore();
  const dialog = useDialog();
  const plan = usePlan();
  const [previewing, setPreviewing] = useState(false);
  const built = documentOf(doc, store.business);
  // A draft is not counted in the plan: it goes out on paper only when the plan has room for it.
  const need = doc.kind === 'invoice' && doc.invoice.status === 'draft' ? plan.documentNeed(doc.invoice) : null;
  const run = (download: boolean) => {
    if (need) return void plan.allow(need);
    try {
      printDocument(built.html, built.label);
      if (download) dialog.toast('Choose “Save as PDF” as the printer to download the PDF.', 'info');
    } catch (error) {
      dialog.toast((error as Error).message || 'Could not open the document', 'danger');
    }
  };
  const cls = layout === 'grid' ? 'grid grid-cols-2 gap-2 sm:grid-cols-4' : 'flex flex-wrap gap-2';
  return (
    <>
      <div className={cls}>
        {show.includes('preview') ? <SecondaryButton icon="eye" onClick={() => setPreviewing(true)}>Preview</SecondaryButton> : null}
        {show.includes('download') ? <SecondaryButton icon="download" onClick={() => run(true)}>Download PDF</SecondaryButton> : null}
        {show.includes('print') ? <SecondaryButton icon="printer" onClick={() => run(false)}>Print</SecondaryButton> : null}
        {show.includes('whatsapp') ? (
          <a href={whatsappUrl(built.share)} target="_blank" rel="noopener" onClick={(event) => { if (need) { event.preventDefault(); void plan.allow(need); } }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1FAF38] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#178f2d] active:scale-[.98]">
            <Icon name="chat" className="h-[18px] w-[18px]" />Share on WhatsApp
          </a>
        ) : null}
      </div>
      {previewing ? (
        <Modal title={doc.kind === 'invoice' ? `Preview · ${built.label}` : `Preview · e-way bill ${doc.ewb.ewbNumber}`} subtitle="As it prints and saves as PDF" onClose={() => setPreviewing(false)} size="xl"
          footer={<><SecondaryButton icon="download" onClick={() => run(true)}>Download PDF</SecondaryButton><SecondaryButton icon="printer" onClick={() => run(false)}>Print</SecondaryButton></>}>
          <iframe title={built.label} srcDoc={built.html} className="keep-light h-[70dvh] w-full rounded-lg border border-ew-line bg-white" sandbox="allow-same-origin" />
        </Modal>
      ) : null}
    </>
  );
}
