'use client';
import { useEffect, useMemo, useState } from 'react';
import { api, type CreditPurchase, type WalletSummary } from '../api';
import { formatDate } from '../shared/domain';
import { claimError, upiLink, upiQr } from '../shared/upi';
import { Icon } from '../ui';
import { Modal, useDialog } from './Dialog';
import { PrimaryButton } from './Buttons';
import { FormInput } from './FormInput';

/**
 * Web port of the app's components/UpiPaySheet.tsx: pay the shown amount to the UPI ID (QR of the
 * upi:// link with the amount, or copy the ID), then send the 12-digit UTR (POST /wallet/upi-claim).
 * Credits are added only after the payment is confirmed on our side.
 */
export function UpiPayDialog({ credits, creditPricePaise, payee, onClose, onSubmitted }: { credits: number; creditPricePaise: number; payee: { id: string; name: string }; onClose: () => void; onSubmitted: (message: string) => void }) {
  const dialog = useDialog();
  const [utr, setUtr] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const amountPaise = credits * creditPricePaise;
  const rupees = `₹${(amountPaise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  const link = upiLink(payee, credits, amountPaise);
  const qr = useMemo(() => upiQr(link), [link]);
  const ready = /^\d{12}$/.test(utr);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(payee.id);
      dialog.toast('UPI ID copied', 'success');
    } catch {
      dialog.toast('Could not copy. Select the UPI ID and copy it.', 'warning');
    }
  };

  const submit = async () => {
    if (!ready || sending) return;
    setSending(true);
    setError('');
    try {
      const { message } = await api.claimUpiPayment(credits, utr);
      onSubmitted(message);
    } catch (caught) {
      setError(claimError(caught));
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal title="Pay by UPI" subtitle={`${credits.toLocaleString('en-IN')} credits · ${rupees}`} onClose={onClose} busy={sending} size="md"
      footer={<div className="grid w-full gap-1.5">
        <PrimaryButton icon="check" loading={sending} disabled={!ready || sending} onClick={() => void submit()}>{sending ? 'Sending…' : 'Submit payment details'}</PrimaryButton>
        <p className="text-center text-xs text-ink-faint">Credits are added as soon as we confirm the payment, usually within a few hours.</p>
      </div>}>
      <div className="grid gap-4">
        <div className="rounded-2xl bg-ew-bg p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">You pay</p>
          <p className="text-3xl font-bold text-ink">{rupees}</p>
          <p className="text-sm text-ink-soft">for {credits.toLocaleString('en-IN')} credits · to {payee.name}</p>
        </div>
        <div className="grid justify-items-center gap-2">
          <div className="rounded-2xl border border-ew-line bg-white p-2">
            <svg viewBox={`0 0 ${qr.total} ${qr.total}`} className="h-52 w-52" shapeRendering="crispEdges" role="img" aria-label="UPI payment QR code">
              <rect width={qr.total} height={qr.total} fill="#fff" />
              <path d={qr.d} fill="#000" />
            </svg>
          </div>
          <p className="text-center text-xs text-ink-soft">Scan with any UPI app (GPay, PhonePe, Paytm, BHIM…)</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-ew-line px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-ink-soft">UPI ID</p>
            <p className="select-all break-all font-bold text-ink">{payee.id}</p>
          </div>
          <button type="button" onClick={() => void copyId()} className="inline-flex items-center gap-1.5 rounded-lg border border-ew-primary px-3 py-1.5 text-sm font-semibold text-ew-primary hover:bg-ew-mint"><Icon name="copy" className="h-4 w-4" />Copy</button>
        </div>
        <a href={link} className="inline-flex items-center justify-center gap-2 rounded-xl border border-ew-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-ew-secondary lg:hidden"><Icon name="phone" className="h-4 w-4" />Pay with UPI app</a>
        <ol className="grid gap-2.5">
          {[`Pay ${rupees} to ${payee.name}`, 'Copy the 12-digit UTR / UPI Ref No. from the payment details', 'Enter it below and tap Submit'].map((text, index) => (
            <li key={text} className="flex items-center gap-2.5 text-sm text-ink">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ew-primary text-xs font-bold text-white">{index + 1}</span>{text}
            </li>
          ))}
        </ol>
        <FormInput id="f-utr" label="UTR / UPI Ref No." inputMode="numeric" maxLength={12} value={utr} placeholder="12 digits, e.g. 412345678901" onChange={(event) => { setError(''); setUtr(event.target.value.replace(/\D/g, '').slice(0, 12)); }} hint={utr && !ready ? `${utr.length} of 12 digits` : 'Found under payment details in your UPI app'} />
        {error ? <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />{error}</p> : null}
      </div>
    </Modal>
  );
}

/** UPI payments sent with a UTR (the app's UpiPayments): verifying, paid, or not confirmed. Hidden until there is one. */
export function UpiPayments({ wallet, rupees, reloadKey }: { wallet: WalletSummary | null; rupees: (credits: number) => string; reloadKey: number }) {
  const [payments, setPayments] = useState<CreditPurchase[]>([]);
  useEffect(() => {
    if (!wallet) return;
    let active = true;
    api.billingInvoices()
      .then((result) => active && setPayments(result.payments.filter((payment) => payment.provider === 'upi').slice(0, 10)))
      .catch(() => undefined);
    return () => { active = false; };
  }, [wallet, reloadKey]);
  if (!payments.length) return null;
  return (
    <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-2 text-base font-bold text-ink">UPI payments</h2>
      <ul className="divide-y divide-ew-line">
        {payments.map((payment) => {
          const utr = payment.utr ?? payment.id.replace(/^upi_/, '');
          const pending = payment.status === 'created';
          const paidOk = payment.status === 'paid';
          const status = pending ? `Verifying UPI payment · UTR ${utr}` : paidOk ? `Paid · UTR ${utr}` : `Not confirmed · UTR ${utr}`;
          return (
            <li key={payment.id} className="flex items-center gap-3 py-2.5">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${pending ? 'bg-amber-300/30 text-amber-600' : paidOk ? 'bg-ew-mint text-ew-primary' : 'bg-red-50 text-red-700'}`}><Icon name={pending ? 'clock' : paidOk ? 'checkCircle' : 'x'} className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink">{payment.credits.toLocaleString('en-IN')} credits · {rupees(payment.credits)}</span>
                <span className="block text-xs text-ink-faint">{status} · {formatDate(payment.paidAt ?? payment.createdAt, true)}</span>
              </span>
              <span className={`text-sm font-bold ${pending ? 'text-amber-600' : paidOk ? 'text-ew-secondary' : 'text-red-700'}`}>{pending ? 'Verifying' : paidOk ? `+${payment.credits}` : 'Not confirmed'}</span>
            </li>
          );
        })}
      </ul>
      {payments.some((payment) => payment.status === 'created') ? <p className="mt-2 text-xs text-ink-faint">Credits are added as soon as we confirm a UPI payment, usually within a few hours. You get a notification and an invoice by email.</p> : null}
    </section>
  );
}

