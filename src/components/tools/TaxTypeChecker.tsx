'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatINR, parseAmount } from '@/lib/money';
import {
  BUYER_LABEL, DELIVERY_CASES, DELIVERY_LABEL, STATE_OPTIONS, TAX_TYPE_LAST_VERIFIED, TAX_TYPE_LINKS, checkTaxType, deliveryCaseFor,
  type BuyerType, type DeliveryCase,
} from '@/lib/taxType';
import RatePicker, { DEFAULT_RATE, resolveRate, type RateState } from './RatePicker';
import { CopyButton, ResultRow, Segmented, TextField } from './ui';

function StateSelect({ id, label, hint, value, onChange }: { id: string; label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined}>
        <option value="">Choose a state or UT</option>
        {STATE_OPTIONS.map((s) => <option key={s.code} value={s.code}>{s.code} · {s.name}</option>)}
      </select>
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-ink-faint">{hint}</p>}
    </div>
  );
}

export default function TaxTypeChecker() {
  const [supplierState, setSupplier] = useState('');
  const [buyerType, setBuyer] = useState<BuyerType>('registered');
  const [deliveryCase, setDelivery] = useState<DeliveryCase>('movement');
  const [deliveryState, setDeliveryState] = useState('');
  const [billToState, setBillTo] = useState('');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState<RateState>(DEFAULT_RATE);

  const inIndia = buyerType === 'registered' || buyerType === 'unregistered';
  const amountPaise = amount.trim() ? parseAmount(amount) : null;
  const amountError = amount.trim() && (amountPaise === null || amountPaise <= 0) ? 'Enter a valid amount, up to 2 decimals.' : null;
  const rateRes = resolveRate(rate);

  const result = useMemo(
    () =>
      checkTaxType({
        supplierState,
        buyerType,
        deliveryCase,
        deliveryState,
        billToState,
        taxablePaise: amountError ? null : amountPaise,
        rateBp: rateRes.bp,
      }),
    [supplierState, buyerType, deliveryCase, deliveryState, billToState, amountPaise, amountError, rateRes.bp],
  );

  const deliveryLabel =
    deliveryCase === 'address-on-invoice' ? 'State in the buyer’s address on the invoice'
    : deliveryCase === 'installation' ? 'State where the goods are installed'
    : deliveryCase === 'no-movement' ? 'State where the goods are handed over'
    : deliveryCase === 'bill-to-ship-to' ? 'Ship-to state (where the goods are delivered)'
    : 'State where the movement ends (delivery state)';

  const copyText = result
    ? [
        `Tax: ${result.label}`,
        `Place of supply: ${result.placeOfSupply}`,
        ...result.reasons,
        `Law: ${result.law}`,
        result.split
          ? result.split.igst
            ? `IGST ${formatINR(result.split.igst)}; total ${formatINR(result.split.total)}`
            : `CGST ${formatINR(result.split.cgst)} + ${result.head === 'cgst-utgst' ? 'UTGST' : 'SGST'} ${formatINR(result.split.sgst)}; total ${formatINR(result.split.total)}`
          : '',
      ].filter(Boolean).join('\n')
    : '';

  function reset() {
    setSupplier(''); setBuyer('registered'); setDelivery('movement'); setDeliveryState(''); setBillTo('');
    setAmount(''); setRate(DEFAULT_RATE);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
      <form className="card space-y-6 p-5 md:p-7" onSubmit={(e) => e.preventDefault()} noValidate>
        <StateSelect
          id="tt-supplier"
          label="Your state (the GSTIN on the invoice)"
          hint="The registration that issues the invoice, usually the one the goods are dispatched from."
          value={supplierState}
          onChange={setSupplier}
        />
        <Segmented
          name="tt-buyer"
          legend="Who is the buyer?"
          value={buyerType}
          onChange={(b) => { setBuyer(b); setDelivery(deliveryCaseFor(b, deliveryCase)); }}
          options={(Object.keys(BUYER_LABEL) as BuyerType[]).map((b) => ({ value: b, label: BUYER_LABEL[b] }))}
        />
        {inIndia && (
          <div>
            <label htmlFor="tt-delivery" className="label">{buyerType === 'unregistered' ? 'Which case fits this sale?' : 'How do the goods reach the buyer?'}</label>
            <select id="tt-delivery" className="input" value={deliveryCase} onChange={(e) => setDelivery(e.target.value as DeliveryCase)}>
              {DELIVERY_CASES[buyerType].map((d) => <option key={d} value={d}>{DELIVERY_LABEL[d]}</option>)}
            </select>
          </div>
        )}
        {inIndia && deliveryCase === 'bill-to-ship-to' && (
          <StateSelect
            id="tt-billto"
            label="Bill-to buyer’s state (its principal place of business)"
            hint="The party that ordered and asked you to deliver elsewhere. For a registered buyer, the state of its GSTIN’s principal place of business."
            value={billToState}
            onChange={setBillTo}
          />
        )}
        {buyerType !== 'export' && !(inIndia && deliveryCase === 'no-address') && (
          <StateSelect
            id="tt-delivery-state"
            label={buyerType === 'sez' ? 'State of the SEZ' : deliveryLabel}
            hint={inIndia && deliveryCase === 'address-on-invoice' ? 'If the billing and delivery addresses differ, choose the delivery state.' : undefined}
            value={deliveryState}
            onChange={setDeliveryState}
          />
        )}
        <div className="rounded-2xl border border-brand-900/10 bg-brand-50/40 p-4">
          <p className="text-sm font-semibold text-ink">Optional: split the tax</p>
          <div className="mt-3 space-y-4">
            <TextField
              id="tt-amount"
              label="Taxable value (before GST)"
              prefix="₹"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={amountError}
              placeholder="e.g. 2,00,000"
            />
            <RatePicker id="tt-rate" value={rate} onChange={setRate} error={rateRes.error} />
          </div>
        </div>
        <button type="button" className="btn-ghost" onClick={reset}>Reset</button>
      </form>

      <section className="space-y-4" aria-labelledby="tt-result-heading">
        <h2 id="tt-result-heading" className="sr-only">Result</h2>
        <div aria-live="polite" aria-atomic="true">
          {result ? (
            <div className={`rounded-3xl border-2 p-5 md:p-6 ${result.head === 'igst' ? 'border-amber-500 bg-amber-300/20' : 'border-brand-500 bg-brand-50'}`}>
              <p className="eyebrow">Charge</p>
              <p className="mt-1 font-display text-3xl font-bold text-ink">{result.label}</p>
              <p className="mt-1 text-sm text-ink-soft">Place of supply: <strong className="text-ink">{result.placeOfSupply}</strong></p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-ink">
                {result.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
              <p className="mt-3 text-xs text-ink-soft">Law: {result.law}.</p>
              {result.split && (
                <div className="mt-4 rounded-2xl bg-white/70 p-4">
                  {result.split.igst ? (
                    <ResultRow label={result.zeroRated ? 'IGST (if paid; nil under LUT)' : 'IGST'} value={formatINR(result.split.igst)} />
                  ) : (
                    <>
                      <ResultRow label="CGST" value={formatINR(result.split.cgst)} />
                      <ResultRow label={result.head === 'cgst-utgst' ? 'UTGST' : 'SGST'} value={formatINR(result.split.sgst)} />
                    </>
                  )}
                  <ResultRow label="Invoice total" value={formatINR(result.split.total)} strong />
                </div>
              )}
              <div className="mt-4"><CopyButton text={copyText} /></div>
            </div>
          ) : (
            <div className="card p-5 text-sm text-ink-soft md:p-6">
              Choose your state and where the goods are delivered to see whether to charge IGST or CGST + SGST.
            </div>
          )}
        </div>

        {result && result.notes.length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold text-ink">Notes for your case</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink-soft">
              {result.notes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </div>
        )}

        {result && (
          <div className="card p-5 text-sm leading-6 text-ink-soft">
            <h3 className="font-semibold text-ink">Moving the goods?</h3>
            <p className="mt-2">
              The tax type and the e-way bill are separate questions. Check whether this movement needs an e-way bill with the{' '}
              <Link href="/tools/eway-bill-eligibility-checker" className="font-semibold text-brand-700 underline">e-way bill eligibility checker</Link>.
            </p>
          </div>
        )}

        <div className="card p-5 text-sm">
          <h3 className="font-semibold text-ink">Official sources</h3>
          <ul className="mt-2 space-y-1">
            {TAX_TYPE_LINKS.map((l) => (
              <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline">{l.title}</a></li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-faint">Last verified: {TAX_TYPE_LAST_VERIFIED}</p>
          <p className="mt-2 text-xs leading-5 text-ink-faint">
            For goods only. Services follow different place-of-supply rules (sections 12 and 13 of the IGST Act). This is a
            first check based on the general rules, not advice for your transaction.
          </p>
        </div>
      </section>
    </div>
  );
}
