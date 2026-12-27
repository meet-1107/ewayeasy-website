'use client';
import { useSearchParams } from 'next/navigation';
import PageHeader from '@/webapp/components/PageHeader';
import SectionTabs from '@/webapp/components/SectionTabs';
import InvoiceEditor from '@/webapp/components/InvoiceEditor';
import { PrimaryButton } from '@/webapp/components/Buttons';

/**
 * New GST Invoice: the invoice editor with a live preview. ?id= opens a draft (or a saved
 * invoice without an e-way bill) to edit; ?from=ewb returns to Generate E-Way Bill after saving. ?challan= bills a
 * delivery challan, and ?id=&as= converts a proforma invoice; `as` is the document it becomes.
 */
export default function CreateInvoicePage() {
  const params = useSearchParams();
  const id = params.get('id');
  const challan = id ? null : params.get('challan');
  const billAs = params.get('as');
  const from = params.get('from') === 'ewb' ? 'ewb' : null;
  // ?import=draft: open the invoice drafted on the public invoice generator before sign-in.
  const importDraft = !id && !challan && params.get('import') === 'draft';
  return (
    <div>
      <PageHeader
        icon="file"
        title={id && !billAs ? 'Edit GST Invoice' : 'New GST Invoice'}
        subtitle="GST tax invoice with CGST/SGST or IGST worked out for you."
        actions={id ? <PrimaryButton href="/app/sales-invoice/create" icon="plus">New Invoice</PrimaryButton> : undefined}
      />
      <SectionTabs section="invoice" />
      {/* Remount per invoice, so New Invoice from an edit starts clean. */}
      <InvoiceEditor key={id ?? (challan ? `challan-${challan}` : importDraft ? 'import' : 'new')} invoiceId={id} challanId={challan} billAs={billAs} mode="page" returnTo={from} importDraft={importDraft} />
    </div>
  );
}
