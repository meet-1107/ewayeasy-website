'use client';
import { useSearchParams } from 'next/navigation';
import PageHeader from '@/webapp/components/PageHeader';
import InvoiceEditor from '@/webapp/components/InvoiceEditor';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';

/**
 * Create Sales Invoice: the invoice editor with a live preview. ?id= opens a draft (or a saved
 * invoice without an e-way bill) to edit; ?from=ewb returns to Generate E-Way Bill after saving.
 */
export default function CreateInvoicePage() {
  const params = useSearchParams();
  const id = params.get('id');
  const from = params.get('from') === 'ewb' ? 'ewb' : null;
  // ?import=draft: open the invoice drafted on the public invoice generator before sign-in.
  const importDraft = !id && params.get('import') === 'draft';
  return (
    <div>
      <PageHeader
        icon="file"
        title={id ? 'Edit Sales Invoice' : 'Create Sales Invoice'}
        subtitle="GST tax invoice with CGST/SGST or IGST worked out for you."
        actions={<>
          <SecondaryButton href="/app/sales-invoice/history" icon="list">View All Invoices</SecondaryButton>
          {id ? <PrimaryButton href="/app/sales-invoice/create" icon="plus">New Invoice</PrimaryButton> : null}
        </>}
      />
      {/* Remount per invoice, so New Invoice from an edit starts clean. */}
      <InvoiceEditor key={id ?? (importDraft ? 'import' : 'new')} invoiceId={id} mode="page" returnTo={from} importDraft={importDraft} />
    </div>
  );
}
