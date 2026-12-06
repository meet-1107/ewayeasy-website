'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from '@/webapp/api';
import { useStore, useScopedRecords } from '@/webapp/store';
import { formatDate, formatInr, invoiceIssues, invoiceTotals, releasedInvoiceIds, toEwbInput, transportIssues, uid, type Invoice } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { useDialog } from '@/webapp/components/Dialog';
import { Empty, Icon, Notice, Pill, plural, Spinner } from '@/webapp/ui';

type RowState =
  | { kind: 'working' }
  | { kind: 'done'; ewbId: string; ewbNumber: string }
  | { kind: 'failed'; message: string };

/**
 * Bulk e-way bills (same rules as the app's app/ewb/bulk.tsx): tick saved invoices, then their
 * bills are generated one after the other with the same checks, credits and duplicate protection
 * (one idempotency key per invoice) as a single bill.
 */
export default function BulkEwbPage() {
  const store = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const dialog = useDialog();
  const { invoices } = useScopedRecords();
  const [selected, setSelected] = useState<string[]>(() => (params.get('ids') ?? '').split(',').filter(Boolean));
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [running, setRunning] = useState(false);
  const [query, setQuery] = useState('');
  const stop = useRef(false);
  const generating = useRef(false);
  // Leaving the page stops after the bill in progress: no credits spent behind the user's back.
  useEffect(() => () => { stop.current = true; }, []);

  const provider = store.config?.ewbProvider ?? null;
  const cost1 = store.wallet?.costs?.generate ?? store.config?.creditCosts?.generate ?? 0;
  const balance = store.wallet?.balance ?? null;
  const released = useMemo(() => releasedInvoiceIds(store.invoices, store.ewbs), [store.invoices, store.ewbs]);

  /** Saved invoices that still need an e-way bill (plus ones finished on this page). */
  const candidates = useMemo(() => invoices
    .filter((invoice) => invoice.status !== 'draft' && (invoice.status !== 'ewb_generated' || rows[invoice.id]?.kind === 'done'))
    .sort((a, b) => (b.invoiceDate || '').localeCompare(a.invoiceDate || '')), [invoices, rows]);
  const problems = useMemo(() => Object.fromEntries(candidates.map((invoice) => [invoice.id, [...invoiceIssues(invoice, store.invoices, released), ...transportIssues(invoice)]])), [candidates, store.invoices, released]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((invoice) => !q || [invoice.invoiceNumber, invoice.buyerName, invoice.buyerGstin, invoice.vehicleNumber].some((value) => (value ?? '').toLowerCase().includes(q)));
  }, [candidates, query]);

  const chosen = candidates.filter((invoice) => selected.includes(invoice.id));
  const ready = chosen.filter((invoice) => !problems[invoice.id]?.length && rows[invoice.id]?.kind !== 'done');
  const cost = ready.length * cost1;
  const short = balance !== null && balance < cost;
  const doneCount = Object.values(rows).filter((row) => row.kind === 'done').length;
  const needsLogin = store.config?.ewbCredentialsRequired !== false;
  const saved = new Set((store.credentials ?? []).map((item) => item.gstin.toUpperCase()));
  const missingLogins = needsLogin && store.credentials ? [...new Set(chosen.map((invoice) => invoice.sellerGstin.trim().toUpperCase()))].filter((gstin) => gstin && !saved.has(gstin)) : [];

  const selectable = shown.filter((invoice) => !problems[invoice.id]?.length && rows[invoice.id]?.kind !== 'done');
  const allSelected = selectable.length > 0 && selectable.every((invoice) => selected.includes(invoice.id));
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const toggleAll = () => setSelected((current) => (allSelected ? current.filter((id) => !selectable.some((invoice) => invoice.id === id)) : [...new Set([...current, ...selectable.map((invoice) => invoice.id)])]));
  const setRow = (id: string, state: RowState) => setRows((current) => ({ ...current, [id]: state }));

  const generateAll = async () => {
    // Taken before the confirm, so a double click never starts two loops.
    if (generating.current || running || !ready.length) return;
    generating.current = true;
    try {
      if (missingLogins.length) {
        router.push(`/app/api-login?gstin=${missingLogins[0]}`);
        return;
      }
      if (short) {
        if (await dialog.confirm({ title: 'Not enough credits', message: `${plural(ready.length, 'e-way bill')} use ${cost} credits. Your wallet has ${balance}.`, confirmLabel: 'Open wallet', cancelLabel: 'Not now', tone: 'warning' })) router.push('/app/wallet');
        return;
      }
      const ok = await dialog.confirm({
        title: `Generate ${plural(ready.length, 'e-way bill')}?`,
        message: `This uses ${cost} credits${balance !== null ? ` (balance ${balance} → ${balance - cost})` : ''}. Credits for any bill that fails are refunded automatically.`,
        confirmLabel: 'Generate all',
      });
      if (!ok) return;
      setRunning(true);
      stop.current = false;
      for (const invoice of ready) {
        if (stop.current) break;
        setRow(invoice.id, { kind: 'working' });
        const key = invoice.idempotencyKey ?? uid('ewbreq_');
        await store.saveInvoice({ ...invoice, status: 'ready', ewbRequired: true, unsaved: false, idempotencyKey: key, updatedAt: new Date().toISOString() });
        try {
          const result = await api.generateEwb(key, toEwbInput(invoice));
          store.upsertEwb(result.ewb);
          if (result.balance !== undefined) store.setWalletBalance(result.balance);
          setRow(invoice.id, { kind: 'done', ewbId: result.ewb.id, ewbNumber: result.ewb.ewbNumber });
        } catch (error) {
          const apiError = error instanceof ApiError ? error : null;
          if (apiError?.code === 'duplicate' && apiError.body['ewb']) {
            const existing = apiError.body['ewb'] as { id: string; ewbNumber: string };
            store.upsertEwb(apiError.body['ewb'] as never);
            setRow(invoice.id, { kind: 'done', ewbId: existing.id, ewbNumber: existing.ewbNumber });
            continue;
          }
          const uncertain = !apiError || apiError.status === 0 || apiError.status >= 500;
          setRow(invoice.id, { kind: 'failed', message: uncertain ? 'No answer from the portal. Open the invoice later and check; trying again never makes a duplicate.' : apiError.message });
          // Nothing after this can succeed: stop.
          if (apiError?.code === 'insufficient_credits' || apiError?.code === 'credentials_missing' || apiError?.code === 'provider_not_configured') stop.current = true;
        }
      }
    } finally {
      generating.current = false;
      setRunning(false);
      void store.refreshWallet();
    }
  };

  return (
    <div className="pb-28">
      <PageHeader icon="listChecks" title="Bulk E-Way Bill" subtitle="Tick your invoices and generate all their e-way bills in one go." actions={<SecondaryButton href="/app/eway-bill/consolidate" icon="layers">Consolidated e-way bill</SecondaryButton>} />
      <div className="grid gap-3">
        {provider?.sandbox ? <Notice tone="warning" title="Sandbox provider — test only">These bill numbers are not valid for moving goods.</Notice> : null}
        {!provider ? <Notice tone="warning" title="EWB provider setup required">Generation is switched off until a provider is connected.</Notice> : null}
        {missingLogins.length ? <Notice tone="warning" title="E-way bill portal login needed" action={<PrimaryButton href={`/app/api-login?gstin=${missingLogins[0]}`} icon="key">Set up API login</PrimaryButton>}>Add the API login for {missingLogins.join(', ')} first.</Notice> : null}
        {short && ready.length ? <Notice tone="warning" title="Not enough credits" action={<GoldButton href="/app/wallet" icon="wallet">Add credits</GoldButton>}>{plural(ready.length, 'bill')} need {cost} credits; your wallet has {balance}.</Notice> : null}
      </div>

      <div className="my-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-80">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Invoice no., buyer or vehicle" aria-label="Search invoices" className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
        </div>
        <p className="text-sm text-ink-soft">{plural(candidates.length, 'invoice')} without an e-way bill</p>
      </div>

      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl border border-ew-line bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-ew-bg text-left text-ink-soft">
              <tr>
                <th className="w-12 px-4 py-3"><input type="checkbox" className="h-4 w-4 accent-ew-primary" checked={allSelected} onChange={toggleAll} disabled={running || !selectable.length} aria-label="Select all ready invoices" /></th>
                <th className="px-4 py-3 font-semibold">Invoice</th>
                <th className="px-4 py-3 font-semibold">Buyer</th>
                <th className="px-4 py-3 font-semibold">Vehicle</th>
                <th className="px-4 py-3 text-right font-semibold">Value</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((invoice: Invoice) => {
                const row = rows[invoice.id];
                const issues = problems[invoice.id] ?? [];
                const canPick = !issues.length && row?.kind !== 'done';
                return (
                  <tr key={invoice.id} className={`border-t border-ew-line ${selected.includes(invoice.id) ? 'bg-ew-mint/60' : 'hover:bg-ew-bg/60'}`}>
                    <td className="px-4 py-3"><input type="checkbox" className="h-4 w-4 accent-ew-primary" checked={selected.includes(invoice.id) && canPick} disabled={!canPick || running} onChange={() => toggle(invoice.id)} aria-label={`Select invoice ${invoice.invoiceNumber}`} /></td>
                    <td className="px-4 py-3"><Link href={`/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`} className="font-semibold text-ew-primary hover:underline">{invoice.invoiceNumber || 'No number'}</Link><span className="block text-xs text-ink-faint">{invoice.invoiceDate ? formatDate(invoice.invoiceDate) : ''}</span></td>
                    <td className="px-4 py-3"><span className="block text-ink">{invoice.buyerName || 'No buyer'}</span><span className="block text-xs text-ink-faint">{invoice.buyerGstin || 'URP'}</span></td>
                    <td className="px-4 py-3">{invoice.vehicleNumber || '—'}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatInr(invoiceTotals(invoice).total)}</td>
                    <td className="px-4 py-3">
                      {row?.kind === 'working' ? <span className="inline-flex items-center gap-2 text-ink-soft"><Spinner className="h-4 w-4 text-ew-primary" />Generating…</span>
                        : row?.kind === 'done' ? <Link href={`/app/eway-bill/view?id=${encodeURIComponent(row.ewbId)}`} className="inline-flex items-center gap-1 font-semibold text-ew-primary hover:underline"><Pill tone="green">Generated</Pill> EWB {row.ewbNumber}</Link>
                        : row?.kind === 'failed' ? <span className="block max-w-xs text-xs text-red-700">{row.message} <Link className="font-semibold underline" href={`/app/sales-invoice/create?id=${encodeURIComponent(invoice.id)}`}>Open</Link></span>
                        : issues.length ? <span className="block max-w-xs text-xs text-red-700">{issues[0]!.message}{issues.length > 1 ? ` (+${issues.length - 1} more)` : ''} <Link className="font-semibold underline" href={`/app/sales-invoice/create?id=${encodeURIComponent(invoice.id)}`}>Fix</Link></span>
                        : <Pill tone="neutral">Ready</Pill>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="file" title={candidates.length ? 'No invoice matches the search' : 'All invoices have e-way bills'} body="Saved invoices without an e-way bill appear here, ready to generate together." action={<GoldButton href="/app/sales-invoice/create" icon="plus">Create sales invoice</GoldButton>} />
      )}
      <p className="mt-3 text-xs text-ink-faint">Bills are generated one after the other. Invoices with missing details can&apos;t be ticked: click Fix, then come back.</p>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ew-line bg-white/95 px-4 py-3 backdrop-blur lg:left-[240px]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3">
          <p className="mr-auto text-sm text-ink-soft"><strong className="text-ink">{ready.length}</strong> ready · <strong className="text-ew-primary">{cost}</strong> credits{balance !== null ? ` · balance ${balance}` : ''}{running ? ' · keep this page open' : ''}</p>
          {!running && doneCount > 0 && ready.length === 0 ? (
            <PrimaryButton href="/app/eway-bill/history" icon="check">Done · {doneCount} generated</PrimaryButton>
          ) : running ? (
            <SecondaryButton icon="pause" onClick={() => { stop.current = true; }}>Stop after this bill</SecondaryButton>
          ) : (
            <GoldButton icon={missingLogins.length ? 'key' : 'zap'} disabled={!provider || !ready.length || store.online === false} onClick={() => void generateAll()}>
              {missingLogins.length ? 'Set up e-way bill portal login' : `Generate ${plural(ready.length, 'e-way bill')}`}
            </GoldButton>
          )}
        </div>
      </div>
    </div>
  );
}
