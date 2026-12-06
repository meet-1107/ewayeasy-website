'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useStore, useScopedRecords } from '@/webapp/store';
import { ewbStatusMeta, formatDate, formatInr, liveEwbStatus, relativeTime } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { GoldButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Icon, Pill } from '@/webapp/ui';

/** E-way bills of the selected GSTIN (GET /ewb, cached in the store). */
export default function EwbHistoryPage() {
  const store = useStore();
  const { ewbs } = useScopedRecords();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ewbs.filter((ewb) => !q || [ewb.ewbNumber, ewb.invoiceNumber, ewb.buyerName, ewb.buyerGstin, ewb.transport.vehicleNumber].some((value) => (value ?? '').toLowerCase().includes(q)));
  }, [ewbs, query]);
  const refresh = async () => {
    setRefreshing(true);
    await store.refreshEwbs({ full: true }).catch(() => undefined);
    setRefreshing(false);
  };
  return (
    <div>
      <PageHeader icon="history" title="E-Way Bills" subtitle={store.ewbsFetchedAt ? `Updated ${relativeTime(store.ewbsFetchedAt)}` : 'Bills generated from the web and the mobile app.'} actions={<>
        <SecondaryButton icon="refresh" loading={refreshing} onClick={() => void refresh()}>Refresh</SecondaryButton>
        <SecondaryButton href="/app/eway-bill/bulk" icon="listChecks">Bulk</SecondaryButton>
        <SecondaryButton href="/app/eway-bill/consolidate" icon="layers">Consolidate</SecondaryButton>
        <GoldButton href="/app/eway-bill/generate" icon="zap">Generate</GoldButton>
      </>} />
      <div className="relative mb-4 w-full sm:w-80">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="EWB no., invoice, buyer or vehicle" aria-label="Search e-way bills" className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
      </div>
      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl border border-ew-line bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-ew-bg text-left text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-semibold">EWB no.</th>
                <th className="px-4 py-3 font-semibold">Generated</th>
                <th className="px-4 py-3 font-semibold">Buyer</th>
                <th className="px-4 py-3 font-semibold">Vehicle</th>
                <th className="px-4 py-3 text-right font-semibold">Value</th>
                <th className="px-4 py-3 font-semibold">Valid upto</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((ewb) => {
                const meta = ewbStatusMeta(liveEwbStatus(ewb));
                return (
                  <tr key={ewb.id} className="border-t border-ew-line hover:bg-ew-bg/60">
                    <td className="px-4 py-3"><Link href={`/app/eway-bill/view?id=${encodeURIComponent(ewb.id)}`} className="font-semibold tracking-wide text-ew-primary hover:underline">{ewb.ewbNumber}</Link><span className="block text-xs text-ink-faint">Inv {ewb.invoiceNumber}</span></td>
                    <td className="px-4 py-3 text-ink-soft">{formatDate(ewb.generatedAt, true)}</td>
                    <td className="px-4 py-3"><span className="block text-ink">{ewb.buyerName}</span><span className="block text-xs text-ink-faint">{ewb.toState}</span></td>
                    <td className="px-4 py-3">{ewb.transport.vehicleNumber || '—'}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatInr(ewb.totals.total)}</td>
                    <td className="px-4 py-3 text-ink-soft">{formatDate(ewb.validUntil, true)}</td>
                    <td className="px-4 py-3"><Pill tone={meta.tone}>{meta.label}</Pill></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="truck" title={ewbs.length ? 'No bills match' : 'No e-way bills yet'} body={ewbs.length ? 'Try another search.' : 'E-way bills generated for this GSTIN, here or in the mobile app, appear in this list.'} action={ewbs.length ? undefined : <GoldButton href="/app/eway-bill/generate" icon="zap">Generate E-Way Bill</GoldButton>} />
      )}
    </div>
  );
}
