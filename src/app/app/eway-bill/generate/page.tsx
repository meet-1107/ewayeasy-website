'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { api, ApiError, type ProviderIssue } from '@/webapp/api';
import { useStore, useScopedRecords } from '@/webapp/store';
import { formatDate, formatInr, invoiceIssues, invoiceTotals, releasedInvoiceIds, toEwbInput, transportIssues, uid, type EwbRecord, type Invoice } from '@/webapp/shared/domain';
import { creditCheck, ewbPendingInvoices, initialInvoiceTab, type InvoiceTab } from '@/webapp/flow';
import PageHeader from '@/webapp/components/PageHeader';
import InvoiceEditor from '@/webapp/components/InvoiceEditor';
import { EWayBillPreview, GoodsDetailsTable, PartyDetailsCard, ProgressStepper } from '@/webapp/components/Documents';
import { DocumentActions } from '@/webapp/components/DocumentActions';
import { TransportForm, transportOf, type TransportFields } from '@/webapp/components/TransportForm';
import { useDialog } from '@/webapp/components/Dialog';
import { FormCheckbox, FormSelect } from '@/webapp/components/FormInput';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { useBillCost } from '@/webapp/components/WalletCard';
import { Icon, Notice, Pill, plural, Spinner } from '@/webapp/ui';

type Phase = 'idle' | 'checking' | 'review' | 'submitting' | 'generated' | 'rejected' | 'uncertain';
const STEPS = ['Invoice Details', 'Transport Details', 'Review & Generate'];
const sectionLabel: Record<ProviderIssue['section'], string> = { seller: 'Seller', buyer: 'Receiver', invoice: 'Invoice', items: 'Products', transport: 'Transport' };

/**
 * Generate E-Way Bill (web port of the app's invoice → app/ewb/review/[invoiceId].tsx flow):
 * 1 choose a saved invoice that needs a bill, or create one inline · 2 transport (Part-B) ·
 * 3 review with the provider's checks, the cost from GET /config and the balance, then
 * POST /ewb/generate with the invoice's idempotency key (retries never create a second bill).
 * ?invoice=<id> opens straight on that invoice's transport details.
 */
