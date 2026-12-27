'use client';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { IN_EVERY_PLAN, PLAN_FEATURES, planRupees, planValue } from '@/lib/plans';
import { playStoreHref } from '@/lib/site';
import { api, ApiError, type BillingInvoice, type CreditPurchase, type WalletEntry } from '@/webapp/api';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { useDialog } from '@/webapp/components/Dialog';
import PageHeader from '@/webapp/components/PageHeader';
import { CurrentPlan, PlanPill } from '@/webapp/components/PlanParts';
import { printDocument } from '@/webapp/print';
import { formatDate, formatInr, istDate } from '@/webapp/shared/domain';
import { PERIODS, periodName, planLimit, planStateNow, type PlanNeed, type PlanOnSale, type PlanPeriod } from '@/webapp/shared/plan';
import { useStore } from '@/webapp/store';
import { Icon, Notice, Pill, Segmented, Spinner } from '@/webapp/ui';
import { usePlan } from '@/webapp/usePlan';

const NEEDS: PlanNeed[] = ['invoice', 'document', 'party', 'product', 'ewb', 'einvoice', 'orders', 'catalogue', 'stock'];

/** The account's subscription plan: what it has, what is used, the plans on sale, and what was paid (the app's Subscription and Billing invoices). */
export default function PlanPage() {
  const store = useStore();
  const { info, counts, blockOf } = usePlan();
  const params = useSearchParams();
  const [picked, setPeriod] = useState<PlanPeriod | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const period = picked ?? info?.period ?? 'month';
  // A plan that was taken and is running: it leads the list too.
  const own = info && planStateNow(info) === 'active' ? info.plan.id : null;
  const plans = info ? [...info.plans].sort((a, b) => Number(b.id === own) - Number(a.id === own)) : [];

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(!(await store.refreshPlan()));
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.refreshPlan]);
  useEffect(() => {
    if (store.workspaceId) void load();
  }, [load, store.workspaceId]);

  // Come from something the plan had no room for (usePlan): why, and once there is room the way back to it.
  const need = NEEDS.find((item) => item === params.get('need'));
  const back = /^\/app\/[\w/-]+(\?[\w=&%.,-]*)?$/.test(params.get('back') ?? '') ? params.get('back')! : null;
  const block = need ? blockOf(need, Number(params.get('more')) || 1) : null;
  const [waited, setWaited] = useState(false);
  useEffect(() => { if (block) setWaited(true); }, [block]);

  return (
    <div>
      <PageHeader icon="award" title="Subscription" subtitle="Your plan and what it has · the same in the mobile app" actions={<SecondaryButton icon="refresh" loading={loading} onClick={() => void load()}>Refresh</SecondaryButton>} />
      {!info ? (
        failed && !loading ? (
          <Notice tone="warning" title="Could not load your plan" action={<PrimaryButton icon="refresh" onClick={() => void load()}>Try again</PrimaryButton>}>Check your internet and try again.</Notice>
        ) : <div className="flex items-center justify-center gap-3 rounded-2xl border border-ew-line bg-white py-16 text-ink-soft"><Spinner />Loading your plan…</div>
      ) : (
        <div className="grid gap-5">
          <CurrentPlan info={info} counts={counts} />
          {info.paymentProblem ? <Notice tone="danger" title="Google Play could not take your payment">Correct the payment method in the Google Play app (Payments &amp; subscriptions) to keep your plan.</Notice> : null}
          {block ? (
            <Notice tone="warning" title={block.title} action={back ? <SecondaryButton href={back} icon="arrowLeft">Go back to it</SecondaryButton> : undefined}>
              {block.message}{back ? ` What you filled in is kept${need === 'invoice' || need === 'document' ? ' as a draft' : ''}.` : ''}
            </Notice>
          ) : waited && back ? (
            <Notice tone="success" title="Your plan has room now" action={<PrimaryButton href={back} icon="arrowLeft">Go back and save it</PrimaryButton>}>What you filled in is waiting for you.</Notice>
          ) : null}

          <section id="plans" className="grid scroll-mt-24 gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-ink">{own ? 'All plans' : 'Choose a plan'}</h2>
              <Segmented label="Plan period" className="w-full !bg-ew-line/60 sm:w-96" value={period} onChange={setPeriod} options={PERIODS.map(({ value, label }) => ({ value, label }))} />
            </div>
            <BuyInApp />
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {plans.map((plan) => <PlanCard key={plan.id} plan={plan} period={period} current={plan.id === own} />)}
              <section className="rounded-2xl border border-ew-line bg-white p-5 shadow-sm">
                <h3 className="font-bold text-ink">In every plan</h3>
                <ul className="mt-3 grid gap-2.5">{IN_EVERY_PLAN.map((item) => <li key={item} className="flex items-center gap-2.5 text-sm text-ink"><Tick />{item}</li>)}</ul>
              </section>
            </div>
            <p className="text-center text-xs text-ink-soft"><Icon name="phone" className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />Used in the Android app. Everything else works here and in the app.</p>
            <p className="text-center text-xs text-ink-soft">Paid through Google Play. The plan renews by itself until you cancel it in Google Play.<br />When a plan ends, everything you saved stays: you can still see, print and share it.</p>
          </section>
          <Billing oldCredits={info.oldCredits} />
        </div>
      )}
    </div>
  );
}

