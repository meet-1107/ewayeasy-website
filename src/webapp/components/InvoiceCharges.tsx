'use client';
import { useState } from 'react';
import { CHARGE_NAMES, chargeTax, formatInr, GST_RATES, paiseToInput, parseRupees, roundPaise, sameDocumentType, uid, type Invoice, type InvoiceCharge } from '../shared/domain';
import { Icon, Segmented } from '../ui';
import { FormInput, FormSelect } from './FormInput';

/** Digits and one point, at most two places after it. */
const moneyText = (value: string) => value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1').replace(/(\.\d{0,2}).*/, '$1').slice(0, 12);

/**
 * Additional charges (freight, packing, labour…), each with its own GST rate, and a cash discount taken off the taxable
 * value before GST: the app's components/InvoiceCharges.tsx. Mount it once per invoice (`key`): it keeps what is typed.
 */
export default function InvoiceCharges({ invoice, subtotal, onChange }: {
  invoice: Pick<Invoice, 'lines' | 'charges' | 'cashDiscountPaise' | 'cashDiscountPercent' | 'documentType'>;
  /** Goods + charges before the cash discount and GST (what a percent discount is taken from). */
  subtotal: number;
  onChange: (changes: Partial<Invoice>) => void;
}) {
  const charges = invoice.charges ?? [];
  const [mode, setMode] = useState<'amount' | 'percent'>(Number(invoice.cashDiscountPercent) > 0 ? 'percent' : 'amount');
  const [percentText, setPercentText] = useState(Number(invoice.cashDiscountPercent) > 0 ? String(invoice.cashDiscountPercent) : '');
  const [amountText, setAmountText] = useState(Number(invoice.cashDiscountPaise) > 0 ? paiseToInput(Number(invoice.cashDiscountPaise)) : '');
  /** Each amount as typed ("12." is not 12 yet). */
  const [typed, setTyped] = useState<Record<string, string>>({});

  // A bill of supply carries no GST. Otherwise freight or packing for goods usually takes the goods' GST rate: start from the highest on the invoice.
  const noTax = sameDocumentType(invoice, 'Bill of supply');
  const defaultRate = noTax ? 0 : invoice.lines.reduce((max, line) => (line.description.trim() ? Math.max(max, line.taxRate) : max), 0) || 18;
  const update = (id: string, changes: Partial<InvoiceCharge>) => onChange({ charges: charges.map((charge) => (charge.id === id ? { ...charge, ...changes } : charge)) });
  // The next one only once every charge has its amount, so tapping the names does not pile up empty rows.
  const pendingIndex = charges.findIndex((charge) => !(charge.amountPaise > 0));
  const pending = pendingIndex >= 0 ? charges[pendingIndex] : undefined;
  const add = (name: string) => {
    const id = uid();
    onChange({ charges: [...charges, { id, name: name === 'Other charges' ? '' : name, amountPaise: 0, taxRate: defaultRate }] });
    setTimeout(() => document.getElementById(name === 'Other charges' ? `f-charge-name-${id}` : `f-charge-amount-${id}`)?.focus());
  };

  const switchMode = (next: 'amount' | 'percent') => {
    setMode(next);
    if (next === 'amount') { setPercentText(''); onChange({ cashDiscountPercent: 0 }); } else { setAmountText(''); onChange({ cashDiscountPaise: 0 }); }
  };
  const percent = Number(invoice.cashDiscountPercent) || 0;
  const percentPaise = percent > 0 ? roundPaise((subtotal * Math.min(percent, 100)) / 100) : 0;

  return (
    <div className="grid gap-3">
      <p className="text-xs text-ink-soft">Freight, packing, labour and other charges, each with its GST rate. They add to the taxable value.</p>
      {charges.map((charge, index) => (
        <div key={charge.id} className="grid gap-3 rounded-xl border border-ew-line p-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_110px_40px] sm:items-start">
          <FormInput id={`f-charge-name-${charge.id}`} label={`Charge ${index + 1}`} value={charge.name} maxLength={60} placeholder="Freight, packing, labour…" onChange={(event) => update(charge.id, { name: event.target.value })} />
          <FormInput
            id={`f-charge-amount-${charge.id}`}
            label="Amount (₹)"
            inputMode="decimal"
            placeholder="0.00"
            value={typed[charge.id] ?? (charge.amountPaise ? paiseToInput(charge.amountPaise) : '')}
            onChange={(event) => { const text = moneyText(event.target.value); setTyped((current) => ({ ...current, [charge.id]: text })); update(charge.id, { amountPaise: parseRupees(text) }); }}
            hint={charge.amountPaise > 0 && charge.taxRate ? `+ ${formatInr(chargeTax(charge))} GST = ${formatInr(charge.amountPaise + chargeTax(charge))}` : undefined}
          />
          <FormSelect id={`f-charge-gst-${charge.id}`} label="GST" disabled={noTax} value={String(charge.taxRate)} options={[...new Set([...GST_RATES, charge.taxRate])].map((rate) => ({ value: String(rate), label: `${rate}%` }))} onChange={(event) => update(charge.id, { taxRate: Number(event.target.value) })} />
          <button type="button" onClick={() => onChange({ charges: charges.filter((other) => other.id !== charge.id) })} className="justify-self-end rounded-lg p-2 text-red-600 hover:bg-red-50 sm:mt-8" aria-label={`Remove ${charge.name || `charge ${index + 1}`}`} title="Remove"><Icon name="trash" className="h-4 w-4" /></button>
        </div>
      ))}
      {pending ? (
        <p className="rounded-xl bg-ew-bg px-3 py-2.5 text-sm text-ink-soft">{`Enter the amount for ${pending.name.trim() || `Charge ${pendingIndex + 1}`} first. Then you can add another charge.`}</p>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label={charges.length ? 'Add another charge' : 'Add a charge'}>
          {CHARGE_NAMES.map((name) => (
            <button key={name} type="button" onClick={() => add(name)} className="inline-flex items-center gap-1.5 rounded-full border border-ew-line bg-white px-3 py-1.5 text-sm font-medium text-ink hover:border-ew-secondary hover:text-ew-primary"><Icon name="plus" className="h-3.5 w-3.5" />{name}</button>
          ))}
        </div>
      )}
      <div className="grid gap-3 border-t border-ew-line pt-3 sm:grid-cols-2 sm:items-start">
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Cash discount</p>
          <Segmented label="Cash discount in" options={[{ value: 'amount', label: '₹ Amount' }, { value: 'percent', label: '% Percent' }]} value={mode} onChange={switchMode} />
        </div>
        <FormInput
          id="f-cash-discount"
          label={mode === 'amount' ? 'Discount amount (₹)' : 'Discount %'}
          inputMode="decimal"
          placeholder={mode === 'amount' ? '0.00' : '2'}
          value={mode === 'amount' ? amountText : percentText}
          onChange={(event) => {
            const text = moneyText(event.target.value);
            if (mode === 'amount') { setAmountText(text); onChange({ cashDiscountPaise: parseRupees(text), cashDiscountPercent: 0 }); }
            else { setPercentText(text.slice(0, 5)); onChange({ cashDiscountPercent: Math.min(Number(text.slice(0, 5)) || 0, 100), cashDiscountPaise: 0 }); }
          }}
          hint={`${mode === 'percent' && percentPaise ? `${formatInr(percentPaise)} off` : 'Taken off'} the taxable value, before GST. GST is charged on the amount after the discount.`}
        />
      </div>
    </div>
  );
}
