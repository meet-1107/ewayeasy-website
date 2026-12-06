'use client';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/webapp/store';
import { formatDate, formatInr } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { EWayBillPreview, GoodsDetailsTable, PartyDetailsCard } from '@/webapp/components/Documents';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty } from '@/webapp/ui';

/** One e-way bill (?id=…): the bill, its parties, goods and history. */
export default function EwbViewPage() {
  const store = useStore();
  const id = useSearchParams().get('id') ?? '';
  const ewb = store.ewbs.find((item) => item.id === id);
  if (!ewb) {
    return (
      <div>
        <PageHeader icon="truck" title="E-way bill" />
        <Empty icon="truck" title="E-way bill not found" body={store.ewbsFetchedAt ? 'It may belong to another account.' : 'Still loading your bills…'} action={<SecondaryButton href="/app/eway-bill/history">Back to E-Way Bills</SecondaryButton>} />
      </div>
    );
  }
  const invoice = store.invoices.find((item) => item.id === ewb.invoiceId);
  return (
    <div>
      <PageHeader icon="truck" title={`E-Way Bill ${ewb.ewbNumber}`} subtitle={`${ewb.sellerName} → ${ewb.buyerName}`} actions={<>
        <SecondaryButton href="/app/eway-bill/history" icon="history">All bills</SecondaryButton>
        {invoice ? <PrimaryButton href={`/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`} icon="file">View invoice</PrimaryButton> : null}
      </>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="grid content-start gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <PartyDetailsCard title="From (Dispatch From)" name={ewb.sellerName} gstin={ewb.sellerGstin} address={ewb.dispatch?.place ?? invoice?.sellerAddress} state={ewb.dispatch?.state ?? ewb.fromState} pincode={ewb.dispatch?.pincode ?? invoice?.sellerPincode} />
            <PartyDetailsCard title="To (Ship To)" name={ewb.buyerName} gstin={ewb.buyerGstin} address={ewb.delivery?.place ?? invoice?.buyerAddress} state={ewb.delivery?.state ?? ewb.toState} pincode={ewb.delivery?.pincode ?? invoice?.buyerPincode} />
          </div>
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-3 text-base font-bold text-ink">Goods details</h2>
            <GoodsDetailsTable lines={ewb.lines} />
            <p className="mt-2 text-right text-sm text-ink-soft">Taxable {formatInr(ewb.totals.taxable)} · Tax {formatInr(ewb.totals.tax)} · <span className="font-semibold text-ink">Total {formatInr(ewb.totals.total)}</span></p>
          </section>
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-3 text-base font-bold text-ink">History</h2>
            <ol className="grid gap-2">
              {[...ewb.history].reverse().map((entry, index) => (
                <li key={index} className="flex flex-wrap gap-x-3 text-sm">
                  <span className="font-medium text-ink">{entry.action}</span>
                  <span className="text-ink-soft">{entry.detail}</span>
                  <span className="text-ink-faint">{formatDate(entry.at, true)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div><EWayBillPreview ewb={ewb} /></div>
      </div>
    </div>
  );
}
