'use client';
import { useMemo, useState } from 'react';
import { playStoreHref } from '@/lib/site';
import { useStore, useScopedRecords } from '@/webapp/store';
import { formatDate, formatInr, invoiceTotals } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { GoodsDetailsTable, PartyDetailsCard, ProgressStepper } from '@/webapp/components/Documents';
import { FormSelect } from '@/webapp/components/FormInput';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { useBillCost } from '@/webapp/components/WalletCard';
import { Empty, Icon, Notice, plural } from '@/webapp/ui';

/**
 * Step 1 of generating an e-way bill: choose a saved invoice that still needs one and check its
 * parties and goods. (Transport details and the generate call are added in part 2.)
 */
export default function GenerateEwbPage() {
  const store = useStore();
  const { invoices } = useScopedRecords();
  const cost = useBillCost();
  const pending = useMemo(() => invoices.filter((invoice) => invoice.status === 'ready' && invoice.ewbRequired !== false).sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate)), [invoices]);
  const [selectedId, setSelectedId] = useState('');
  const selected = pending.find((invoice) => invoice.id === selectedId) ?? pending[0];
  const verified = store.credentials?.some((item) => item.gstin.toUpperCase() === store.activeGstin.toUpperCase() && item.status === 'verified');
  const play = playStoreHref('webapp_generate');

  return (
    <div>
      <PageHeader icon="zap" title="Generate E-Way Bill" subtitle={cost !== null ? `From a saved sales invoice · ${plural(cost, 'credit')} per e-way bill` : 'From a saved sales invoice'} />
      {store.credentials && !verified && store.config?.ewbCredentialsRequired !== false ? (
        <div className="mb-4"><Notice tone="warning" title="API login needed for this GSTIN" action={<PrimaryButton href="/app/api-login" icon="key">Set up API login</PrimaryButton>}>E-way bills for {store.activeGstin || 'this GSTIN'} are filed with the API login you create once on the e-way bill portal.</Notice></div>
      ) : null}
      <div className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
        <ProgressStepper steps={['Invoice Details', 'Transport Details', 'Review & Generate']} current={0} />
        <div className="mt-6 grid gap-5">
          <h2 className="text-lg font-bold text-ink">1. Select invoice</h2>
          {pending.length && selected ? (
            <>
              <FormSelect
                label="Saved invoice waiting for an e-way bill"
                name="invoice"
                value={selected.id}
                onChange={(event) => setSelectedId(event.target.value)}
                options={pending.map((invoice) => ({ value: invoice.id, label: `${invoice.invoiceNumber || 'No number'} · ${invoice.buyerName || 'No buyer'} · ${formatInr(invoiceTotals(invoice).total)} · ${formatDate(invoice.invoiceDate)}` }))}
              />
              <h2 className="text-lg font-bold text-ink">2. Consignor &amp; consignee details</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <PartyDetailsCard title="From (Dispatch From)" name={selected.sellerName} gstin={selected.sellerGstin} address={selected.dispatchFrom || selected.sellerAddress} state={selected.dispatchState || selected.sellerState} pincode={selected.dispatchPincode || selected.sellerPincode} />
                <PartyDetailsCard title="To (Ship To)" name={selected.shipToName || selected.buyerName} gstin={selected.shipToGstin || selected.buyerGstin} address={selected.shipTo || selected.buyerAddress} state={selected.shipToState || selected.buyerState} pincode={selected.shipToPincode || selected.buyerPincode} />
              </div>
              <h2 className="text-lg font-bold text-ink">3. Goods details</h2>
              <GoodsDetailsTable lines={selected.lines} />
              <div className="rounded-xl border border-ew-mint-strong bg-ew-mint p-4">
                <p className="flex items-center gap-2 font-semibold text-ink"><Icon name="phone" className="h-5 w-5 text-ew-primary" />Transport details and Generate are on the mobile app for now</p>
                <p className="mt-1 text-sm text-ink-soft">Open invoice {selected.invoiceNumber} in the E-Way Easy app to add the vehicle and generate the bill. It shows up here as soon as it is generated.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SecondaryButton href={`/app/sales-invoice/view?id=${encodeURIComponent(selected.id)}`} icon="file">View invoice</SecondaryButton>
                  {play ? <PrimaryButton href={play} external icon="external">Open in Google Play</PrimaryButton> : null}
                </div>
              </div>
            </>
          ) : (
            <Empty icon="file" title="No invoice is waiting for an e-way bill" body="Saved sales invoices of this GSTIN that need an e-way bill appear here." action={<PrimaryButton href="/app/sales-invoice/create" icon="plus">Create sales invoice</PrimaryButton>} />
          )}
        </div>
      </div>
    </div>
  );
}