export default function GenerateEwbPage() {
  const store = useStore();
  const dialog = useDialog();
  const router = useRouter();
  const requested = useSearchParams().get('invoice');
  const { invoices } = useScopedRecords();
  const cost = useBillCost();
  const balance = store.wallet?.balance ?? null;
  const pending = useMemo(() => ewbPendingInvoices(invoices), [invoices]);
  const [selectedId, setSelectedId] = useState<string | null>(requested);
  // A requested or just-created invoice stays selectable even when it belongs to another GSTIN of the account.
  const choices = useMemo(() => {
    const extra = selectedId ? store.invoices.find((item) => item.id === selectedId && !item.unsaved && item.status === 'ready') : undefined;
    return extra && !pending.some((item) => item.id === extra.id) ? [extra, ...pending] : pending;
  }, [pending, selectedId, store.invoices]);
  const selected = choices.find((item) => item.id === selectedId) ?? choices[0] ?? null;

  const [tab, setTab] = useState<InvoiceTab | null>(null);
  const [step, setStep] = useState(0);
  const listReady = store.isHydrated && (Boolean(store.lastSyncAt) || store.syncState === 'offline' || store.syncState === 'error' || store.invoices.length > 0);
  useEffect(() => {
    if (tab !== null || !listReady) return;
    const requestedInvoice = requested ? store.invoices.find((item) => item.id === requested) : undefined;
    if (requestedInvoice?.status === 'ewb_generated' && requestedInvoice.ewbId) {
      router.replace(`/app/eway-bill/view?id=${encodeURIComponent(requestedInvoice.ewbId)}`);
      return;
    }
    const first = initialInvoiceTab(requestedInvoice && requestedInvoice.status === 'ready' ? [requestedInvoice, ...pending] : pending, requested);
    setTab(first);
    if (first === 'saved' && requestedInvoice?.status === 'ready') setStep(1);
  }, [tab, listReady, requested, pending, store.invoices, router]);

  // Transport details (Part-B), edited here and saved onto the invoice like the app's invoice editor.
  const [transport, setTransport] = useState<TransportFields | null>(null);
  const [attempted, setAttempted] = useState(false);
  useEffect(() => {
    setTransport(selected ? transportOf(selected) : null);
    setAttempted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);
  const work: Invoice | null = selected && transport ? { ...selected, ...transport } : null;
  const released = useMemo(() => releasedInvoiceIds(store.invoices, store.ewbs), [store.invoices, store.ewbs]);
  const problems = useMemo(() => (work ? [...invoiceIssues(work, store.invoices, released), ...transportIssues(work)] : []), [work, store.invoices, released]);
  const errorFor = (field: string) => (attempted ? problems.find((item) => item.field === field)?.message : undefined);

  // Review and generate (app/ewb/review/[invoiceId].tsx).
  const [phase, setPhase] = useState<Phase>('idle');
  const [issues, setIssues] = useState<ProviderIssue[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [problem, setProblem] = useState<{ title: string; body: string; reference?: string; login?: boolean } | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [generated, setGenerated] = useState<EwbRecord | null>(null);
  const [loginMissing, setLoginMissing] = useState(false);
  const inFlight = useRef(false);
  const requestKey = useRef<string | null>(null);
  const stored = selected ? store.invoices.find((item) => item.id === selected.id) ?? selected : null;
  const provider = store.config?.ewbProvider ?? null;
  const sellerGstin = stored?.sellerGstin.trim().toUpperCase() ?? '';

  const check = useCallback(async (invoice: Invoice) => {
    setPhase('checking');
    setProblem(null);
    try {
      const result = await api.validateEwb(toEwbInput(invoice));
      setIssues(result.issues);
      setWarnings(result.warnings);
      setPhase('review');
    } catch (error) {
      setIssues([]);
      setPhase('review');
      if (error instanceof ApiError && error.code === 'provider_not_configured') setProblem({ title: 'EWB provider setup required', body: 'Generation is disabled until an authorized provider is connected. You can keep preparing drafts.' });
      else setProblem({ title: 'Could not check with the provider', body: error instanceof ApiError ? error.message : 'Check your connection and try again.' });
    }
  }, []);

  // Portal API login for the seller GSTIN, checked each time the review opens (as the app does on focus).
  useEffect(() => {
    if (step !== 2 || !store.config?.ewbCredentialsRequired || !sellerGstin || !store.workspaceId) { setLoginMissing(false); return; }
    let active = true;
    api.ewbCredentials().then((result) => { if (active) setLoginMissing(result.required && !result.credentials.some((credential) => credential.gstin === sellerGstin)); }).catch(() => undefined);
    return () => { active = false; };
  }, [step, sellerGstin, store.config?.ewbCredentialsRequired, store.workspaceId]);

  const continueToReview = async () => {
    if (!work) return;
    setAttempted(true);
    if (problems.length) {
      const transportOnly = problems.every((item) => item.section === 'transport');
      dialog.toast(transportOnly ? 'Add the transport details to generate the e-way bill' : `Fix ${problems.length} item${problems.length === 1 ? '' : 's'} on the invoice first`, 'danger');
      return;
    }
    const ready: Invoice = { ...work, status: 'ready', ewbRequired: true, unsaved: false, updatedAt: new Date().toISOString() };
    await store.saveInvoice(ready);
    if (ready.transporterName.trim() && !store.transporters.some((item) => item.name.toLowerCase() === ready.transporterName.trim().toLowerCase())) {
      await store.saveTransporter({ name: ready.transporterName.trim(), transporterId: ready.transporterId, vehicleNumber: ready.vehicleNumber });
    }
    setAcknowledged(false);
    setStep(2);
    void check(ready);
  };

  const confirmSpend = async () => {
    if (!cost) return true;
    if (balance !== null && balance < cost) {
      if (await dialog.confirm({ title: 'Not enough credits', message: `Generating this e-way bill uses ${cost} credits. Your wallet has ${balance}.`, confirmLabel: 'Open wallet', cancelLabel: 'Not now', tone: 'warning' })) router.push('/app/wallet');
      return false;
    }
    return dialog.confirm({ title: `Use ${cost} credits?`, message: `Generating this e-way bill uses ${cost} credits.${balance !== null ? ` Balance: ${balance} → ${balance - cost}.` : ''} Credits are refunded automatically if it fails.`, confirmLabel: `Use ${cost} credits` });
  };

  const submit = async (confirmedRetry = false) => {
    if (!stored) return;
    if (loginMissing) { router.push(`/app/api-login?gstin=${encodeURIComponent(sellerGstin)}`); return; }
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      if (phase === 'uncertain' && !confirmedRetry) {
        if (!(await dialog.confirm({ title: 'Try submitting again?', message: 'We will reuse the same request ID, so the provider returns the existing bill instead of creating a duplicate if the first attempt went through.', confirmLabel: 'Submit again' }))) return;
      } else if (!(await confirmSpend())) return;
      setPhase('submitting');
      setProblem(null);
      const key = requestKey.current ?? stored.idempotencyKey ?? uid('ewbreq_');
      requestKey.current = key;
      if (!stored.idempotencyKey) await store.saveInvoice({ ...stored, idempotencyKey: key });
      try {
        const result = await api.generateEwb(key, toEwbInput(stored));
        store.upsertEwb(result.ewb);
        setGenerated(result.ewb);
        setPhase('generated');
        dialog.toast(`E-way bill ${result.ewb.ewbNumber} generated${result.replay || !cost ? '' : ` · ${cost} credits used`}`, 'success');
        store.setWalletBalance(result.balance);
        void store.refreshWallet();
      } catch (error) {
        const apiError = error instanceof ApiError ? error : null;
        if (!apiError || apiError.status === 0 || apiError.status >= 500) {
          setPhase('uncertain');
          setProblem({ title: 'Waiting for provider confirmation', body: apiError?.code === 'outcome_unknown' ? apiError.message : 'We could not confirm whether the bill was created. Check the status before trying again — retries never create a duplicate.' });
        } else if (apiError.code === 'rejected') {
          setIssues((apiError.body.issues as ProviderIssue[]) ?? []);
          setPhase('rejected');
          const login = apiError.body.code === 'LOGIN_INVALID';
          setProblem({ title: login ? 'Portal login not accepted (error 108)' : 'The provider rejected some details', body: apiError.message, reference: apiError.body.reference as string | undefined, login });
        } else if (apiError.code === 'duplicate' && apiError.body.ewb) {
          const existing = apiError.body.ewb as EwbRecord;
          store.upsertEwb(existing);
          setPhase('review');
          if (await dialog.confirm({ title: 'Bill already exists', message: apiError.message, confirmLabel: 'Open bill', cancelLabel: 'Close' })) router.replace(`/app/eway-bill/view?id=${encodeURIComponent(existing.id)}`);
        } else if (apiError.code === 'credentials_missing') {
          setPhase('review');
          setLoginMissing(true);
          setProblem({ title: 'E-way bill portal login needed', body: apiError.message, login: true });
        } else if (apiError.code === 'insufficient_credits') {
          setPhase('review');
          void store.refreshWallet();
          if (await dialog.confirm({ title: 'Not enough credits', message: apiError.message, confirmLabel: 'Open wallet', cancelLabel: 'Not now', tone: 'warning' })) router.push('/app/wallet');
        } else if (apiError.code === 'pending') {
          setPhase('uncertain');
          setProblem({ title: 'Already submitting', body: apiError.message });
        } else {
          setPhase('review');
          setProblem({ title: 'Could not generate', body: apiError.message });
        }
      }
    } finally {
      inFlight.current = false;
    }
  };

  const checkStatus = async () => {
    if (!stored) return;
    setPhase('checking');
    try {
      const list = await api.listEwbs();
      const found = list.ewbs.find((ewb) => ewb.invoiceId === stored.id && ewb.status !== 'cancelled');
      if (found) {
        store.upsertEwb(found);
        setGenerated(found);
        setPhase('generated');
        return;
      }
      setPhase('uncertain');
      setProblem({ title: 'Not found yet', body: 'No bill is recorded for this invoice yet; the provider may still be processing. Submitting again is safe: it reuses the same request and never creates or charges a second bill.' });
    } catch (error) {
      setPhase('uncertain');
      const apiError = error instanceof ApiError ? error : null;
      if (!apiError || apiError.code === 'offline' || apiError.code === 'timeout') setProblem({ title: apiError?.code === 'timeout' ? 'No answer yet' : 'Still offline', body: apiError?.code === 'timeout' ? 'The server took too long to respond. Check the status again in a moment.' : 'Reconnect, then check the status again.' });
      else setProblem({ title: 'Could not check the status', body: apiError.message });
    }
  };

  const startAgain = () => {
    setGenerated(null);
    setPhase('idle');
    setStep(0);
    setSelectedId(null);
    setIssues([]);
    setWarnings([]);
    setProblem(null);
    requestKey.current = null;
    setTab(initialInvoiceTab(pending));
    router.replace('/app/eway-bill/generate');
  };

  const editHref = selected ? `/app/sales-invoice/create?id=${encodeURIComponent(selected.id)}&from=ewb` : '/app/sales-invoice/create?from=ewb';
  const credits = creditCheck(cost, balance);
  const blocking = issues.length > 0 || !provider || store.online === false;
  const busy = phase === 'checking' || phase === 'submitting';
  const verified = store.credentials?.some((item) => item.gstin.toUpperCase() === (sellerGstin || store.activeGstin.toUpperCase()) && item.status === 'verified');

  const header = <PageHeader icon="zap" title="Generate E-Way Bill" subtitle="From your sales invoice in three steps" actions={cost !== null ? <span className="inline-flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2 text-sm font-semibold text-ew-primary"><Icon name="zap" className="h-4 w-4 text-ew-gold" />{plural(cost, 'credit')} per e-way bill</span> : undefined} />;

  if (tab === null) return <div>{header}<div className="flex items-center gap-3 rounded-2xl border border-ew-line bg-white p-6 text-sm text-ink-soft"><Spinner className="h-5 w-5 text-ew-primary" />Loading your invoices…</div></div>;

  const generatedNow = phase === 'generated' && generated;
  const stepper = <ProgressStepper steps={STEPS} current={generatedNow ? 3 : step} onStep={generatedNow || busy ? undefined : (index) => setStep(index)} />;

  return (
    <div>
      {header}
      {store.credentials && !verified && store.config?.ewbCredentialsRequired !== false && !generatedNow ? (
        <div className="mb-4"><Notice tone="warning" title="API login needed for this GSTIN" action={<PrimaryButton href={`/app/api-login?gstin=${encodeURIComponent(sellerGstin || store.activeGstin)}`} icon="key">Set up API login</PrimaryButton>}>E-way bills for {sellerGstin || store.activeGstin || 'this GSTIN'} are filed with the API login you create once on the e-way bill portal.</Notice></div>
      ) : null}

      {step === 0 && tab === 'create' && !generatedNow ? (
        <div className="grid gap-5">
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
            {stepper}
            <h2 className="mt-6 text-lg font-bold text-ink">1. Select invoice</h2>
            <InvoiceTabs tab={tab} onTab={setTab} pendingCount={choices.length} />
            {!choices.length ? <p className="mt-3 text-sm text-ink-soft">No saved invoice is waiting for an e-way bill, so start with the invoice. After saving it you go straight to the transport details.</p> : null}
          </section>
          <InvoiceEditor mode="ewb" onSaved={(invoice) => { setSelectedId(invoice.id); setTab('saved'); setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,500px)]">
          <section className="grid gap-5 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
            {stepper}
            {generatedNow ? (
              <div className="grid gap-3">
                <Notice tone="success" title={`E-way bill ${generated.ewbNumber} generated`}>Invoice {generated.invoiceNumber} · {generated.buyerName}. It is in your E-Way Bills list and on your phone.</Notice>
                <div className="flex flex-wrap gap-2">
                  <PrimaryButton href={`/app/eway-bill/view?id=${encodeURIComponent(generated.id)}`} icon="eye">View e-way bill</PrimaryButton>
                  <SecondaryButton icon="plus" onClick={startAgain}>Generate another</SecondaryButton>
                  <SecondaryButton href="/app/eway-bill/history" icon="history">E-Way Bills</SecondaryButton>
                  <SecondaryButton href="/app/dashboard" icon="home">Dashboard</SecondaryButton>
                </div>
              </div>
            ) : step === 0 ? (
              <>
                <div className="grid gap-3">
                  <h2 className="text-lg font-bold text-ink">1. Select invoice</h2>
                  <InvoiceTabs tab="saved" onTab={setTab} pendingCount={choices.length} />
                  {selected ? (
                    <FormSelect id="f-pick-invoice" label="Saved invoice waiting for an e-way bill" value={selected.id} onChange={(event) => setSelectedId(event.target.value)}
                      options={choices.map((invoice) => ({ value: invoice.id, label: `${invoice.invoiceNumber || 'No number'} | ${formatInr(invoiceTotals(invoice).total)} · ${invoice.buyerName || 'No buyer'} · ${formatDate(invoice.invoiceDate)}` }))} />
                  ) : null}
                </div>
                {selected ? (
                  <>
                    <div className="grid gap-3">
                      <h2 className="text-lg font-bold text-ink">2. Consignor &amp; consignee details</h2>
                      <div className="grid gap-4 md:grid-cols-2">
                        <PartyDetailsCard title="From (Dispatch From)" name={selected.sellerName} gstin={selected.sellerGstin} address={selected.dispatchFrom || selected.sellerAddress} state={selected.dispatchState || selected.sellerState} pincode={selected.dispatchPincode || selected.sellerPincode} />
                        <PartyDetailsCard title="To (Ship To)" name={selected.shipToName || selected.buyerName} gstin={selected.shipToGstin || selected.buyerGstin} address={selected.shipTo || selected.buyerAddress} state={selected.shipToState || selected.buyerState} pincode={selected.shipToPincode || selected.buyerPincode} />
                      </div>
                    </div>
                    <div className="grid gap-3">
                      <h2 className="text-lg font-bold text-ink">3. Goods details</h2>
                      <GoodsDetailsTable lines={selected.lines.filter((line) => line.description.trim() || line.taxablePaise)} />
                      <p className="text-right text-sm text-ink-soft">Taxable {formatInr(invoiceTotals(selected).taxable)} · Tax {formatInr(invoiceTotals(selected).tax)} · <span className="font-semibold text-ink">Total {formatInr(invoiceTotals(selected).total)}</span></p>
                    </div>
                    {attempted && problems.some((item) => item.section !== 'transport') ? <Notice tone="danger" title="Fix the invoice first" action={<SecondaryButton href={editHref} icon="pencil">Edit invoice</SecondaryButton>}>{problems.filter((item) => item.section !== 'transport').slice(0, 3).map((item) => item.message).join(' · ')}</Notice> : null}
                    <div className="flex flex-wrap gap-2">
                      <SecondaryButton href={editHref} icon="pencil">Edit invoice</SecondaryButton>
                      <PrimaryButton iconRight="arrowRight" onClick={() => setStep(1)} className="sm:flex-1">Continue to transport details</PrimaryButton>
                    </div>
                  </>
                ) : null}
              </>
            ) : step === 1 && work && transport ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-ink">4. Transport details</h2>
                  <span className="text-sm text-ink-soft">Invoice {work.invoiceNumber} · {work.buyerName}</span>
                </div>
                <TransportForm invoice={work} value={transport} onChange={(changes) => setTransport((current) => (current ? { ...current, ...changes } : current))} errorFor={errorFor} />
                {attempted && problems.some((item) => item.section !== 'transport') ? <Notice tone="danger" title="Fix the invoice first" action={<SecondaryButton href={editHref} icon="pencil">Edit invoice</SecondaryButton>}>{problems.filter((item) => item.section !== 'transport').slice(0, 3).map((item) => item.message).join(' · ')}</Notice> : null}
                <div className="flex flex-wrap gap-2">
                  <SecondaryButton icon="arrowLeft" onClick={() => setStep(0)}>Back</SecondaryButton>
                  <PrimaryButton iconRight="arrowRight" onClick={() => void continueToReview()} className="sm:flex-1">Continue to review</PrimaryButton>
                </div>
              </>
            ) : step === 2 && stored ? (
              <>
                <h2 className="text-lg font-bold text-ink">Review &amp; generate</h2>
                <Notice tone="warning" title={provider?.sandbox ? 'Sandbox provider — test only' : 'This creates a government record'}>
                  {provider?.sandbox ? 'This request goes to a test provider. The bill number it returns is not valid for moving goods.' : `Submitting sends these details to ${provider?.label ?? 'your EWB provider'} and may create a record on the e-way bill portal.`}
                </Notice>
                {store.online === false ? <Notice tone="danger" title="You're offline">Connect to the internet to generate. Submissions are never queued for later.</Notice> : null}
                {problem ? (
                  <Notice tone={phase === 'uncertain' ? 'warning' : 'danger'} title={problem.title} action={problem.login ? <PrimaryButton href={`/app/api-login?gstin=${encodeURIComponent(sellerGstin)}`} icon="key">Fix portal login</PrimaryButton> : undefined}>
                    {problem.body}{problem.reference ? ` Reference: ${problem.reference}` : ''}
                    {problem.login ? <span className="mt-1 block">The API login is the separate username and password you create on the e-way bill portal under Registration → For GSP. The setup page has the step-by-step guide.</span> : null}
                  </Notice>
                ) : null}
                {loginMissing && !problem?.login ? (
                  <Notice tone="warning" title="Set up the e-way bill portal login first" action={<PrimaryButton href={`/app/api-login?gstin=${encodeURIComponent(sellerGstin)}`} icon="key">Set up API login</PrimaryButton>}>No API login is saved for {sellerGstin}. Create it once on the e-way bill portal (Registration → For GSP) and save it here; the guide walks you through it.</Notice>
                ) : null}
                {phase === 'checking' ? (
                  <div className="flex items-center gap-3 rounded-xl border border-ew-line p-4 text-sm text-ink-soft"><Spinner className="h-5 w-5 text-ew-primary" />Checking details with the provider…</div>
                ) : issues.length ? (
                  <div className="rounded-xl border border-red-200 p-4">
                    <p className="flex items-center gap-2 font-semibold text-ink"><Icon name="alert" className="h-5 w-5 text-red-600" />{issues.length} thing{issues.length === 1 ? '' : 's'} to fix</p>
                    <ul className="mt-2 grid gap-2">
                      {issues.map((issue) => (
                        <li key={`${issue.field}${issue.message}`} className="flex items-start gap-3 text-sm">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" />
                          <span className="min-w-0 flex-1"><span className="block text-xs font-semibold uppercase text-ink-faint">{sectionLabel[issue.section]}</span>{issue.message}</span>
                          {issue.section === 'transport' ? <button type="button" onClick={() => setStep(1)} className="text-sm font-semibold text-ew-secondary hover:underline">Edit</button> : <a href={editHref} className="text-sm font-semibold text-ew-secondary hover:underline">Edit</a>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : !problem && phase === 'review' ? <Notice tone="success" title="All provider checks passed">Review the summary, then generate.</Notice> : null}
                {warnings.map((warning) => <Notice key={warning} tone="info" title="Note">{warning}</Notice>)}

                <div className="grid gap-3 md:grid-cols-3">
                  <Summary title="Parties" onEdit={() => router.push(editHref)} rows={[['From', `${stored.sellerName} · ${stored.sellerGstin}`], ['Dispatch', `${stored.dispatchState || stored.sellerState} ${stored.dispatchPincode || stored.sellerPincode}`], ['To', `${stored.buyerName} · ${stored.buyerGstin || 'URP (unregistered)'}`], ['Deliver to', `${stored.shipToState || stored.buyerState} ${stored.shipToPincode || stored.buyerPincode}`]]} />
                  <Summary title="Document & value" onEdit={() => router.push(editHref)} rows={[[stored.documentType, `${stored.invoiceNumber} · ${formatDate(stored.invoiceDate)}`], ['Taxable value', formatInr(toEwbInput(stored).totals.taxable)], [stored.supplyType === 'intra' ? 'CGST + SGST' : 'IGST', formatInr(toEwbInput(stored).totals.tax)], ['Total value', formatInr(toEwbInput(stored).totals.total)], ...(invoiceTotals(stored).chargesTaxable || invoiceTotals(stored).cashDiscount ? [['Invoice total', `${formatInr(invoiceTotals(stored).total)} (with additional charges and cash discount, which stay on the invoice)`] as [string, string]] : [])]} />
                  <Summary title="Transport" onEdit={() => setStep(1)} rows={[['Mode', `${stored.transportMode}${stored.vehicleType === 'odc' ? ' · Over-dimensional' : ''}`], [stored.transportMode === 'Road' ? 'Vehicle' : 'Transport doc', stored.transportMode === 'Road' ? stored.vehicleNumber || 'By transporter (Part-B later)' : `${stored.transportDocNo} · ${stored.transportDocDate}`], ['Distance', stored.distanceKm ? `${stored.distanceKm} km` : '—'], ['Transporter', stored.transporterName ? `${stored.transporterName}${stored.transporterId ? ` · ${stored.transporterId}` : ''}` : '—']]} />
                </div>

                <div className="grid gap-3 rounded-xl border border-ew-line bg-ew-bg p-4 sm:grid-cols-3">
                  <div><p className="text-xs text-ink-soft">Cost</p><p className="text-lg font-bold text-ink">{cost === null ? '—' : cost ? plural(cost, 'credit') : 'Free'}</p></div>
                  <div><p className="text-xs text-ink-soft">Wallet balance</p><p className="text-lg font-bold text-ink">{balance === null ? '—' : plural(balance, 'credit')}</p></div>
                  <div><p className="text-xs text-ink-soft">After generating</p><p className={`text-lg font-bold ${credits.enough ? 'text-ink' : 'text-red-600'}`}>{credits.after === null ? '—' : plural(credits.after, 'credit')}</p></div>
                  {!credits.enough ? <div className="sm:col-span-3"><Notice tone="warning" title="Not enough credits" action={<GoldButton href="/app/wallet" icon="plus">Add credits</GoldButton>}>Generating needs {cost} credits; your wallet has {balance}.</Notice></div> : null}
                  <p className="text-xs text-ink-faint sm:col-span-3">Credits are taken only when the bill is generated, and refunded automatically if the portal rejects it.</p>
                </div>

                <FormCheckbox checked={acknowledged} onChange={setAcknowledged}>I reviewed these invoice and transport details.</FormCheckbox>

                {phase === 'uncertain' ? (
                  <div className="flex flex-wrap gap-2">
                    <SecondaryButton icon="refresh" onClick={() => void checkStatus()}>Check status</SecondaryButton>
                    <GoldButton icon="zap" size="lg" disabled={store.online === false} onClick={() => void submit()} className="flex-1">Submit again</GoldButton>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {loginMissing ? (
                      <GoldButton href={`/app/api-login?gstin=${encodeURIComponent(sellerGstin)}`} icon="key" size="lg">Set up e-way bill portal login</GoldButton>
                    ) : (
                      <GoldButton icon="zap" iconRight="arrowRight" size="lg" loading={busy} disabled={!acknowledged || blocking || busy || !credits.enough} onClick={() => void submit()}>
                        {!provider ? 'EWB provider setup required' : phase === 'submitting' ? 'Submitting…' : phase === 'checking' ? 'Checking…' : 'Generate E-Way Bill'}
                      </GoldButton>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <SecondaryButton icon="arrowLeft" onClick={() => setStep(1)} disabled={busy}>Back</SecondaryButton>
                      <SecondaryButton icon="refresh" onClick={() => void check(stored)} disabled={busy}>Re-check</SecondaryButton>
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </section>

          <aside className="grid gap-3 xl:sticky xl:top-24">
            {generatedNow ? (
              <>
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ew-mint-strong bg-ew-mint p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ew-secondary text-white"><Icon name="check" className="h-6 w-6" /></span>
                  <div className="min-w-[180px] flex-1">
                    <p className="font-bold text-ink">E-Way Bill Generated Successfully!</p>
                    <p className="text-sm text-ink-soft">EWB No. : <span className="font-semibold tracking-wide text-ink">{generated.ewbNumber}</span></p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ew-primary px-3 py-1.5 text-xs font-semibold text-white"><Icon name="calendar" className="h-3.5 w-3.5" />{generated.status === 'part_b_pending' ? 'Part-B pending' : `Valid until ${formatDate(generated.validUntil, true)}`}</span>
                </div>
                {provider?.sandbox || generated.provider === 'sandbox' ? <Notice tone="warning" title="Sandbox bill">This number came from the test provider and cannot be used to move goods.</Notice> : null}
                <EWayBillPreview ewb={generated} invoice={stored} />
                <DocumentActions doc={{ kind: 'ewb', ewb: generated, invoice: stored }} layout="grid" />
                <p className="flex items-center gap-2 rounded-xl bg-ew-mint px-4 py-3 text-sm text-ink"><Icon name="checkCircle" className="h-5 w-5 shrink-0 text-ew-secondary" />The e-way bill PDF is ready. Download it and share it with your transporter.</p>
              </>
            ) : stored ? (
              <div className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-bold text-ink"><Icon name="file" className="h-5 w-5 text-ew-primary" />Bill summary</h2>
                  <Pill tone="amber">Not generated yet</Pill>
                </div>
                <dl className="grid gap-2 text-sm">
                  <Row label="Invoice" value={`${stored.invoiceNumber} · ${formatDate(stored.invoiceDate)}`} />
                  <Row label="From" value={`${stored.sellerName}, ${stored.dispatchState || stored.sellerState}`} />
                  <Row label="To" value={`${stored.buyerName}, ${stored.shipToState || stored.buyerState}`} />
                  <Row label="Value" value={formatInr(toEwbInput(stored).totals.total)} />
                  <Row label="Vehicle" value={(transport?.vehicleNumber ?? stored.vehicleNumber) || '—'} />
                  <Row label="Distance" value={(transport?.distanceKm ?? stored.distanceKm) ? `${transport?.distanceKm ?? stored.distanceKm} km` : '—'} />
                </dl>
                <p className="mt-3 text-xs text-ink-faint">The e-way bill number, its date and valid-until time come from the portal when the bill is generated.</p>
              </div>
            ) : null}
          </aside>
        </div>
      )}
    </div>
  );
}

function InvoiceTabs({ tab, onTab, pendingCount }: { tab: InvoiceTab; onTab: (tab: InvoiceTab) => void; pendingCount: number }) {
  const cls = (active: boolean) => `flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? 'bg-ew-primary text-white shadow-sm' : 'bg-ew-bg text-ink hover:bg-ew-mint'}`;
  return (
    <div className="mt-3 grid grid-cols-2 gap-2" role="tablist" aria-label="Invoice source">
      <button type="button" role="tab" aria-selected={tab === 'saved'} onClick={() => onTab('saved')} disabled={!pendingCount} className={`${cls(tab === 'saved')} disabled:cursor-not-allowed disabled:opacity-50`} title={pendingCount ? undefined : 'No saved invoice is waiting for an e-way bill'}>
        <Icon name="file" className="h-4 w-4" />From saved invoices{pendingCount ? ` (${pendingCount})` : ''}
      </button>
      <button type="button" role="tab" aria-selected={tab === 'create'} onClick={() => onTab('create')} className={cls(tab === 'create')}>
        <Icon name="plus" className="h-4 w-4" />Create new invoice
      </button>
    </div>
  );
}

function Summary({ title, rows, onEdit }: { title: string; rows: [string, string][]; onEdit: () => void }) {
  return (
    <div className="rounded-xl border border-ew-line p-3">
      <div className="mb-2 flex items-center justify-between"><p className="text-sm font-bold text-ink">{title}</p><button type="button" onClick={onEdit} className="text-sm font-semibold text-ew-secondary hover:underline">Edit</button></div>
      <dl className="grid gap-1.5 text-[13px]">{rows.map(([label, value]) => <div key={label}><dt className="text-xs text-ink-faint">{label}</dt><dd className="break-words font-medium text-ink">{value || '—'}</dd></div>)}</dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return <div className="grid grid-cols-[80px_1fr] gap-2"><dt className="text-ink-soft">{label}</dt><dd className="break-words font-medium text-ink">{value}</dd></div>;
}
