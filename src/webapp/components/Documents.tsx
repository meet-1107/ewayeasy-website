'use client';
import Link from 'next/link';
import { amountInWords, ewbStatusMeta, formatDate, formatInr, invoiceTotals, lineTax, liveEwbStatus, type EwbRecord, type Invoice } from '../shared/domain';
import { code128Digits } from '../shared/code128';
import { Icon, Pill, type IconName } from '../ui';

/** Numbered steps of a flow (used by the e-way bill and invoice editors). */
export function ProgressStepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-start">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center text-center">
            {index > 0 ? <span className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${done || active ? 'bg-ew-primary' : 'bg-ew-line'}`} aria-hidden /> : null}
            <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full border-2 text-sm font-bold ${done ? 'border-ew-primary bg-ew-primary text-white' : active ? 'border-ew-primary bg-ew-primary text-white' : 'border-ew-line bg-white text-ink-soft'}`}>
              {done ? <Icon name="check" className="h-4 w-4" /> : index + 1}
            </span>
            <span className={`mt-1.5 text-xs sm:text-sm ${active ? 'font-semibold text-ink' : 'text-ink-soft'}`}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** One side of a movement: seller / dispatch place, or buyer / delivery place. */
export function PartyDetailsCard({ title, icon = 'building', name, gstin, address, state, pincode }: { title: string; icon?: IconName; name: string; gstin?: string; address?: string; state?: string; pincode?: string }) {
  const place = [address, [state, pincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ');
  return (
    <div className="overflow-hidden rounded-xl border border-ew-line bg-white">
      <div className="flex items-center gap-2 border-b border-ew-line bg-ew-bg px-4 py-2.5 text-sm font-semibold text-ink">
        <Icon name={icon} className="h-4 w-4 text-ew-primary" />{title}
      </div>
      <div className="grid gap-1 px-4 py-3">
        <p className="font-bold text-ink">{name || '—'}</p>
        {gstin ? <p className="text-sm text-ink-soft">GSTIN: <span className="font-medium tracking-wide text-ink">{gstin}</span></p> : <p className="text-sm text-ink-faint">Unregistered (no GSTIN)</p>}
        {place ? <p className="flex items-start gap-1.5 text-sm text-ink-soft"><Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-ew-secondary" />{place}</p> : null}
      </div>
    </div>
  );
}

type GoodsLine = { description: string; hsn: string; quantity: string; unit: string; taxablePaise: number; taxRate: number };

/** The goods of an invoice or e-way bill (read-only). */
export function GoodsDetailsTable({ lines }: { lines: GoodsLine[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-ew-line">
      <table className="w-full min-w-[520px] text-sm">
        <thead className="bg-ew-bg text-left text-ink-soft">
          <tr>
            <th className="px-3 py-2.5 font-semibold">#</th>
            <th className="px-3 py-2.5 font-semibold">Product / HSN</th>
            <th className="px-3 py-2.5 text-right font-semibold">Quantity</th>
            <th className="px-3 py-2.5 font-semibold">Unit</th>
            <th className="px-3 py-2.5 text-right font-semibold">GST</th>
            <th className="px-3 py-2.5 text-right font-semibold">Taxable value</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={index} className="border-t border-ew-line">
              <td className="px-3 py-2.5 text-ink-soft">{index + 1}</td>
              <td className="px-3 py-2.5 text-ink">{line.description || '—'}{line.hsn ? <span className="text-ink-faint"> / {line.hsn}</span> : null}</td>
              <td className="px-3 py-2.5 text-right">{line.quantity}</td>
              <td className="px-3 py-2.5">{line.unit}</td>
              <td className="px-3 py-2.5 text-right">{line.taxRate}%</td>
              <td className="px-3 py-2.5 text-right font-medium">{formatInr(line.taxablePaise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-2 text-[13px] sm:grid-cols-[130px_1fr]">
      <span className="text-ink-soft">{label}</span>
      <span className="break-words font-medium text-ink">: {value || '—'}</span>
    </div>
  );
}

/** Code 128 barcode of the e-way bill number, as printed on the bill. */
function Barcode({ digits }: { digits: string }) {
  let widths: number[] = [];
  try {
    widths = code128Digits(digits);
  } catch {
    return null;
  }
  let x = 0;
  const rects: { x: number; w: number }[] = [];
  widths.forEach((width, index) => {
    if (index % 2 === 0) rects.push({ x, w: width });
    x += width;
  });
  return (
    <svg viewBox={`0 0 ${x} 40`} className="h-12 w-full max-w-[300px]" preserveAspectRatio="none" role="img" aria-label={`Barcode ${digits}`}>
      {rects.map((rect, index) => <rect key={index} x={rect.x} y={0} width={rect.w} height={40} fill="#111" />)}
    </svg>
  );
}

/** A generated e-way bill, laid out like the printed bill (no emblems or government marks). */
export function EWayBillPreview({ ewb, compact = false }: { ewb: EwbRecord; compact?: boolean }) {
  const status = ewbStatusMeta(liveEwbStatus(ewb));
  const goods = ewb.lines.map((line) => `${line.description}${line.hsn ? ` (HSN ${line.hsn})` : ''}, ${line.quantity} ${line.unit}`).join('; ');
  return (
    <div className="rounded-xl border border-ew-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-ew-line pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">e-Way Bill</p>
          <p className="text-lg font-bold tracking-wide text-ink">{ewb.ewbNumber}</p>
        </div>
        <Pill tone={status.tone}>{status.label}</Pill>
      </div>
      <div className="grid gap-1 border-b border-ew-line py-3">
        <Row label="Generated" value={formatDate(ewb.generatedAt, true)} />
        <Row label="Valid upto" value={formatDate(ewb.validUntil, true)} />
        <Row label="Invoice" value={`${ewb.invoiceNumber} · ${formatDate(ewb.invoiceDate)}`} />
      </div>
      <div className="grid gap-1 border-b border-ew-line py-3">
        <p className="mb-1 text-sm font-bold text-ink">Part - A</p>
        <Row label="GSTIN" value={ewb.sellerGstin} />
        <Row label="From" value={`${ewb.sellerName}, ${ewb.dispatch?.place || ewb.fromState}`} />
        <Row label="To" value={`${ewb.buyerName}, ${ewb.delivery?.place || ewb.toState}`} />
        {!compact ? <Row label="Value" value={formatInr(ewb.totals.total)} /> : null}
      </div>
      {!compact ? (
        <div className="grid gap-1 border-b border-ew-line py-3">
          <p className="mb-1 text-sm font-bold text-ink">Part - B</p>
          <Row label="Transporter ID" value={ewb.transport.transporterId} />
          <Row label="Vehicle No." value={ewb.transport.vehicleNumber} />
          <Row label="Mode" value={ewb.transport.mode} />
          <Row label="Distance" value={ewb.transport.distanceKm ? `${ewb.nicDistanceKm ?? ewb.transport.distanceKm} km` : ''} />
        </div>
      ) : null}
      {!compact ? (
        <div className="grid gap-1 border-b border-ew-line py-3">
          <p className="mb-1 text-sm font-bold text-ink">Goods</p>
          <p className="text-[13px] text-ink">{goods || '—'}</p>
        </div>
      ) : null}
      <div className="flex justify-center pt-3"><Barcode digits={ewb.ewbNumber} /></div>
    </div>
  );
}

/** A sales invoice laid out as a document (read-only). */
export function InvoicePreview({ invoice }: { invoice: Invoice }) {
  const totals = invoiceTotals(invoice);
  return (
    <article className="rounded-xl border border-ew-line bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-ew-line pb-4">
        <div>
          <p className="text-lg font-bold text-ink">{invoice.sellerName}</p>
          <p className="text-sm text-ink-soft">{[invoice.sellerAddress, [invoice.sellerState, invoice.sellerPincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ')}</p>
          {invoice.sellerGstin ? <p className="text-sm text-ink-soft">GSTIN: <span className="font-medium text-ink">{invoice.sellerGstin}</span></p> : null}
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-ew-secondary">{invoice.documentType || 'Tax invoice'}</p>
          <p className="text-base font-bold text-ink">{invoice.invoiceNumber || 'No number yet'}</p>
          <p className="text-sm text-ink-soft">{formatDate(invoice.invoiceDate)}</p>
        </div>
      </header>
      <section className="grid gap-4 border-b border-ew-line py-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Bill to</p>
          <p className="font-semibold text-ink">{invoice.buyerName || '—'}</p>
          <p className="text-sm text-ink-soft">{[invoice.buyerAddress, [invoice.buyerState, invoice.buyerPincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ')}</p>
          {invoice.buyerGstin ? <p className="text-sm text-ink-soft">GSTIN: <span className="font-medium text-ink">{invoice.buyerGstin}</span></p> : null}
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Place of supply</p>
          <p className="text-sm text-ink">{invoice.placeOfSupply || invoice.buyerState || '—'}</p>
          {invoice.vehicleNumber ? <p className="mt-1 text-sm text-ink-soft">Vehicle: <span className="font-medium text-ink">{invoice.vehicleNumber}</span></p> : null}
          {invoice.ewbNumber ? <p className="mt-1 text-sm text-ink-soft">E-way bill: <span className="font-medium text-ink">{invoice.ewbNumber}</span></p> : null}
        </div>
      </section>
      <div className="overflow-x-auto py-4">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="text-left text-ink-soft">
            <tr className="border-b border-ew-line">
              <th className="py-2 pr-2 font-semibold">Item</th>
              <th className="py-2 pr-2 font-semibold">HSN</th>
              <th className="py-2 pr-2 text-right font-semibold">Qty</th>
              <th className="py-2 pr-2 text-right font-semibold">Rate</th>
              <th className="py-2 pr-2 text-right font-semibold">GST</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line) => (
              <tr key={line.id} className="border-b border-ew-line/70">
                <td className="py-2 pr-2 text-ink">{line.description || '—'}</td>
                <td className="py-2 pr-2 text-ink-soft">{line.hsn}</td>
                <td className="py-2 pr-2 text-right">{line.quantity} {line.unit}</td>
                <td className="py-2 pr-2 text-right">{line.unitPricePaise !== undefined ? formatInr(line.unitPricePaise) : '—'}</td>
                <td className="py-2 pr-2 text-right">{line.taxRate}% · {formatInr(lineTax(line))}</td>
                <td className="py-2 text-right font-medium">{formatInr(line.taxablePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="ml-auto grid max-w-xs gap-1 text-sm">
        <div className="flex justify-between"><span className="text-ink-soft">Taxable value</span><span>{formatInr(totals.taxable)}</span></div>
        {totals.cgst ? <div className="flex justify-between"><span className="text-ink-soft">CGST</span><span>{formatInr(totals.cgst)}</span></div> : null}
        {totals.sgst ? <div className="flex justify-between"><span className="text-ink-soft">SGST</span><span>{formatInr(totals.sgst)}</span></div> : null}
        {totals.igst ? <div className="flex justify-between"><span className="text-ink-soft">IGST</span><span>{formatInr(totals.igst)}</span></div> : null}
        {totals.roundOff ? <div className="flex justify-between"><span className="text-ink-soft">Round off</span><span>{formatInr(totals.roundOff)}</span></div> : null}
        <div className="mt-1 flex justify-between border-t border-ew-line pt-2 text-base font-bold"><span>Total</span><span>{formatInr(totals.total)}</span></div>
      </section>
      <p className="mt-3 text-xs text-ink-soft">{amountInWords(totals.total)}</p>
    </article>
  );
}

export type ActivityItem = { key: string; title: string; detail: string; at: string; href: string };

/** Timeline of the latest invoices and e-way bills. */
export function RecentActivity({ items, formatAt }: { items: ActivityItem[]; formatAt: (iso: string) => string }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-ink-soft">No invoices or e-way bills yet for this GSTIN.</p>;
  return (
    <ol className="relative grid gap-4 pl-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:bg-ew-mint-strong">
      {items.map((item) => (
        <li key={item.key} className="relative">
          <span className="absolute -left-6 top-1 h-4 w-4 rounded-full border-[3px] border-white bg-ew-secondary shadow" aria-hidden />
          <Link href={item.href} className="block rounded-lg hover:bg-ew-bg">
            <span className="block text-sm font-medium text-ink">{item.title}</span>
            <span className="block text-xs text-ink-soft">{item.detail} · {formatAt(item.at)}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
