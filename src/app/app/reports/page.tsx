'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore, useScopedRecords } from '@/webapp/store';
import { businessForGstin, financialYear, formatDate, formatInr, today } from '@/webapp/shared/domain';
import { reportEwbs, reportHtml, reportInvoices, salesSummary, type ReportFilter } from '@/webapp/shared/reports';
import { ewbCsv, financialYearOptions, monthWise, partyWise, salesCsv } from '@/webapp/reports-web';
import { downloadText, printDocument } from '@/webapp/print';
import PageHeader from '@/webapp/components/PageHeader';
import StatCard from '@/webapp/components/StatCard';
import { useDialog } from '@/webapp/components/Dialog';
import { FormInput, FormSelect } from '@/webapp/components/FormInput';
import { SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Icon } from '@/webapp/ui';

const CUSTOM = 'custom';

/**
 * Reports for the selected GSTIN from the synced invoices and e-way bills, with the app's rules
 * (lib/reports.ts: drafts left out, credit notes subtract, delivery challans are not sales):
 * sales summary, e-way bills, party-wise and month-wise sales, CSV download and a printable PDF.
 */
export default function ReportsPage() {
  const store = useStore();
  const dialog = useDialog();
  const { invoices, ewbs } = useScopedRecords();
  const now = today();
  const years = useMemo(() => financialYearOptions(invoices, now), [invoices, now]);
  const [period, setPeriod] = useState(years[0]!.from);
  const [from, setFrom] = useState(financialYear(now).from);
  const [to, setTo] = useState(now);
  const fy = years.find((item) => item.from === period);
  const range = period === CUSTOM ? { from, to } : { from: fy?.from ?? from, to: fy?.to ?? to };
  const label = period === CUSTOM ? `${formatDate(range.from)} – ${formatDate(range.to)}` : fy?.label ?? '';
  const filter: ReportFilter = { from: range.from, to: range.to, party: '', documentType: '', kind: 'both' };
  const rows = useMemo(() => reportInvoices(invoices, filter), [invoices, filter.from, filter.to]); // eslint-disable-line react-hooks/exhaustive-deps
  const bills = useMemo(() => reportEwbs(ewbs, filter), [ewbs, filter.from, filter.to]); // eslint-disable-line react-hooks/exhaustive-deps
  const sales = salesSummary(rows);
  const parties = useMemo(() => partyWise(rows), [rows]);
  const months = useMemo(() => (range.from <= range.to ? monthWise(rows, bills, range.from, range.to) : []), [rows, bills, range.from, range.to]);
  const activeBills = bills.filter((ewb) => ewb.status !== 'cancelled');
  const maxMonth = Math.max(1, ...months.map((month) => Math.abs(month.total)));
  const fileBase = `${store.activeGstin || 'all'}-${range.from}-to-${range.to}`;
  const badRange = period === CUSTOM && from > to;

  const print = () => {
    try {
      printDocument(reportHtml(businessForGstin(store.business, store.activeGstin), rows, bills, filter, label), `Report ${fileBase}`);
      dialog.toast('Choose “Save as PDF” as the printer to download the PDF.', 'info');
    } catch (error) {
      dialog.toast((error as Error).message, 'danger');
    }
  };

  return (
    <div>
      <PageHeader icon="chart" title="Reports" subtitle={`Sales and e-way bills of ${store.activeGstin || 'all GSTINs'} · drafts are not included`} actions={<>
        <SecondaryButton icon="download" onClick={() => downloadText(salesCsv(rows), `sales-${fileBase}.csv`)} disabled={!rows.length}>Sales CSV</SecondaryButton>
        <SecondaryButton icon="download" onClick={() => downloadText(ewbCsv(bills), `eway-bills-${fileBase}.csv`)} disabled={!bills.length}>E-way bills CSV</SecondaryButton>
        <SecondaryButton icon="printer" onClick={print}>Print / PDF</SecondaryButton>
      </>} />

      <section className="mb-5 grid gap-3 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,240px)_1fr] sm:p-5">
        <FormSelect id="f-report-period" label="Period" value={period} onChange={(event) => setPeriod(event.target.value)} options={[...years.map((item) => ({ value: item.from, label: `${item.label} (Apr–Mar)` })), { value: CUSTOM, label: 'Custom dates' }]} />
        {period === CUSTOM ? (
          <div className="grid grid-cols-2 gap-3 sm:max-w-md">
            <FormInput id="f-report-from" label="From" type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} />
            <FormInput id="f-report-to" label="To" type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} error={badRange ? 'The end date is before the start date.' : undefined} />
          </div>
        ) : <p className="self-end pb-3 text-sm text-ink-soft">{formatDate(range.from)} – {formatDate(range.to)}</p>}
      </section>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon="list" value={sales.count.toLocaleString('en-IN')} label="Invoices" note={label} />
        <StatCard icon="receipt" value={formatInr(sales.taxable, true)} label="Taxable value" note={formatInr(sales.taxable)} />
        <StatCard icon="rupee" tone="gold" value={formatInr(sales.cgst + sales.sgst + sales.igst, true)} label="GST" note={`CGST+SGST ${formatInr(sales.cgst + sales.sgst)} · IGST ${formatInr(sales.igst)}`} />
        <StatCard icon="chart" value={formatInr(sales.total, true)} label="Total sales" note={formatInr(sales.total)} />
        <StatCard icon="truck" tone="gold" value={activeBills.length.toLocaleString('en-IN')} label="E-way bills generated" note={`${bills.length - activeBills.length} cancelled`} />
      </div>

      {rows.length || bills.length ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-1 text-base font-bold text-ink">Month-wise sales</h2>
            <p className="mb-4 text-xs text-ink-soft">Total sales per month (bars) and e-way bills generated.</p>
            <div className="overflow-x-auto">
              <div className="flex h-56 min-w-[480px] items-end gap-2 border-b border-ew-line pb-1" role="img" aria-label={`Month-wise sales, ${label}`}>
                {months.map((month) => (
                  <div key={month.month} className="group flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${month.label}: ${formatInr(month.total)} · ${month.count} invoices · ${month.ewbs} e-way bills`}>
                    <span className="text-[10px] font-semibold text-ink-soft opacity-0 group-hover:opacity-100">{formatInr(month.total, true)}</span>
                    <div className="w-full max-w-[36px] rounded-t-md bg-ew-secondary transition group-hover:bg-ew-primary" style={{ height: `${Math.max(month.total ? 3 : 0, (Math.abs(month.total) / maxMonth) * 100)}%` }} />
                  </div>
                ))}
              </div>
              <div className="flex min-w-[480px] gap-2 pt-1">
                {months.map((month) => <div key={month.month} className="flex-1 text-center"><span className="block text-[11px] text-ink-soft">{month.label}</span><span className="block text-[10px] text-ink-faint">{month.ewbs ? `${month.ewbs} EWB` : ''}</span></div>)}
              </div>
            </div>
            <table className="sr-only">
              <caption>Month-wise sales</caption>
              <thead><tr><th>Month</th><th>Invoices</th><th>Total</th><th>E-way bills</th></tr></thead>
              <tbody>{months.map((month) => <tr key={month.month}><td>{month.label}</td><td>{month.count}</td><td>{formatInr(month.total)}</td><td>{month.ewbs}</td></tr>)}</tbody>
            </table>
          </section>

          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-3 text-base font-bold text-ink">Party-wise sales</h2>
            {parties.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-sm">
                  <thead className="text-left text-ink-soft"><tr className="border-b border-ew-line"><th className="py-2 pr-2 font-semibold">Party</th><th className="py-2 pr-2 text-right font-semibold">Invoices</th><th className="py-2 pr-2 text-right font-semibold">Taxable</th><th className="py-2 text-right font-semibold">Total</th></tr></thead>
                  <tbody>
                    {parties.map((party) => (
                      <tr key={`${party.gstin}${party.name}`} className="border-b border-ew-line/70">
                        <td className="py-2 pr-2"><span className="block font-medium text-ink">{party.name}</span><span className="block text-xs text-ink-faint">{party.gstin || 'Unregistered'}</span></td>
                        <td className="py-2 pr-2 text-right">{party.count}</td>
                        <td className="py-2 pr-2 text-right">{formatInr(party.taxable)}</td>
                        <td className="py-2 text-right font-semibold">{formatInr(party.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-sm text-ink-soft">No invoices in this period.</p>}
          </section>

          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5 xl:col-span-2">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-ink"><Icon name="truck" className="h-5 w-5 text-ew-primary" />E-way bills generated</h2>
            {bills.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="text-left text-ink-soft"><tr className="border-b border-ew-line"><th className="py-2 pr-2 font-semibold">Generated</th><th className="py-2 pr-2 font-semibold">EWB no.</th><th className="py-2 pr-2 font-semibold">Invoice</th><th className="py-2 pr-2 font-semibold">Party</th><th className="py-2 pr-2 font-semibold">Vehicle</th><th className="py-2 pr-2 text-right font-semibold">Value</th><th className="py-2 font-semibold">Status</th></tr></thead>
                  <tbody>
                    {[...bills].reverse().map((ewb) => (
                      <tr key={ewb.id} className="border-b border-ew-line/70">
                        <td className="py-2 pr-2">{formatDate(ewb.generatedAt)}</td>
                        <td className="py-2 pr-2 font-semibold"><Link href={`/app/eway-bill/view?id=${encodeURIComponent(ewb.id)}`} className="text-ew-primary hover:underline">{ewb.ewbNumber}</Link></td>
                        <td className="py-2 pr-2">{ewb.invoiceNumber}</td>
                        <td className="py-2 pr-2">{ewb.buyerName}</td>
                        <td className="py-2 pr-2">{ewb.transport.vehicleNumber || '—'}</td>
                        <td className="py-2 pr-2 text-right">{formatInr(ewb.totals.total)}</td>
                        <td className="py-2 capitalize">{ewb.status.replace(/_/g, ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-sm text-ink-soft">No e-way bills in this period.</p>}
          </section>
        </div>
      ) : (
        <Empty icon="chart" title="Nothing in this period" body={badRange ? 'Fix the dates above.' : 'Saved invoices and e-way bills of this GSTIN in the period appear here.'} />
      )}
    </div>
  );
}
