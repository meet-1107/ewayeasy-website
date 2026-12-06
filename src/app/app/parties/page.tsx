'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/webapp/store';
import { relativeTime } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { Empty, Icon, Pill } from '@/webapp/ui';

/** Saved parties (buyers), synced with the app. */
export default function PartiesPage() {
  const store = useStore();
  const initial = useSearchParams().get('q') ?? '';
  const [query, setQuery] = useState(initial);
  useEffect(() => setQuery(initial), [initial]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...store.parties]
      .filter((party) => !q || [party.name, party.gstin, party.phone, party.state].some((value) => (value ?? '').toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [store.parties, query]);
  return (
    <div>
      <PageHeader icon="users" title="Saved Parties" subtitle={`${store.parties.length} saved · used to fill the buyer on invoices`} />
      <div className="relative mb-4 w-full sm:w-80">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, GSTIN, phone or state" aria-label="Search parties" className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
      </div>
      {shown.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((party) => (
            <article key={party.id} className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-ink">{party.name}</h2>
                {party.verified ? <Pill tone={party.verified.status.toLowerCase() === 'active' ? 'green' : 'red'}>{party.verified.status}</Pill> : null}
              </div>
              <p className="mt-1 text-sm tracking-wide text-ink-soft">{party.gstin || 'No GSTIN'}</p>
              <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-soft"><Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-ew-secondary" />{[party.address, [party.state, party.pincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ') || '—'}</p>
              <div className="mt-2 flex items-center justify-between text-xs text-ink-faint">
                <span>{party.phone || ''}</span>
                <span>Updated {relativeTime(party.updatedAt)}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon="users" title={store.parties.length ? 'No parties match' : 'No saved parties yet'} body={store.parties.length ? 'Try another search.' : 'Buyers you save while making invoices (here or in the app) appear here.'} />
      )}
    </div>
  );
}
