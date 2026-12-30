'use client';
/** @jsxRuntime automatic */
import { memo, useCallback, useMemo } from 'react';
import { formText } from '@/lib/formText';
import type { DocumentTotals, LineErrors } from '@/lib/templates/calc';
import { currencyInfo, formatMoney } from '@/lib/templates/currencies';
import { emptyLine, UNITS, type LineItem } from '@/lib/templates/model';
import type { TemplatePreset } from '@/lib/templates/presets';
import { Field } from './fields';

const GST_RATES = ['0', '0.25', '3', '5', '12', '18', '28', '40'];
const BTN = 'inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-brand-900/15 bg-white px-2.5 text-sm font-semibold text-ink-soft hover:border-brand-700 hover:text-brand-700 disabled:opacity-40 lg:h-9 lg:min-w-9';
const NO_ERRORS: LineErrors = {};

type Update = (change: (items: LineItem[]) => LineItem[]) => void;

interface RowProps {
  it: LineItem;
  index: number;
  last: boolean;
  preset: TemplatePreset;
  currency: string;
  showTaxRate: boolean;
  taxLabel: string;
  amount: number | undefined;
  errors: LineErrors;
  onUpdate: Update;
  onSaveProduct: (line: LineItem) => void;
  announce: (msg: string) => void;
}

