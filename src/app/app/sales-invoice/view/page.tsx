'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/webapp/store';
import { DOCUMENT_TYPES, formatInr, invoiceEwbMeta, invoiceTotals, isProforma, isPurchase, sameDocumentType } from '@/webapp/shared/domain';
import { currentEinvoice, einvoiceApplies, einvoiceLocks } from '@/webapp/shared/einvoice';
import { CHALLAN_BILLS } from '@/webapp/convert';
import { useStockOn } from '@/webapp/stock';
import { usePlan } from '@/webapp/usePlan';
import PageHeader from '@/webapp/components/PageHeader';
import { InvoicePaper } from '@/webapp/components/InvoicePaper';
import { DocumentActions } from '@/webapp/components/DocumentActions';
import { useDialog } from '@/webapp/components/Dialog';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Notice, Pill } from '@/webapp/ui';

/** One sales invoice (?id=…): the document, Download PDF / Print / WhatsApp, edit, its e-way bill and e-invoice, delete; a challan billed, a proforma converted. */
export default function InvoiceViewPage() {
  const store = useStore();
  const dialog = useDialog();
  const router = useRouter();
  const plan = usePlan();
  const stockOn = useStockOn();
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
  const canGenerate = !isPurchase(invoice) && !isProforma(invoice) && invoice.status === 'ready' && !invoice.ewbId;
  const saved = invoice.status !== 'draft' && !isPurchase(invoice);
  const einvoice = currentEinvoice(invoice);
  const einvoiceHref = `/app/einvoice?invoice=${encodeURIComponent(invoice.id)}`;
  // The portals keep a generated bill and a filed e-invoice as made: no edits, no delete.
  const fixed = invoice.status === 'ewb_generated' || einvoiceLocks(invoice);
  const challan = saved && sameDocumentType(invoice, 'Delivery challan');
  const billedIn = challan ? store.invoices.find((other) => other.fromChallanId === invoice.id && !other.unsaved) : undefined;

  const billChallan = async () => {
    const type = await dialog.choose({
      title: 'Make an invoice from this challan',
      message: `A new invoice with the same party, goods and transport, the next number of that series and today’s date. The challan stays as it is.${!stockOn ? '' : invoice.keepStock ? ' It did not change your stock: you are asked about it when you save the invoice.' : ' Its goods already left your stock with the challan, so the invoice does not take them out again.'}`,
      choices: CHALLAN_BILLS,
    });
    if (type) router.push(`/app/sales-invoice/create?challan=${encodeURIComponent(invoice.id)}&as=${encodeURIComponent(type)}`);
  };
  const convert = async () => {
    if (!(await plan.allow('invoice'))) return;
    const type = await dialog.choose({
      title: 'Convert this proforma invoice',
      message: 'It becomes the document you choose, with the next number of that series and today’s date. Check it, then save it.',
      choices: DOCUMENT_TYPES.filter((item) => !/proforma|note/i.test(item)),
    });
    if (type) router.push(`/app/sales-invoice/create?id=${encodeURIComponent(invoice.id)}&as=${encodeURIComponent(type)}`);
  };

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
        {saved && einvoiceApplies(invoice, store.business) && !einvoice ? <Notice tone="warning" title="E-invoice not generated yet" action={<GoldButton href={einvoiceHref} icon="fileCheck">Generate e-invoice</GoldButton>}>Generate the IRN and QR code for this B2B invoice.</Notice> : null}
        {einvoice ? (
          <Notice tone={einvoice.cancelledAt ? 'danger' : einvoice.testMode ? 'warning' : 'success'} title={einvoice.cancelledAt ? 'E-invoice cancelled' : einvoice.testMode ? 'Test e-invoice (not filed)' : 'E-invoice generated'} action={<SecondaryButton href={einvoiceHref} icon="fileCheck">View e-invoice</SecondaryButton>}>
            {einvoice.cancelledAt
              ? `Invoice number ${invoice.invoiceNumber} cannot get another e-invoice. To bill again, edit the invoice and give it a new number.`
              : einvoice.testMode
                ? 'A sample IRN from test mode. The invoice can still be edited.'
                : `Ack No. ${einvoice.ackNo || '—'} · the invoice is fixed now and cannot be edited or deleted. Cancel within 24 hours from View e-invoice.`}
          </Notice>
        ) : null}
        {billedIn ? (
          <Notice tone="success" title={`Billed in ${billedIn.invoiceNumber || 'an invoice'}`} action={<SecondaryButton href={`/app/sales-invoice/view?id=${encodeURIComponent(billedIn.id)}`} icon="eye">Open invoice</SecondaryButton>}>An invoice was made from this challan.{stockOn && !invoice.keepStock ? ' Its goods left your stock once, with the challan.' : ''}</Notice>
        ) : challan ? (
          <Notice tone="info" title="Bill these goods" action={<PrimaryButton icon="filePlus" onClick={() => void billChallan()}>Make invoice</PrimaryButton>}>Make a tax invoice from this challan.{!stockOn ? '' : invoice.keepStock ? ' The challan did not change your stock.' : ' Its goods already left your stock with the challan, so the invoice does not take them out again.'}</Notice>
        ) : null}
        {saved && isProforma(invoice) ? <Notice tone="info" title="Order confirmed?" action={<PrimaryButton icon="filePlus" onClick={() => void convert()}>Convert to invoice</PrimaryButton>}>Turn this quote into a tax invoice with the next number and today&apos;s date.</Notice> : null}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-ew-line bg-white p-3 shadow-sm">
          <DocumentActions doc={{ kind: 'invoice', invoice }} />
          {!fixed ? <SecondaryButton href={`/app/sales-invoice/create?id=${encodeURIComponent(invoice.id)}`} icon="pencil">Edit</SecondaryButton> : null}
          {canGenerate && invoice.ewbRequired === false ? <SecondaryButton href={`/app/eway-bill/generate?invoice=${encodeURIComponent(invoice.id)}`} icon="truck">Generate e-way bill</SecondaryButton> : null}
          {!fixed ? <button type="button" onClick={() => void remove()} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button> : null}
        </div>
        <InvoicePaper invoice={invoice} className="rounded-2xl border border-ew-line shadow-sm" />
      </div>
    </div>
  );
}
