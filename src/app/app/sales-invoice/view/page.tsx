'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/webapp/store';
import { formatInr, invoiceEwbMeta, invoiceTotals, isPurchase, withInvoiceStyle } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { InvoicePreview } from '@/webapp/components/Documents';
import { DocumentActions } from '@/webapp/components/DocumentActions';
import { useDialog } from '@/webapp/components/Dialog';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Notice, Pill } from '@/webapp/ui';

/** One sales invoice (?id=…): the document, Download PDF / Print / WhatsApp, edit, generate its e-way bill, delete. */
export default function InvoiceViewPage() {
  const store = useStore();
  const dialog = useDialog();
  const router = useRouter();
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
  const canGenerate = !isPurchase(invoice) && invoice.status === 'ready' && !invoice.ewbId;

  /** The app's useDeleteInvoice: an invoice with an e-way bill is kept until the bill is cancelled. */
  const remove = async () => {
    const number = invoice.invoiceNumber || 'without number';
    if (invoice.status === 'ewb_generated') {
      await dialog.alert({ title: 'Cancel the e-way bill first', message: `Invoice ${number} has e-way bill ${invoice.ewbNumber ?? ''} on it. Cancel the e-way bill, then you can delete the invoice.`, tone: 'warning' });
      return;
    }
    const ok = await dialog.confirm({ title: `Delete invoice ${number}?`, message: `${invoice.buyerName || 'No party'} · ${formatInr(invoiceTotals(invoice).total)}\nIt will be removed from all your devices. This cannot be undone.`, confirmLabel: 'Delete', cancelLabel: 'Keep', tone: 'danger' });
    if (!ok) return;
    await store.removeInvoice(invoice.id);
    dialog.toast(`Invoice ${number} deleted`);
    router.replace('/app/sales-invoice/history');
  };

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
      <div className="mx-auto grid max-w-4xl gap-4">
        {invoice.status === 'draft' ? <Notice tone="info" title="Draft" action={<PrimaryButton href={`/app/sales-invoice/create?id=${encodeURIComponent(invoice.id)}`} icon="pencil">Finish invoice</PrimaryButton>}>Drafts are not counted in sales until you save them as an invoice.</Notice> : null}
        {canGenerate && invoice.ewbRequired !== false ? <Notice tone="warning" title="E-way bill pending" action={<GoldButton href={`/app/eway-bill/generate?invoice=${encodeURIComponent(invoice.id)}`} icon="zap">Generate E-Way Bill</GoldButton>}>Add the transport details and generate the bill for this invoice.</Notice> : null}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-ew-line bg-white p-3 shadow-sm">
          <DocumentActions doc={{ kind: 'invoice', invoice }} />
          {invoice.status !== 'ewb_generated' ? <SecondaryButton href={`/app/sales-invoice/create?id=${encodeURIComponent(invoice.id)}`} icon="pencil">Edit</SecondaryButton> : null}
          {canGenerate && invoice.ewbRequired === false ? <SecondaryButton href={`/app/eway-bill/generate?invoice=${encodeURIComponent(invoice.id)}`} icon="truck">Generate e-way bill</SecondaryButton> : null}
          {invoice.status !== 'ewb_generated' ? <button type="button" onClick={() => void remove()} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button> : null}
        </div>
        <InvoicePreview invoice={withInvoiceStyle(invoice, store.business)} />
      </div>
    </div>
  );
}
