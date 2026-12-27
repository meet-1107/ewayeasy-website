'use client';
import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { LogoMark } from '@/components/Logo';
import { amountInWords, ewbStatusMeta, formatDate, formatInr, formatRoundOff, hasDispatch, hasShipTo, invoiceAccent, invoiceCharges, invoiceTotals, lineTax, liveEwbStatus, noteAgainstText, type EwbRecord, type Invoice } from '../shared/domain';
import { code128Digits } from '../shared/code128';
import { ewbSheet, qrPath } from '../shared/ewb-sheet';
import { Icon, Pill, type IconName } from '../ui';

/** Numbered steps of a flow (used by the e-way bill and invoice editors). */
export function ProgressStepper({ steps, current, onStep }: { steps: string[]; current: number; onStep?: (index: number) => void }) {
  return (
    <ol className="flex items-start">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        const canGo = Boolean(onStep && done);
        const body = (
          <>
            <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full border-2 text-sm font-bold ${done || active ? 'border-ew-primary bg-ew-primary text-white' : 'border-ew-line bg-white text-ink-soft'}`}>
              {done ? <Icon name="check" className="h-4 w-4" /> : index + 1}
            </span>
            <span className={`mt-1.5 text-xs sm:text-sm ${active ? 'font-semibold text-ink' : 'text-ink-soft'}`}>{step}</span>
          </>
        );
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center text-center" aria-current={active ? 'step' : undefined}>
            {index > 0 ? <span className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${done || active ? 'bg-ew-primary' : 'bg-ew-line'}`} aria-hidden /> : null}
            {canGo ? <button type="button" onClick={() => onStep!(index)} className="flex flex-col items-center hover:opacity-80">{body}</button> : body}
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

/** Code 128 barcode of the e-way bill number, as printed on the bill (shared/code128). */
function Barcode({ digits }: { digits: string }) {
  const rects = useMemo(() => {
    let widths: number[] = [];
    try {
      widths = code128Digits(digits);
    } catch {
      return null;
    }
    let x = 0;
    const out: { x: number; w: number }[] = [];
    widths.forEach((width, index) => {
      if (index % 2 === 0) out.push({ x, w: width });
      x += width;
    });
    return { out, width: x };
  }, [digits]);
  if (!rects) return null;
  return (
    <svg viewBox={`0 0 ${rects.width} 40`} className="h-12 w-full max-w-[300px]" preserveAspectRatio="none" role="img" aria-label={`Barcode ${digits}`}>
      {rects.out.map((rect, index) => <rect key={index} x={rect.x} y={0} width={rect.w} height={40} fill="#111" />)}
    </svg>
  );
}

/** QR code of the bill (bill number / GSTIN / time, as on the portal's print), drawn from shared/ewb-sheet. */
function QrCode({ text, className = 'h-24 w-24' }: { text: string; className?: string }) {
  const qr = useMemo(() => qrPath(text), [text]);
  return (
    <svg viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`} className={className} shapeRendering="crispEdges" role="img" aria-label="E-way bill QR code">
      <rect x={-2} y={-2} width={qr.size + 4} height={qr.size + 4} fill="#fff" />
      <path d={qr.d} fill="#000" />
    </svg>
  );
}

/**
 * A generated e-way bill laid out like the portal's print (EWB-01), from the same model as the
 * app's preview and PDF (ewbSheet): QR, header, Part A, Part B and the barcode. No emblem.
 */
export function EWayBillPreview({ ewb, invoice, compact = false }: { ewb: EwbRecord; invoice?: Invoice | null; compact?: boolean }) {
  const sheet = useMemo(() => ewbSheet(ewb, invoice), [ewb, invoice]);
  const status = ewbStatusMeta(liveEwbStatus(ewb));
  const sandbox = ewb.provider === 'sandbox';
  const row = ([label, value]: [string, string], big = false) => (
    <div key={label} className="grid grid-cols-[minmax(110px,38%)_1fr] gap-2 border-t border-ew-line px-3 py-1.5 text-[13px]">
      <span className="text-ink-soft">{label}</span>
      <span className={`break-words font-semibold text-ink ${big ? 'text-base tracking-wide' : ''}`}>{value || '—'}</span>
    </div>
  );
  return (
    <div className="relative overflow-hidden rounded-xl border border-ew-line bg-white text-ink shadow-sm">
      {sheet.stamp ? <div className="pointer-events-none absolute inset-x-0 top-1/3 -rotate-12 text-center text-5xl font-extrabold text-red-600/15" aria-hidden>{sheet.stamp}</div> : null}
      <div className="flex items-center justify-between gap-3 px-3 py-3">
        <div>
          <p className="text-lg font-bold">e-Way Bill</p>
          <div className="mt-1 flex flex-wrap gap-1.5"><Pill tone={status.tone}>{status.label}</Pill>{sandbox ? <Pill tone="red">Test bill · not valid</Pill> : null}</div>
        </div>
        <QrCode text={sheet.qrText} className={compact ? 'h-16 w-16' : 'h-24 w-24'} />
      </div>
      {sheet.header.map((item, index) => (compact && index > 4 ? null : row(item, index === 0)))}
      <p className="border-t border-ew-line bg-ew-bg px-3 py-1.5 text-sm font-bold">Part - A</p>
      {(compact ? sheet.partA.slice(0, 4) : sheet.partA).map((item) => row(item))}
      {!compact ? (
        <>
          <p className="border-t border-ew-line bg-ew-bg px-3 py-1.5 text-sm font-bold">Part - B</p>
          <div className="overflow-x-auto border-t border-ew-line">
            <table className="w-full min-w-[460px] text-[12px]">
              <thead className="text-left text-ink-soft">
                <tr><th className="px-3 py-1.5 font-semibold">Mode</th><th className="px-2 py-1.5 font-semibold">Vehicle / Trans Doc No &amp; Dt.</th><th className="px-2 py-1.5 font-semibold">From</th><th className="px-2 py-1.5 font-semibold">Entered Date</th><th className="px-2 py-1.5 font-semibold">Entered By</th></tr>
              </thead>
              <tbody>
                {sheet.partB.length ? sheet.partB.map((item, index) => (
                  <tr key={index} className="border-t border-ew-line"><td className="px-3 py-1.5">{item.mode}</td><td className="px-2 py-1.5 font-semibold">{item.vehicle || '—'}</td><td className="px-2 py-1.5">{item.from}</td><td className="px-2 py-1.5">{item.enteredDate}</td><td className="px-2 py-1.5">{item.enteredBy}</td></tr>
                )) : <tr className="border-t border-ew-line"><td colSpan={5} className="px-3 py-2 text-ink-soft">Part-B (vehicle) not entered yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
      <div className="flex flex-col items-center gap-1 border-t border-ew-line px-3 py-3">
        <Barcode digits={ewb.ewbNumber} />
        <span className="text-xs tracking-widest">{ewb.ewbNumber}</span>
      </div>
    </div>
  );
}

/**
 * A sales invoice laid out like the app's invoice preview and printed copy (components/InvoicePreview
 * and documents.ts invoiceHtml): seller, document type and number, bill to / ship to, products,
 * totals, amount in words, bank, transport, notes, signatory. Our logo, no other marks.
 */
export function InvoicePreview({ invoice }: { invoice: Invoice }) {
  const totals = invoiceTotals(invoice);
  const charges = invoiceCharges(invoice);
  const cashPercent = Number(invoice.cashDiscountPercent) || 0;
  const accent = invoiceAccent(invoice);
  const lines = invoice.lines.filter((line) => line.description.trim() || line.taxablePaise);
  const shipTo = hasShipTo(invoice);
  const party = (title: string, name: string, gstin: string, address: string, state: string, pincode: string) => (
    <div className="rounded-lg border border-ew-line p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">{title}</p>
      <p className="mt-0.5 font-bold text-ink">{name || '—'}</p>
      {address ? <p className="text-xs text-ink-soft">{address}</p> : null}
      <p className="text-xs text-ink-soft">{[state, pincode].filter(Boolean).join(' ') || '—'}</p>
      <p className="mt-0.5 text-xs text-ink">GSTIN: <span className="font-semibold">{gstin || 'Unregistered'}</span></p>
    </div>
  );
  const money = (label: string, value: ReactNode, strong = false) => (
    <div className={`flex justify-between gap-3 ${strong ? 'mt-1 border-t-2 pt-2 text-base font-bold text-ink' : 'text-ink-soft'}`} style={strong ? { borderColor: accent } : undefined}><span>{label}</span><span className={strong ? '' : 'font-medium text-ink'}>{value}</span></div>
  );
  return (
    <article className="rounded-xl border border-ew-line bg-white p-4 text-sm shadow-sm sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b-[3px] pb-3" style={{ borderColor: accent }}>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold" style={{ color: accent }}>{invoice.sellerName || 'Your business'}</p>
          {invoice.sellerAddress ? <p className="text-xs text-ink-soft">{invoice.sellerAddress}</p> : null}
          <p className="text-xs text-ink-soft">{invoice.sellerState} {invoice.sellerPincode}{invoice.sellerGstin.trim() ? ` · GSTIN ${invoice.sellerGstin}` : ''}</p>
          {hasDispatch(invoice) ? <p className="text-xs text-ink-soft">Dispatch from: {invoice.dispatchFrom || invoice.sellerAddress}, {invoice.dispatchState} {invoice.dispatchPincode}</p> : null}
        </div>
        <div className="text-right">
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-ink-soft"><LogoMark className="h-5 w-5" /><span>Eway<span className="text-ew-gold">Easy</span></span></span>
          <p className="text-base font-extrabold uppercase tracking-wide text-ink">{invoice.documentType || 'Tax invoice'}</p>
          <p className="font-bold text-ink">{invoice.invoiceNumber || 'No number'}</p>
          <p className="text-xs text-ink-soft">{formatDate(invoice.invoiceDate)}</p>
        </div>
      </header>
      {/* Credit / debit note: the invoice it is against, on its own line (as on the PDF). */}
      {noteAgainstText(invoice) ? <p className="mt-2 rounded-md bg-ew-bg px-3 py-1.5 text-xs font-semibold text-ink">{noteAgainstText(invoice)}</p> : null}
      <section className="mt-3 grid gap-2 sm:grid-cols-2">
        {party('Bill to', invoice.buyerName, invoice.buyerGstin, invoice.buyerAddress, invoice.buyerState, invoice.buyerPincode)}
        {party('Ship to', (shipTo && invoice.shipToName?.trim()) || invoice.buyerName, (shipTo && invoice.shipToGstin?.trim()) || invoice.buyerGstin, shipTo ? invoice.shipTo || invoice.buyerAddress : invoice.buyerAddress, shipTo ? invoice.shipToState : invoice.buyerState, shipTo ? invoice.shipToPincode : invoice.buyerPincode)}
      </section>
      <p className="mt-2 text-xs text-ink-soft">Place of supply: <span className="font-semibold text-ink">{invoice.placeOfSupply || invoice.buyerState || '—'}</span> · {invoice.supplyType === 'intra' ? 'Intra-state (CGST + SGST)' : 'Inter-state (IGST)'}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-[11px] sm:text-xs">
          <thead className="bg-ew-primary text-left text-white">
            <tr>
              <th className="px-2 py-2 font-semibold">#</th>
              <th className="px-2 py-2 font-semibold">Description</th>
              <th className="px-2 py-2 font-semibold">HSN</th>
              <th className="px-2 py-2 text-right font-semibold">Qty</th>
              <th className="px-2 py-2 text-right font-semibold">Rate</th>
              <th className="px-2 py-2 text-right font-semibold">GST</th>
              <th className="px-2 py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.length ? lines.map((line, index) => (
              <tr key={line.id} className="border-b border-ew-line">
                <td className="px-2 py-2 text-ink-soft">{index + 1}</td>
                <td className="px-2 py-2 text-ink">{line.description || '—'}{line.discountPaise ? <span className="block text-ink-faint">Discount {formatInr(line.discountPaise)}</span> : null}</td>
                <td className="px-2 py-2 text-ink-soft">{line.hsn}</td>
                <td className="px-2 py-2 text-right">{line.quantity} {line.unit}</td>
                <td className="px-2 py-2 text-right">{line.unitPricePaise ? formatInr(line.unitPricePaise) : '—'}</td>
                <td className="px-2 py-2 text-right">{line.taxRate}%<span className="block text-ink-faint">{formatInr(lineTax(line))}</span></td>
                <td className="px-2 py-2 text-right font-semibold">{formatInr(line.taxablePaise + lineTax(line))}</td>
              </tr>
            )) : <tr><td colSpan={7} className="px-2 py-4 text-center text-ink-faint">No products added.</td></tr>}
          </tbody>
        </table>
      </div>
      <section className="mt-3 grid gap-4 sm:grid-cols-2">
        <div className="grid content-start gap-2 text-xs">
          <div><p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">Amount in words</p><p className="text-ink">{amountInWords(totals.total)}</p></div>
          {invoice.bank ? (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">Bank details</p>
              <p className="font-semibold text-ink">{invoice.bank.accountName}</p>
              <p className="text-ink-soft">{invoice.bank.bankName}{invoice.bank.branch ? `, ${invoice.bank.branch}` : ''}</p>
              <p className="text-ink-soft">A/c {invoice.bank.accountNumber} · IFSC {invoice.bank.ifsc}{invoice.bank.upiId ? ` · UPI ${invoice.bank.upiId}` : ''}</p>
            </div>
          ) : null}
          {invoice.notes ? <div><p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">Notes</p><p className="whitespace-pre-line text-ink-soft">{invoice.notes}</p></div> : null}
        </div>
        <div className="grid content-start gap-1 rounded-lg bg-ew-bg p-3 text-[13px]">
          {charges.length ? <>{money('Goods value', formatInr(totals.goodsTaxable))}{charges.map((charge) => <div key={charge.id}>{money(`${charge.name || 'Charges'} (${charge.taxRate}% GST)`, formatInr(charge.amountPaise))}</div>)}</> : null}
          {totals.cashDiscount ? <>{money('Subtotal', formatInr(totals.subtotal))}{money(cashPercent > 0 ? `Cash discount (${cashPercent}%)` : 'Cash discount', `−${formatInr(totals.cashDiscount)}`)}</> : null}
          {money('Taxable value', formatInr(totals.taxable))}
          {invoice.supplyType === 'intra' ? <>{money('CGST', formatInr(totals.cgst))}{money('SGST', formatInr(totals.sgst))}</> : money('IGST', formatInr(totals.igst))}
          {totals.roundOff ? money('Round off', formatRoundOff(totals.roundOff)) : null}
          {money('Total', formatInr(totals.total), true)}
        </div>
      </section>
      {invoice.vehicleNumber || invoice.transporterName || invoice.ewbNumber ? (
        <div className="mt-3 rounded-lg border border-ew-line p-3 text-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">Transport</p>
          <p className="text-ink">{invoice.transportMode} · Vehicle {invoice.vehicleNumber || '—'} · {invoice.distanceKm || '—'} km{invoice.transporterName ? ` · ${invoice.transporterName}${invoice.transporterId ? ` (${invoice.transporterId})` : ''}` : ''}</p>
          {invoice.ewbNumber ? <p className="mt-0.5 text-ink">E-way bill: <span className="font-semibold">{invoice.ewbNumber}</span></p> : null}
        </div>
      ) : null}
      <footer className="mt-6 flex items-end justify-between gap-3 text-[11px]">
        <span className="text-ink-faint">Computer-generated document.</span>
        <span className="min-w-[150px] border-t border-ink-faint pt-1 text-center text-ink-soft">For {invoice.sellerName || 'your business'}<br />Authorised signatory</span>
      </footer>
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
