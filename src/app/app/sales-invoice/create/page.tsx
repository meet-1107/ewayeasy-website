'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { playStoreHref } from '@/lib/site';
import { useStore, useScopedRecords } from '@/webapp/store';
import { firmFor, formatDate, formatInr, invoiceTotals, nextNumberForSeller, today } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { PartyDetailsCard } from '@/webapp/components/Documents';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Icon } from '@/webapp/ui';

/**
 * Sales invoice: the seller, the next number in this GSTIN's series and the drafts to finish.
 * (The invoice editor with live preview is added in part 2.)
 */
export default function CreateInvoicePage() {
  const store = useStore();
  const { invoices } = useScopedRecords();
  const business = store.business;
  const firm = business ? firmFor(business, store.activeGstin) : null;
  const nextNumber = useMemo(() => nextNumberForSeller(store.invoices, store.activeGstin, store.ewbs), [store.invoices, store.activeGstin, store.ewbs]);
  const drafts = invoices.filter((invoice) => invoice.status === 'draft').slice(0, 8);
  const play = playStoreHref('webapp_invoice');

  return (
    <div>
      <PageHeader icon="file" title="Sales Invoice" subtitle="GST tax invoice with CGST/SGST or IGST worked out for you." actions={<SecondaryButton href="/app/sales-invoice/history" icon="list">My Invoices</SecondaryButton>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="grid content-start gap-4 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-ink">Seller</h2>
          {firm ? <PartyDetailsCard title="Your firm (printed as the seller)" name={firm.name} gstin={store.activeGstin} address={firm.address} state={firm.state} pincode={firm.pincode} /> : null}
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-ew-bg p-3"><dt className="text-xs text-ink-soft">Next invoice number</dt><dd className="mt-0.5 font-semibold text-ink">{nextNumber || 'Your first number'}</dd></div>
            <div className="rounded-xl bg-ew-bg p-3"><dt className="text-xs text-ink-soft">Invoice date</dt><dd className="mt-0.5 font-semibold text-ink">{formatDate(today())}</dd></div>
            <div className="rounded-xl bg-ew-bg p-3"><dt className="text-xs text-ink-soft">Saved parties · products</dt><dd className="mt-0.5 font-semibold text-ink">{store.parties.length} · {store.products.length}</dd></div>
          </dl>
          <div className="rounded-xl border border-ew-mint-strong bg-ew-mint p-4">
            <p className="flex items-center gap-2 font-semibold text-ink"><Icon name="phone" className="h-5 w-5 text-ew-primary" />Create the invoice in the E-Way Easy app for now</p>
            <p className="mt-1 text-sm text-ink-soft">It syncs to this website within a minute: view it under My Invoices and its e-way bill under E-Way Bills.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {play ? <PrimaryButton href={play} external icon="external">Get the app on Google Play</PrimaryButton> : null}
              <SecondaryButton href="/app/parties" icon="users">Saved parties</SecondaryButton>
              <SecondaryButton href="/app/products" icon="box">Products</SecondaryButton>
            </div>
          </div>
        </section>
        <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 text-base font-bold text-ink">Drafts to finish</h2>
          {drafts.length ? (
            <ul className="divide-y divide-ew-line">
              {drafts.map((invoice) => (
                <li key={invoice.id}>
                  <Link href={`/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`} className="flex items-center gap-3 py-2.5 hover:bg-ew-bg">
                    <Icon name="file" className="h-5 w-5 text-ink-faint" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{invoice.invoiceNumber || 'No number'} · {invoice.buyerName || 'No buyer'}</span>
                      <span className="block text-xs text-ink-faint">{formatDate(invoice.invoiceDate)} · {formatInr(invoiceTotals(invoice).total)}</span>
                    </span>
                    <Icon name="chevronRight" className="h-4 w-4 text-ink-faint" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-ink-soft">No drafts for this GSTIN.</p>}
        </section>
      </div>
    </div>
  );
}
