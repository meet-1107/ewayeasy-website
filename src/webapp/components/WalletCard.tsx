'use client';
import Link from 'next/link';
import { useStore } from '../store';
import { formatDate, relativeTime } from '../shared/domain';
import { Icon, plural } from '../ui';

/** Credits one e-way bill costs, from the server (GET /config, else GET /wallet); null until known. Never hard-coded. */
export function useBillCost() {
  const store = useStore();
  return store.config?.creditCosts?.generate ?? store.wallet?.costs.generate ?? null;
}

/** Compact wallet for the sidebar: balance, what one e-way bill costs, Add credits. */
export function SidebarWalletCard() {
  const store = useStore();
  const cost = useBillCost();
  const wallet = store.wallet;
  const low = Boolean(wallet && cost !== null && wallet.balance < cost);
  return (
    <div className="rounded-xl bg-black/15 p-3.5 ring-1 ring-white/10">
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/70">
        <span>Wallet</span>
        <Icon name="wallet" className="h-4 w-4 text-ew-gold" />
      </div>
      <p className="mt-1 text-2xl font-bold text-white">
        {wallet ? wallet.balance.toLocaleString('en-IN') : '—'}
        <span className={`ml-1 text-sm font-semibold ${low ? 'text-ew-gold' : 'text-white/70'}`}>credits{low ? ' · low' : ''}</span>
      </p>
      <p className="text-xs text-white/70">{cost !== null ? `${plural(cost, 'credit')} per e-way bill` : 'Loading prices…'}</p>
      <Link href="/app/wallet" className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-bold text-ew-primary hover:bg-ew-mint">
        <Icon name="plus" className="h-4 w-4" />Add credits
      </Link>
    </div>
  );
}

/** Full wallet card for the dashboard: balance, cost per action, last top-up, Add credits. */
export function WalletCard() {
  const store = useStore();
  const wallet = store.wallet;
  const costs = store.config?.creditCosts ?? wallet?.costs ?? null;
  const lastTopUp = wallet?.ledger.find((entry) => entry.kind === 'topup' && entry.status === 'credited');
  const low = Boolean(wallet && costs && wallet.balance < costs.generate);
  const rows: { label: string; value: number | undefined }[] = costs
    ? [
        { label: 'E-way bill', value: costs.generate },
        { label: 'Part-B / vehicle update', value: costs.part_b },
        { label: 'Cancel', value: costs.cancel },
        { label: 'Extend validity', value: costs.extend },
      ]
    : [];
  return (
    <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-ink"><Icon name="wallet" className="h-5 w-5 text-ew-primary" />Wallet</h2>
        <Link href="/app/wallet" className="text-sm font-semibold text-ew-secondary hover:underline">History</Link>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-ink">
        {wallet ? wallet.balance.toLocaleString('en-IN') : '—'}
        <span className={`ml-1.5 text-sm font-semibold ${low ? 'text-amber-600' : 'text-ink-soft'}`}>credits{low ? ' · low balance' : ''}</span>
      </p>
      {rows.length ? (
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-ink-soft">{row.label}</dt>
              <dd className="text-right font-medium text-ink">{row.value ? plural(row.value, 'credit') : 'Free'}</dd>
            </div>
          ))}
        </dl>
      ) : <p className="mt-3 text-sm text-ink-faint">{store.online === false ? 'Offline: connect to see your wallet.' : 'Loading prices…'}</p>}
      <p className="mt-3 text-xs text-ink-faint">{lastTopUp ? `Last top-up: ${plural(lastTopUp.credits, 'credit')} on ${formatDate(lastTopUp.at)} (${relativeTime(lastTopUp.at)})` : wallet ? 'No top-ups yet.' : ''}</p>
      <Link href="/app/wallet" className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-ew-gold px-4 py-2.5 text-sm font-bold text-ink hover:bg-ew-gold-dark">
        <Icon name="plus" className="h-4 w-4" />Add credits
      </Link>
    </section>
  );
}
