'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { formatDate, formatInr, invoiceTotals, isPurchase } from '../shared/domain';
import { Icon, plural } from '../ui';
import { GstinSwitcher, NotificationMenu, UserProfileMenu, useDismiss } from './Menus';
import { useBillCost } from './WalletCard';

type Hit = { key: string; title: string; detail: string; href: string; kind: 'Invoice' | 'Party' | 'GSTIN' };

/** Searches this account's invoices and parties (by number, name or GSTIN) in the synced local store. */
function useSearch(query: string) {
  const store = useStore();
  return useMemo<Hit[]>(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: Hit[] = [];
    for (const invoice of store.invoices) {
      if (invoice.unsaved || isPurchase(invoice)) continue;
      if ([invoice.invoiceNumber, invoice.buyerName, invoice.buyerGstin, invoice.ewbNumber ?? ''].some((value) => value.toLowerCase().includes(q))) {
        hits.push({ key: `i-${invoice.id}`, kind: 'Invoice', title: `${invoice.invoiceNumber || 'Draft'} · ${invoice.buyerName || 'No buyer'}`, detail: `${formatDate(invoice.invoiceDate)} · ${formatInr(invoiceTotals(invoice).total)}`, href: `/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}` });
      }
      if (hits.length >= 6) break;
    }
    for (const party of store.parties) {
      if ([party.name, party.gstin, party.phone].some((value) => (value ?? '').toLowerCase().includes(q))) {
        hits.push({ key: `p-${party.id}`, kind: 'Party', title: party.name, detail: party.gstin || party.state || 'No GSTIN', href: `/app/parties?q=${encodeURIComponent(party.gstin || party.name)}` });
      }
      if (hits.length >= 10) break;
    }
    for (const registration of store.business?.gstRegistrations ?? []) {
      if (registration.gstin.toLowerCase().includes(q)) hits.push({ key: `g-${registration.gstin}`, kind: 'GSTIN', title: registration.gstin, detail: `Your registration · ${registration.state}`, href: '/app/settings' });
    }
    return hits.slice(0, 12);
  }, [query, store.invoices, store.parties, store.business]);
}

function Search({ id }: { id: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const hits = useSearch(query);
  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };
  return (
    <div className="relative w-full" ref={ref}>
      <form role="search" onSubmit={(event) => { event.preventDefault(); if (hits[0]) go(hits[0].href); }}>
        <label htmlFor={id} className="sr-only">Search invoices, parties or GSTIN</label>
        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-soft"><Icon name="search" className="h-5 w-5" /></span>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search invoices, parties or GSTIN…"
          autoComplete="off"
          className="h-11 w-full rounded-xl border border-ew-line bg-ew-bg pl-11 pr-3 text-[15px] text-ink placeholder:text-ink-faint focus:border-ew-secondary focus:bg-white focus:outline-none focus:ring-2 focus:ring-ew-secondary/20"
        />
      </form>
      {open && query.trim().length >= 2 ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2 rounded-2xl border border-ew-line bg-white p-1.5 shadow-lift">
          {hits.length ? (
            <ul className="max-h-[60vh] overflow-y-auto">
              {hits.map((hit) => (
                <li key={hit.key}>
                  <button onClick={() => go(hit.href)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-ew-bg">
                    <span className="rounded-md bg-ew-mint px-1.5 py-0.5 text-[10px] font-bold uppercase text-ew-primary">{hit.kind}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{hit.title}</span>
                      <span className="block truncate text-xs text-ink-faint">{hit.detail}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="px-3 py-3 text-sm text-ink-faint">Nothing found for “{query.trim()}”.</p>}
        </div>
      ) : null}
    </div>
  );
}

/** Top bar (80 px): menu toggle, search, GSTIN switcher, credits, notifications, account. */
export default function AppHeader({ onMenu }: { onMenu: () => void }) {
  const store = useStore();
  const cost = useBillCost();
  const wallet = store.wallet;
  return (
    <header className="sticky top-0 z-30 border-b border-ew-line bg-white">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:h-20 lg:px-6">
        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink hover:bg-ew-bg" onClick={onMenu} aria-label="Toggle menu"><Icon name="menu" className="h-6 w-6" /></button>
        <div className="hidden min-w-0 max-w-[560px] flex-1 md:block"><Search id="app-search" /></div>
        <div className="flex-1 md:hidden" />
        <GstinSwitcher className="hidden w-[240px] xl:block" />
        <Link
          href="/app/wallet"
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-ew-line bg-white px-2.5 py-1.5 text-sm font-semibold text-ink hover:border-ew-secondary sm:px-3"
          title={cost !== null ? `${plural(cost, 'credit')} per e-way bill · Add credits` : 'Wallet'}
          aria-label={`Wallet: ${wallet ? `${wallet.balance} credits` : 'loading'}${cost !== null ? `, ${cost} credits per e-way bill` : ''}. Add credits`}
        >
          <Icon name="wallet" className="h-4 w-4 text-ew-primary" />
          <span>{wallet ? wallet.balance.toLocaleString('en-IN') : '—'}</span>
          <span className="hidden text-ink-faint sm:inline">credits</span>
          <span className="grid h-5 w-5 place-items-center rounded-full bg-ew-gold text-ink"><Icon name="plus" className="h-3 w-3" strokeWidth={3} /></span>
        </Link>
        <NotificationMenu />
        <UserProfileMenu />
      </div>
      {/* Small screens: search and the GSTIN switcher on their own row. */}
      <div className="grid gap-2 border-t border-ew-line px-3 py-2 sm:px-5 md:grid-cols-1 xl:hidden">
        <div className="md:hidden"><Search id="app-search-m" /></div>
        <GstinSwitcher />
      </div>
    </header>
  );
}