/** Plans are sold by Google Play in the Android app only. */
function BuyInApp() {
  const play = playStoreHref('webapp_plan');
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#f7dc93] bg-[#fff8df] p-4 text-[#35240a]">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ffdd80]"><Icon name="phone" /></span>
      <div className="min-w-0 flex-1 basis-64">
        <p className="font-bold">Plans are bought in the Android app</p>
        <p className="text-sm">Open EwayEasy on your Android phone, sign in to this same account and choose a plan there. It works here too, at once.</p>
      </div>
      <PrimaryButton href={play ?? '/download'} external={Boolean(play)} icon="play">Open Google Play</PrimaryButton>
    </div>
  );
}

const Tick = () => <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#ffdd80] text-[#2f1f05]"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>;

function PlanCard({ plan, period, current }: { plan: PlanOnSale; period: PlanPeriod; current: boolean }) {
  const months = PERIODS.find((item) => item.value === period)!.months;
  const price = plan.prices[period];
  const saved = plan.prices.month * months - price;
  return (
    <section className={`rounded-2xl bg-white p-5 shadow-sm ${current ? 'border-2 border-[#efbd3f]' : 'border border-ew-line'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="grid justify-items-start gap-1.5">
          <h3 className="text-lg font-bold text-ink">{plan.name}</h3>
          {current ? <PlanPill tone="gold"><Icon name="check" className="h-3 w-3" strokeWidth={3} />Your plan now</PlanPill> : null}
          {saved > 0 ? <PlanPill tone="save">Save {planRupees(saved)}</PlanPill> : null}
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-ink">{planRupees(price)}</p>
          <p className="text-xs text-ink-soft">for {periodName(period)}</p>
        </div>
      </div>
      <ul className="mt-4 grid gap-2.5 border-t border-ew-line pt-4">
        {PLAN_FEATURES.map((feature) => {
          const limit = planLimit(plan.limits, feature.need);
          const has = limit !== 0;
          return (
            <li key={feature.need} className={`flex items-center gap-2.5 text-sm ${has ? 'text-ink' : 'text-ink-faint'}`}>
              {has ? <Tick /> : <span className="grid h-[18px] w-[18px] shrink-0 place-items-center"><Icon name="x" className="h-3.5 w-3.5" /></span>}
              <span className="flex-1">{feature.label}{feature.app ? <Icon name="phone" className="ml-1 inline h-3.5 w-3.5 align-[-2px] text-ink-faint" /> : null}</span>
              <span className="font-semibold">{planValue(limit, feature)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const STATUS: Record<CreditPurchase['status'], { label: string; tone: 'green' | 'amber' | 'neutral' | 'red' }> = {
  paid: { label: 'Paid', tone: 'green' },
  created: { label: 'Pending', tone: 'amber' },
  expired: { label: 'Expired', tone: 'neutral' },
  cancelled: { label: 'Not confirmed', tone: 'red' },
};
/** What was paid for: a plan, or credits (sold before plans). */
const boughtText = (item: BillingInvoice | CreditPurchase) => (item.plan ? `${item.plan.name} · ${periodName(item.plan.period)}` : `${item.credits.toLocaleString('en-IN')} credits`);
const days = (plan: CreditPurchase['plan']) => (plan?.from && plan.to ? `${formatDate(istDate(plan.from))} to ${formatDate(istDate(plan.to))}` : '');

/** Payments with their invoices, and what credits bought before plans were used for. */
function Billing({ oldCredits }: { oldCredits: number }) {
  const dialog = useDialog();
  const { workspaceId } = useStore();
  const [data, setData] = useState<{ invoices: BillingInvoice[]; payments: CreditPurchase[] } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(() => {
    setError('');
    api.billingInvoices().then(setData, (caught: unknown) => setError(caught instanceof ApiError ? caught.message : 'Could not load your invoices. Check your connection.'));
  }, []);
  useEffect(() => { if (workspaceId) load(); }, [load, workspaceId]);

  const run = async (key: string, step: () => Promise<void>, failure: string) => {
    if (busy) return;
    setBusy(key);
    try {
      await step();
    } catch (caught) {
      dialog.toast(caught instanceof ApiError ? caught.message : failure, 'danger');
    } finally {
      setBusy('');
    }
  };
  const print = (id: string) => run(`print-${id}`, async () => {
    const { invoice, html } = await api.billingInvoice(id);
    printDocument(html, `Invoice ${invoice.number}`);
  }, 'Could not open the invoice.');
  const email = (id: string) => run(`email-${id}`, async () => {
    const sent = await api.emailBillingInvoice(id);
    dialog.toast(`Invoice sent to ${sent.emailedTo}`, 'success');
  }, 'Could not send the email.');

  const invoiced = new Set(data?.invoices.map((invoice) => invoice.purchaseId));
  const hadCredits = oldCredits > 0 || Boolean(data?.payments.some((payment) => payment.credits > 0));
  return (
    <>
      <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-lg font-bold text-ink">Payments and invoices</h2>
        {error ? <div className="mt-3"><Notice tone="warning" title="Check this" action={<SecondaryButton onClick={load}>Try again</SecondaryButton>}>{error}</Notice></div>
          : !data ? <p className="mt-3 text-sm text-ink-soft">Loading your invoices…</p>
            : !data.payments.length ? <p className="mt-3 text-sm text-ink-soft">When you take a plan, the invoice appears here and is emailed to you.</p> : (
              <ul className="mt-2 divide-y divide-ew-line">
                {data.payments.map((payment) => (
                  <li key={payment.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <span className="min-w-0 flex-1 basis-56">
                      <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">{formatInr(payment.amountPaise)} · {boughtText(payment)}<Pill tone={STATUS[payment.status].tone}>{STATUS[payment.status].label}</Pill></span>
                      <span className="mt-0.5 block break-words text-xs text-ink-faint">{[formatDate(payment.paidAt ?? payment.createdAt, true), days(payment.plan), payment.invoiceNumber, payment.utr ? `UTR ${payment.utr}` : payment.paymentId].filter(Boolean).join(' · ')}</span>
                    </span>
                    {invoiced.has(payment.id) ? (
                      <span className="flex gap-2">
                        <SecondaryButton className="!px-3 !py-2" icon="download" loading={busy === `print-${payment.id}`} onClick={() => void print(payment.id)}>Invoice</SecondaryButton>
                        <SecondaryButton className="!px-3 !py-2" icon="mail" loading={busy === `email-${payment.id}`} onClick={() => void email(payment.id)}>Email me</SecondaryButton>
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
      </section>
      {hadCredits ? <CreditHistory /> : null}
    </>
  );
}

const PAGE = 20;
/** What the credits bought before plans were used for, loaded when opened. */
function CreditHistory() {
  const [entries, setEntries] = useState<WalletEntry[] | null>(null);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await api.walletHistory('', PAGE, entries?.[entries.length - 1]?.id);
      setEntries((current) => [...(current ?? []), ...result.entries.filter((entry) => !current?.some((item) => item.id === entry.id))]);
      setMore(result.more);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not load the history.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <details className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5" onToggle={(event) => { if (event.currentTarget.open && !entries) void load(); }}>
      <summary className="cursor-pointer text-lg font-bold text-ink">History of your credits</summary>
      <ul className="mt-2 divide-y divide-ew-line">
        {(entries ?? []).map((entry) => (
          <li key={entry.id} className="flex items-center gap-3 py-2.5 text-sm">
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">{entry.status === 'refunded' ? `${entry.label} — refunded` : entry.label}</span>
              <span className="block text-xs text-ink-faint">{[formatDate(entry.at, true), entry.ewbNumber ? `No. ${entry.ewbNumber}` : null, entry.note].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="font-bold text-ink">{entry.status === 'refunded' ? '0' : `${entry.credits > 0 ? '+' : ''}${entry.credits}`}</span>
          </li>
        ))}
      </ul>
      {entries && !entries.length ? <p className="mt-2 text-sm text-ink-soft">No credits used yet.</p> : null}
      {error ? <p className="mt-2 text-sm text-amber-700">{error}</p> : null}
      {busy ? <p className="mt-2 flex items-center gap-2 text-sm text-ink-soft"><Spinner className="h-4 w-4" />Loading…</p> : (more || error) ? <div className="mt-3"><SecondaryButton icon="chevronDown" onClick={() => void load()}>{error ? 'Try again' : 'Show more'}</SecondaryButton></div> : null}
    </details>
  );
}