/** One item. Drawn again only when its own values change, so a long invoice stays quick to type in. */
const LineRow = memo(function LineRow({ it, index: i, last, preset, currency, showTaxRate, taxLabel, amount, errors: e, onUpdate, onSaveProduct, announce }: RowProps) {
  const L = preset.labels;
  const f = new Set(preset.lineFields);
  const sym = currencyInfo(currency).symbol.trim();
  const p = `line-${it.id}`;
  const set = (change: Partial<LineItem>) => onUpdate((items) => items.map((x) => (x.id === it.id ? { ...x, ...change } : x)));
  const move = (dir: -1 | 1) => {
    onUpdate((items) => {
      const from = items.findIndex((x) => x.id === it.id), to = from + dir;
      if (from < 0 || to < 0 || to >= items.length) return items;
      const next = [...items];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
    announce(`Line ${i + 1} moved ${dir < 0 ? 'up' : 'down'} to position ${i + 1 + dir}.`);
  };
  const duplicate = () => {
    onUpdate((items) => items.flatMap((x) => (x.id === it.id ? [x, { ...x, id: emptyLine().id }] : [x])));
    announce(`Line ${i + 1} duplicated as line ${i + 2}.`);
  };
  const remove = () => {
    onUpdate((items) => (items.length > 1 ? items.filter((x) => x.id !== it.id) : [emptyLine({ unit: preset.units })]));
    announce(`Line ${i + 1} removed.`);
  };

  const columnAt = (key: string) => preset.columns.findIndex((c) => c.key === key);
  const codeFirst = f.has('code') && columnAt('code') < columnAt('description');
  const goods = preset.kind === 'sales-invoice' && preset.id !== 'service-invoice';
  const code = (
    <Field id={`${p}-code`} className="col-span-2 sm:col-span-2" label={L.code} value={it.code} onChange={(v) => set({ code: v })} maxLength={40}
      inputMode={/^(HSN|SAC|HS )/.test(L.code) ? 'numeric' : undefined} />
  );
  const details = f.has('details') && (goods ? (
    <Field id={`${p}-details`} className={`col-span-2 ${f.has('code') && !codeFirst ? 'sm:col-span-4' : 'sm:col-span-6'}`} label="Size, brand, colour (optional)" placeholder="Brand: ABC · Size: 110 mm · Colour: Grey"
      value={it.details} onChange={(v) => set({ details: v })} maxLength={300} />
  ) : (
    <Field id={`${p}-details`} className="col-span-2 sm:col-span-6" label={L.details} value={it.details} onChange={(v) => set({ details: v })} maxLength={300} />
  ));

  return (
    <div className="rounded-2xl border border-brand-900/10 bg-white p-3.5" role="group" aria-label={`Line ${i + 1}`}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-ink">
          Line {i + 1}
          {amount !== undefined && <span className="ml-2 font-semibold tabular-nums text-brand-700">{formatMoney(amount, currency)}</span>}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={BTN} onClick={() => move(-1)} disabled={i === 0} aria-label={`Move line ${i + 1} up`}>↑</button>
          <button type="button" className={BTN} onClick={() => move(1)} disabled={last} aria-label={`Move line ${i + 1} down`}>↓</button>
          <button type="button" className={BTN} onClick={duplicate} aria-label={`Duplicate line ${i + 1}`}>Duplicate</button>
          <button type="button" className={BTN} onClick={() => onSaveProduct(it)} disabled={!it.description.trim()} aria-label={`Save line ${i + 1} to your product list`}>Save item</button>
          <button type="button" className={`${BTN} !text-red-600`} onClick={remove} aria-label={`Remove line ${i + 1}`}>Remove</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {codeFirst && code}
        <Field id={`${p}-desc`} className={`col-span-2 ${goods && !codeFirst ? 'sm:col-span-6' : 'sm:col-span-4'}`} label={L.description} value={it.description} onChange={(v) => set({ description: v })} error={e.description} maxLength={300} />
        {goods && details}
        {f.has('code') && !codeFirst && code}
        {!goods && details}
        {f.has('code2') && <Field id={`${p}-code2`} className="sm:col-span-2" label={L.code2} value={it.code2} onChange={(v) => set({ code2: v })} maxLength={20} inputMode="numeric" />}
        {f.has('grade') && <Field id={`${p}-grade`} className="sm:col-span-2" label="Grade / material" value={it.grade} onChange={(v) => set({ grade: v })} maxLength={40} />}
        {f.has('deliveryDate') && <Field id={`${p}-dd`} type="date" className="sm:col-span-2" label="Delivery date" value={it.deliveryDate} onChange={(v) => set({ deliveryDate: v })} />}
        {f.has('origin') && <Field id={`${p}-origin`} className="sm:col-span-2" label="Country of origin" value={it.origin} onChange={(v) => set({ origin: v })} maxLength={40} />}
        {f.has('mrp') && <Field id={`${p}-mrp`} className="sm:col-span-2" label={`MRP (${sym})`} value={it.mrp} onChange={(v) => set({ mrp: v })} error={e.mrp} inputMode="decimal" />}
        <Field id={`${p}-qty`} className="sm:col-span-2" label={L.qty} value={it.qty} onChange={(v) => set({ qty: v })} error={e.qty} inputMode="decimal" />
        {f.has('unit') && <Field id={`${p}-unit`} className="sm:col-span-2" label="Unit" value={it.unit} onChange={(v) => set({ unit: v.toUpperCase().slice(0, 8) })} list="tpl-units" />}
        <Field id={`${p}-price`} className="sm:col-span-2" label={`${formText(L.unitPrice)} (${sym})`} value={it.unitPrice} onChange={(v) => set({ unitPrice: v })} error={e.unitPrice} inputMode="decimal" />
        {f.has('discountPct') && <Field id={`${p}-disc`} className="sm:col-span-2" label={preset.id === 'wholesale-invoice' ? 'Scheme discount %' : 'Discount %'} value={it.discountPct} onChange={(v) => set({ discountPct: v })} error={e.discountPct} inputMode="decimal" />}
        {showTaxRate && <Field id={`${p}-tax`} className="sm:col-span-2" label={`${taxLabel || 'Tax'} rate %`} value={it.taxRatePct} onChange={(v) => set({ taxRatePct: v })} error={e.taxRatePct} inputMode="decimal" list="tpl-gst-rates" />}
      </div>
    </div>
  );
}, (a, b) => {
  for (const k of Object.keys(b) as (keyof RowProps)[]) if (k !== 'errors' && a[k] !== b[k]) return false;
  const keys = Object.keys({ ...a.errors, ...b.errors }) as (keyof LineErrors)[];
  return keys.every((k) => a.errors[k] === b.errors[k]);
});

export default function LineItemsEditor({
  items, preset, totals, currency, showTaxRate, onUpdate, onSaveProduct, announce,
}: {
  items: LineItem[];
  preset: TemplatePreset;
  totals: DocumentTotals;
  currency: string;
  showTaxRate: boolean;
  /** Must keep its identity between renders, like the two callbacks below: the rows are memoised. */
  onUpdate: Update;
  onSaveProduct: (line: LineItem) => void;
  announce: (msg: string) => void;
}) {
  const amountById = useMemo(() => new Map(totals.lines.map((l) => [l.id, l.total])), [totals]);
  const add = useCallback(() => {
    onUpdate((list) => {
      const prev = list[list.length - 1];
      return [...list, emptyLine({ unit: prev?.unit || preset.units, taxRatePct: prev?.taxRatePct ?? '' })];
    });
  }, [onUpdate, preset]);

  return (
    <div className="space-y-3">
      <datalist id="tpl-units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
      <datalist id="tpl-gst-rates">{GST_RATES.map((r) => <option key={r} value={r} />)}</datalist>
      {items.map((it, i) => (
        <LineRow key={it.id} it={it} index={i} last={i === items.length - 1} preset={preset} currency={currency} showTaxRate={showTaxRate} taxLabel={totals.taxLabel}
          amount={amountById.get(it.id)} errors={totals.lineErrors[it.id] ?? NO_ERRORS} onUpdate={onUpdate} onSaveProduct={onSaveProduct} announce={announce} />
      ))}
      <button type="button" className="btn-ghost w-full" onClick={() => { add(); announce(`Line ${items.length + 1} added.`); }}>
        + Add line
      </button>
    </div>
  );
}
