'use client';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/webapp/store';
import { invoiceEwbMeta } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { InvoicePreview } from '@/webapp/components/Documents';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Pill } from '@/webapp/ui';

/** One sales invoice (?id=…), read-only. */
export default function InvoiceViewPage() {
  const store = useStore();
  const id = useSearchParams().get('id') ?? '';
  const invoice = store.invoices.find((item) => item.id === id);
  if (!invoice) {
    return (
      <div>
        <PageHeader icon="file" title="Sales invoice" />
        <Empty icon="file" title="Invoice not found" body={store.syncState === 'syncing' ? 'Still syncing with your account…' : 'It may have been deleted, or it belongs to another account.'} action={<SecondaryButton href="/app/sales-invoice/history">Back to My Invoices</SecondaryButton>} />
      </div>
    );
  }
  const meta = invoiceEwbMeta(invoice);
  const ewb = invoice.ewbId ? store.ewbs.find((item) => item.id === invoice.ewbId) : undefined;
  return (
    <div>
      <PageHeader
        icon="file"
        title={`Invoice ${invoice.invoiceNumber || '(no number)'}`}
        subtitle={<span className="inline-flex flex-wrap items-center gap-2">{invoice.buyerName || 'No buyer'} <Pill tone={meta.tone}>{meta.label}</Pill></span>}
        actions={<>
          <SecondaryButton href="/app/sales-invoice/history" icon="list">All invoices</SecondaryButton>
          {ewb ? <PrimaryButton href={`/app/eway-bill/view?id=${encodeURIComponent(ewb.id)}`} icon="truck">View e-way bill</PrimaryButton> : null}
        </>}
      />
      <div className="mx-auto max-w-4xl"><InvoicePreview invoice={invoice} /></div>
    </div>
  );
}
