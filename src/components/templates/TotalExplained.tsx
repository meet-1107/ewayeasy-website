'use client';
/** @jsxRuntime automatic */
// "How this total is worked out": the steps behind the total, read from the same DocumentTotals that the
// document prints. Nothing is calculated here.
import { memo } from 'react';
import { GST_STATES } from '@/components/tools/invoice/states';
import { type DocumentTotals } from '@/lib/templates/calc';
import { formatMoney } from '@/lib/templates/currencies';
import { fmtRate } from '@/lib/templates/render';

const stateName = (code: string) => GST_STATES.find((s) => s.code === code)?.name ?? '';

function reason(sellerState: string, placeOfSupply: string): string {
  const from = stateName(sellerState), to = stateName(placeOfSupply);
  if (!from || !to) return 'Select the seller’s state and the place of supply. Until then the tax is shown as CGST and SGST.';
  if (sellerState === placeOfSupply) return `The seller’s state and the place of supply are both ${from}, so CGST and SGST are charged, half of the rate each.`;
  return `The seller’s state is ${from} and the place of supply is ${to}. They are different, so IGST is charged.`;
}

function TotalExplained({ totals: t, sellerState, placeOfSupply, otherLabel }: { totals: DocumentTotals; sellerState: string; placeOfSupply: string; otherLabel: string }) {
  const money = (v: number) => formatMoney(v, t.currency);
  const gst = t.mode === 'india-gst';
  const intra = gst && t.supply === 'intra';
  const taxed = t.breakdown.filter((r) => r.rateBp > 0);
  const row = (label: string, value: string, strong = false) => (
    <div className={`flex items-baseline justify-between gap-3 py-1.5 ${strong ? 'font-bold text-ink' : ''}`}>
      <dt>{label}</dt>
      <dd className="shrink-0 tabular-nums">{value}</dd>
    </div>
  );
  return (
    <details className="no-print rounded-2xl border border-brand-900/10 bg-white p-3.5 text-sm text-ink-soft">
      <summary className="flex min-h-[28px] cursor-pointer items-center font-semibold text-ink">How this total is worked out</summary>
      {t.lines.length === 0 ? <p className="mt-2">Add an item with a price to see the steps.</p> : (
        <div className="mt-2 space-y-3">
          {gst && <p>{reason(sellerState, placeOfSupply)}</p>}
          <dl className="divide-y divide-brand-900/10">
            {row('Quantity × rate, all items', money(t.gross))}
            {t.discount > 0 && row('Less discount', `− ${money(t.discount)}`)}
            {t.discount > 0 && row('Value of the items', money(t.subtotal))}
            {t.freight > 0 && row('Freight', money(t.freight))}
            {t.insurance > 0 && row('Insurance', money(t.insurance))}
            {t.other > 0 && row(otherLabel.trim() || 'Other charges', money(t.other))}
          </dl>
          {taxed.length > 0 && (
            <ul className="space-y-2 rounded-xl bg-cream p-3">
              {taxed.map((r) => (
                <li key={r.rateBp}>
                  <span className="flex items-baseline justify-between gap-3 font-semibold text-ink">
                    <span className="tabular-nums">{money(r.taxable)} × {fmtRate(r.rateBp)}</span>
                    <span className="shrink-0 tabular-nums">{money(r.tax)}</span>
                  </span>
                  {intra && <span className="block tabular-nums">CGST {fmtRate(r.rateBp / 2)} = {money(r.cgst)}, SGST/UTGST {fmtRate(r.rateBp / 2)} = {money(r.sgst)}</span>}
                  {t.igst > 0 && <span className="block tabular-nums">IGST {fmtRate(r.rateBp)} = {money(r.igst)}</span>}
                </li>
              ))}
            </ul>
          )}
          <dl className="divide-y divide-brand-900/10">
            {t.tax > 0 && row(intra ? 'CGST + SGST/UTGST' : t.igst > 0 ? 'IGST' : t.taxLabel, money(t.tax))}
            {t.roundOff !== 0 && row('Round off', `${t.roundOff < 0 ? '−' : '+'} ${money(Math.abs(t.roundOff))}`)}
            {row('Total', money(t.total), true)}
          </dl>
          {taxed.length > 0 && <p className="text-xs">Tax is rounded on each item, so the last paisa can differ from one multiplication of the full amount.</p>}
        </div>
      )}
    </details>
  );
}
export default memo(TotalExplained);
