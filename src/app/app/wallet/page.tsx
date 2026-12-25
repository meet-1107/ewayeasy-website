'use client';
import { useEffect, useState } from 'react';
import { SUPPORT_EMAIL } from '@/lib/site';
import { api, ApiError, type WalletAction, type WalletEntry } from '@/webapp/api';
import { useStore } from '@/webapp/store';
import { formatDate } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { FormInput } from '@/webapp/components/FormInput';
import { useDialog } from '@/webapp/components/Dialog';
import { UpiPayDialog, UpiPayments } from '@/webapp/components/UpiPay';
import { creditsToRupees, Icon, Notice, plural } from '@/webapp/ui';

/** Same rows and labels as the app's wallet screen (app/wallet.tsx). */
const COST_ROWS: { action: WalletAction; label: string }[] = [
  { action: 'generate', label: 'Generate a new e-way bill' },
  { action: 'part_b', label: 'Update Part-B (vehicle)' },
  { action: 'consolidate', label: 'Consolidated e-way bill' },
  { action: 'cancel', label: 'Cancel an e-way bill' },
  { action: 'extend', label: 'Extend validity' },
];
const PAGE = 20;
const monthLabel = (month: string) => new Date(`${month}-01T00:00:00+05:30`).toLocaleString('en-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Wallet: balance, what each action costs and the credit packs (all from GET /wallet), and the history. */
export default function WalletPage() {
  const store = useStore();
  const wallet = store.wallet;
  const pricing = wallet?.pricing;
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    void store.refreshWallet();
    void api.paymentStep('wallet_opened', { appVersion: 'website' }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const refresh = async () => {
    setRefreshing(true);
    await store.refreshWallet();
    setRefreshing(false);
  };
  const dialog = useDialog();
  /** Pay by UPI to the owner's UPI ID (QR + UTR); null when not offered. */
  const upi = pricing?.upi ?? null;
  /** Credits shown in the UPI dialog; null when it is closed. */
  const [upiPack, setUpiPack] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const rupees = (credits: number) => `₹${((credits * (pricing?.creditPricePaise ?? 100)) / 100).toLocaleString('en-IN')}`;
  /** The app's buy(): the amount must be within the server's min and max; the web pays by UPI. */
  const buy = (credits: number) => {
    if (!pricing || !upi) return;
    if (!Number.isInteger(credits) || credits < pricing.min || credits > pricing.max) {
      dialog.toast(`Choose between ${pricing.min} and ${pricing.max.toLocaleString('en-IN')} credits.`, 'danger');
      return;
    }
    void api.paymentStep('checkout_opened', { credits, appVersion: 'website', note: 'UPI (website)' }).catch(() => undefined);
    setUpiPack(credits);
  };
  /** UTR accepted: the purchase waits for an admin to confirm the money arrived. */
  const upiSubmitted = (message: string) => {
    setUpiPack(null);
    setCustom('');
    setReloadKey((key) => key + 1);
    void store.refreshWallet();
    void dialog.alert({ title: 'Payment details received', message, tone: 'success' });
  };
  const requestHref = SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Add wallet credits')}&body=${encodeURIComponent(`Please add credits to my E-Way Easy wallet.\nWallet ID: ${store.workspaceId ?? ''}\nCredits needed: `)}` : null;
  const low = Boolean(wallet && wallet.balance < wallet.costs.generate);
  const packs = pricing?.packs ?? [];
  const recommended = packs.includes(250) ? 250 : packs[Math.floor(packs.length / 2)] ?? null;

  return (
    <div>
      <PageHeader icon="wallet" title="Wallet" subtitle="Credits for e-way bill actions · the same wallet as the mobile app" actions={<SecondaryButton icon="refresh" loading={refreshing} onClick={() => void refresh()}>Refresh</SecondaryButton>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-5">
          <section className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-gradient-to-br from-ew-primary to-ew-secondary px-5 py-4 text-white shadow-sm">
            <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/75">Available credits</p>
            <p className="text-4xl font-bold tracking-tight">{wallet ? wallet.balance.toLocaleString('en-IN') : '—'}</p>
            <p className="mt-1 text-sm text-white/80">{wallet ? `${wallet.creditsUsed.toLocaleString('en-IN')} credits used so far` : store.online === false ? 'Offline — connect to see your balance' : 'Loading…'}</p>
            </div>
            {wallet ? <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium"><Icon name="truck" className="h-4 w-4 text-ew-gold" />{plural(wallet.costs.generate, 'credit')} per e-way bill</p> : null}
          </section>
          {wallet?.welcomeCredits ? (
            <Notice tone="success" title={`Get ${wallet.welcomeCredits} free credits`} action={<PrimaryButton href="/app/api-login" icon="key">Add portal login</PrimaryButton>}>Save your e-way bill portal API login for your GSTIN and we add free credits to try E-Way Easy. Once per GSTIN.</Notice>
          ) : low && wallet ? (
            <Notice tone="warning" title="Low balance">Generating an e-way bill needs {wallet.costs.generate} credits. Add credits to keep generating.</Notice>
          ) : null}

          <section id="add-credits" className="scroll-mt-24 rounded-2xl border-2 border-ew-gold/70 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-ink">Add credits</h2>
              <span className="text-xs text-ink-soft">Credits never expire · same wallet in the app</span>
            </div>
            {!wallet ? <p className="text-sm text-ink-soft">Loading prices…</p> : pricing && upi && pricing.packs.length ? (
              <>
                {recommended ? <p className="mb-3 text-sm text-ink-soft"><span className="font-semibold text-ink">{recommended} credits</span> covers about {wallet.costs.generate ? Math.floor(recommended / wallet.costs.generate) : 0} e-way bills, fewer top-ups and no stop in the middle of a dispatch.</p> : null}
                <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                  {pricing.packs.map((credits) => {
                    const best = credits === recommended;
                    return (
                    <button key={credits} type="button" onClick={() => buy(credits)} aria-label={`Buy ${credits} credits for ${creditsToRupees(credits, pricing)}${best ? ', most popular' : ''}`} className={`relative rounded-xl p-3 text-center transition ${best ? 'border-2 border-ew-gold bg-[#FFF8E6] shadow-md ring-4 ring-ew-gold/15 hover:bg-[#FFF1CC]' : 'border border-ew-line hover:border-ew-secondary hover:bg-ew-mint'}`}>
                      {best ? <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ew-gold px-2.5 py-0.5 text-[11px] font-bold text-ink shadow-sm">★ Most popular</span> : null}
                      <p className="text-2xl font-bold text-ink">{credits.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-ink-soft">credits</p>
                      <p className="mt-1 font-semibold text-ew-primary">{creditsToRupees(credits, pricing)}</p>
                      {wallet.costs.generate ? <p className="text-[11px] text-ink-faint">≈ {Math.floor(credits / wallet.costs.generate)} e-way bills</p> : null}
                      {best ? <p className="mt-1.5 rounded-lg bg-ew-primary px-2 py-1 text-xs font-semibold text-white">Buy now</p> : null}
                    </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <FormInput id="f-custom-credits" label="Other amount (credits)" className="min-w-[180px] flex-1" inputMode="numeric" value={custom} placeholder={`${pricing.min} or more`} onChange={(event) => setCustom(event.target.value.replace(/\D/g, '').slice(0, 6))} hint={custom ? `You pay ${rupees(Number(custom))}` : `1 credit = ${rupees(1)}`} />
                  <PrimaryButton icon="qr" disabled={!custom} onClick={() => buy(Number(custom))} className="mb-5">{custom ? `Buy ${custom} credits` : 'Buy'}</PrimaryButton>
                </div>
                <p className="mt-1 text-xs text-ink-soft">Pay by UPI (scan a QR code or use any UPI app). <span className="font-semibold text-ink">Credits are added after we confirm your payment</span>, usually within a few hours, and never expire.</p>
              </>
            ) : (
              <div className="rounded-xl bg-ew-mint p-4 text-sm text-ink-soft">
                <p className="font-semibold text-ink">Online payment is not available right now; contact support.</p>
                <p className="mt-1">Send a request with your wallet ID and credits are added after payment.</p>
                <p className="mt-2 text-xs">Wallet ID: <span className="font-mono text-ink">{store.workspaceId ?? '—'}</span></p>
                {requestHref ? <div className="mt-3"><PrimaryButton href={requestHref} external icon="mail">Contact support</PrimaryButton></div> : null}
              </div>
            )}
          </section>
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-3 text-base font-bold text-ink">What each action costs</h2>
            <dl className="divide-y divide-ew-line">
              {COST_ROWS.map((row) => (
                <div key={row.action} className="flex items-center justify-between py-2.5 text-sm">
                  <dt className="text-ink-soft">{row.label}</dt>
                  <dd className="font-semibold text-ink">{wallet ? (wallet.costs[row.action] ? `${wallet.costs[row.action]} credits` : 'Free') : '—'}</dd>
                </div>
              ))}
              {wallet?.gstLookups ? (
                <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <dt className="text-ink-soft">Verify a new party GSTIN (first {wallet.gstLookups.free} free · {Math.max(0, wallet.gstLookups.free - wallet.gstLookups.used)} left)</dt>
                  <dd className="shrink-0 font-semibold text-ink">{wallet.costs.gst_verify ? `${wallet.costs.gst_verify} credit${wallet.costs.gst_verify === 1 ? '' : 's'}` : 'Free'}</dd>
                </div>
              ) : wallet ? (
                <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <dt className="text-ink-soft">{wallet.gstPerDay ? `Fetch GST details (up to ${wallet.gstPerDay} new parties and ${wallet.gstPerDay} new transporters a day)` : 'Verify a party GSTIN'}</dt>
                  <dd className="shrink-0 font-semibold text-ink">Free</dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-2 text-xs text-ink-faint">Credits are taken only when the action succeeds. If the government portal rejects it, they are refunded automatically.</p>
          </section>

          {upi ? <UpiPayments wallet={wallet} rupees={rupees} reloadKey={reloadKey} /> : null}
          {upiPack !== null && upi && pricing ? <UpiPayDialog credits={upiPack} creditPricePaise={pricing.creditPricePaise} payee={upi} onClose={() => setUpiPack(null)} onSubmitted={upiSubmitted} /> : null}
        </div>
        <WalletHistory />
      </div>
    </div>
  );
}

function WalletHistory() {
  const store = useStore();
  const wallet = store.wallet;
  const months = wallet?.historyMonths ?? [];
  const [month, setMonth] = useState<string | null>(null);
  const [entries, setEntries] = useState<WalletEntry[] | null>(null);
  const [more, setMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (!month) {
      setEntries(wallet?.ledger.slice(0, PAGE) ?? []);
      setMore(wallet?.ledgerMore ?? (wallet?.ledger.length ?? 0) > PAGE);
      return;
    }
    let active = true;
    setEntries(null);
    api.walletHistory(month, PAGE)
      .then((result) => { if (active) { setEntries(result.entries); setMore(result.more); } })
      .catch((caught: unknown) => active && setError(caught instanceof ApiError ? caught.message : 'Could not load this month.'));
    return () => { active = false; };
  }, [month, wallet]);

  const showMore = async () => {
    const last = entries?.[entries.length - 1];
    if (!last || loadingMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const result = await api.walletHistory(month ?? '', PAGE, last.id);
      setEntries((current) => [...(current ?? []), ...result.entries.filter((entry) => !current?.some((item) => item.id === entry.id))]);
      setMore(result.more);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not load more entries.');
    } finally {
      setLoadingMore(false);
    }
  };

  const summary = months.find((item) => item.month === month);
  const shown = entries ?? [];
  const chip = (selected: boolean) => `rounded-full px-3 py-1.5 text-sm font-medium ${selected ? 'bg-ew-primary text-white' : 'border border-ew-line bg-white text-ink-soft hover:border-ew-secondary'}`;
  return (
    <section className="content-start rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-3 text-base font-bold text-ink">History</h2>
      {months.length ? (
        <div className="mb-3 flex flex-wrap gap-2">
          <button className={chip(!month)} onClick={() => setMonth(null)}>Recent</button>
          {months.map((item) => <button key={item.month} className={chip(month === item.month)} onClick={() => setMonth(item.month)}>{monthLabel(item.month)} · {item.count}</button>)}
        </div>
      ) : null}
      {summary ? <p className="mb-2 text-xs text-ink-soft">{summary.count} entries · +{summary.added} added · {summary.used} used</p> : null}
      {error ? <p className="mb-2 text-sm text-amber-700">{error}</p> : null}
      {month && !entries && !error ? <p className="text-sm text-ink-soft">Loading {monthLabel(month)}…</p> : shown.length ? (
        <ul className="divide-y divide-ew-line">
          {shown.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 py-2.5">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${entry.credits > 0 ? 'bg-ew-mint text-ew-primary' : 'bg-ew-bg text-ink-soft'}`}><Icon name={entry.credits > 0 ? 'plus' : entry.status === 'refunded' ? 'refresh' : 'truck'} className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink">{entry.status === 'refunded' ? `${entry.label} — refunded` : entry.label}</span>
                <span className="block text-xs text-ink-faint">{[formatDate(entry.at, true), entry.ewbNumber ? `No. ${entry.ewbNumber}` : null, entry.note].filter(Boolean).join(' · ')}</span>
              </span>
              <span className={`font-bold ${entry.status === 'refunded' ? 'text-ink-faint' : entry.credits > 0 ? 'text-ew-secondary' : 'text-ink'}`}>{entry.status === 'refunded' ? '0' : `${entry.credits > 0 ? '+' : ''}${entry.credits}`}</span>
            </li>
          ))}
        </ul>
      ) : month ? null : <p className="py-6 text-center text-sm text-ink-soft">No activity yet. Every e-way bill action and credit top-up appears here.</p>}
      {entries && more ? <div className="mt-3"><SecondaryButton icon="chevronDown" loading={loadingMore} onClick={() => void showMore()}>Show more</SecondaryButton></div> : null}
    </section>
  );
}
