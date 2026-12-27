'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useScopedRecords } from '@/webapp/store';
import { formatDate, formatInr, invoiceEwbMeta, invoiceTotals } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import SectionTabs from '@/webapp/components/SectionTabs';
import { PrimaryButton } from '@/webapp/components/Buttons';
import { Empty, Icon, Pill } from '@/webapp/ui';

type Filter = 'all' | 'pending' | 'generated' | 'draft';

/** Sales invoices of the selected GSTIN, from the synced store (the same list as the app's Invoices tab). */
export default function InvoiceHistoryPage() {
  const { invoices } = useScopedRecords();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices
      .filter((invoice) => filter === 'all' || (filter === 'draft' ? invoice.status === 'draft' : filter === 'generated' ? invoice.status === 'ewb_generated' : invoice.status === 'ready' && invoice.ewbRequired !== false))
      .filter((invoice) => !q || [invoice.invoiceNumber, invoice.buyerName, invoice.buyerGstin, invoice.ewbNumber ?? ''].some((value) => value.toLowerCase().includes(q)))
      .sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate) || b.updatedAt.localeCompare(a.updatedAt));
  }, [invoices, query, filter]);
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: `All (${invoices.length})` },
    { value: 'pending', label: 'EWB pending' },
    { value: 'generated', label: 'EWB generated' },
    { value: 'draft', label: 'Drafts' },
  ];
  return (
    <div>
      <PageHeader icon="file" title="GST Invoice" subtitle="Your invoices for the selected GSTIN, synced with the mobile app." actions={<PrimaryButton href="/app/sales-invoice/create" icon="plus">New invoice</PrimaryButton>} />
      <SectionTabs section="invoice" />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-80">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Invoice no., buyer or GSTIN" aria-label="Search invoices" className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
        </div>
        <div className="flex flex-wrap gap-2" role="tablist">
          {filters.map((item) => (
            <button key={item.value} role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${filter === item.value ? 'bg-ew-primary text-white' : 'border border-ew-line bg-white text-ink-soft hover:border-ew-secondary'}`}>{item.label}</button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl border border-ew-line bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ew-bg text-left text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-semibold">Invoice</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Buyer</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">E-way bill</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((invoice) => {
                const meta = invoiceEwbMeta(invoice);
                return (
                  <tr key={invoice.id} className="border-t border-ew-line hover:bg-ew-bg/60">
                    <td className="px-4 py-3"><Link href={`/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`} className="font-semibold text-ew-primary hover:underline">{invoice.invoiceNumber || 'No number'}</Link><span className="block text-xs text-ink-faint">{invoice.documentType}</span></td>
                    <td className="px-4 py-3 text-ink-soft">{formatDate(invoice.invoiceDate)}</td>
                    <td className="px-4 py-3"><span className="block text-ink">{invoice.buyerName || '—'}</span><span className="block text-xs text-ink-faint">{invoice.buyerGstin}</span></td>
                    <td className="px-4 py-3 text-right font-medium">{formatInr(invoiceTotals(invoice).total)}</td>
                    <td className="px-4 py-3"><Pill tone={meta.tone}>{invoice.ewbNumber ? `EWB ${invoice.ewbNumber}` : meta.label}</Pill></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="file" title={invoices.length ? 'No invoices match' : 'No invoices yet'} body={invoices.length ? 'Try another search or filter.' : 'Invoices you create here or in the mobile app appear in this list.'} action={invoices.length ? undefined : <PrimaryButton href="/app/sales-invoice/create" icon="plus">Create GST invoice</PrimaryButton>} />
      )}
    </div>
  );
}
