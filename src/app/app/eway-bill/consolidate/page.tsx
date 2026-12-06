'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError, type CewbRecord } from '@/webapp/api';
import { useStore, useScopedRecords } from '@/webapp/store';
import { firmFor, formatDate, formatInr, liveEwbStatus, STATES, today, VEHICLE_PATTERN } from '@/webapp/shared/domain';
import { cewbHtml } from '@/webapp/shared/documents';
import { printDocument } from '@/webapp/print';
import PageHeader from '@/webapp/components/PageHeader';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { FormInput, FormSelect } from '@/webapp/components/FormInput';
import { useDialog } from '@/webapp/components/Dialog';
import { Empty, Icon, Notice, plural } from '@/webapp/ui';

type Mode = 'Road' | 'Rail' | 'Air' | 'Ship';
const MODES: Mode[] = ['Road', 'Rail', 'Air', 'Ship'];
const DOC_LABEL: Record<Mode, string> = { Road: '', Rail: 'Railway receipt (RR) no.', Air: 'Airway bill no.', Ship: 'Bill of lading no.' };
const stateOptions = STATES.map((state) => ({ value: state.name, label: state.name }));

/**
 * Consolidated e-way bill (same rules as the app's app/ewb/consolidate.tsx): one vehicle (or one
 * rail / air / ship consignment) carrying several active bills. Transporters can add other
 * suppliers' bills by number.
 */
export default function ConsolidatePage() {
  const store = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const dialog = useDialog();
  const { ewbs } = useScopedRecords();
  const [selected, setSelected] = useState<string[]>(() => (params.get('ids') ?? '').split(',').filter(Boolean));
  const [others, setOthers] = useState<string[]>([]);
  const [otherInput, setOtherInput] = useState('');
  const [mode, setMode] = useState<Mode>('Road');
  const [vehicle, setVehicle] = useState('');
  const [docNo, setDocNo] = useState('');
  const [docDate, setDocDate] = useState(today());
  const [place, setPlace] = useState(store.business?.verified?.city ?? '');
  const [state, setState] = useState(store.business?.state ?? '');
  const [gstinChoice, setGstinChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<CewbRecord | null>(null);
  const [history, setHistory] = useState<CewbRecord[]>([]);
  const inFlight = useRef(false);

  const eligible = useMemo(() => ewbs.filter((ewb) => !ewb.consolidatedInto && ['active', 'part_b_pending'].includes(liveEwbStatus(ewb))), [ewbs]);
  const cost = store.wallet?.costs?.consolidate ?? store.config?.creditCosts?.consolidate ?? 0;
  const balance = store.wallet?.balance ?? null;
  const loginGstins = (store.credentials ?? []).map((item) => item.gstin);

  useEffect(() => {
    if (!store.workspaceId) return;
    api.listConsolidated().then((result) => setHistory(Array.isArray(result?.cewbs) ? result.cewbs : [])).catch(() => undefined);
  }, [created, store.workspaceId]);

  // Whose portal login makes the bill: chosen, else the selected bills' supplier, else the active GSTIN.
  const sellers = [...new Set(eligible.filter((ewb) => selected.includes(ewb.id)).map((ewb) => ewb.sellerGstin))];
  const gstin = gstinChoice || (sellers.length === 1 ? sellers[0]! : store.activeGstin || store.business?.gstin || '');
  const gstinOptions = [...new Set([gstin, store.activeGstin, store.business?.gstin ?? '', ...(store.business?.gstRegistrations ?? []).map((item) => item.gstin), ...loginGstins].filter(Boolean))]
    .map((value) => ({ value, label: loginGstins.includes(value) || store.config?.ewbCredentialsRequired === false ? value : `${value} (portal login not added)` }));
  const vehicleNumber = vehicle.replace(/[\s-]/g, '').toUpperCase();
  const count = selected.length + others.length;
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const addOther = () => {
    const number = otherInput.replace(/\D/g, '');
    if (!/^\d{12}$/.test(number)) return dialog.toast('An e-way bill number has 12 digits', 'danger');
    const own = eligible.find((ewb) => ewb.ewbNumber === number);
    if (own) setSelected((current) => (current.includes(own.id) ? current : [...current, own.id]));
    else if (ewbs.some((ewb) => ewb.ewbNumber === number)) return dialog.toast(`${number} is cancelled, expired or already consolidated`, 'danger');
    else if (!others.includes(number)) setOthers((current) => [...current, number]);
    setOtherInput('');
  };

  const submit = async () => {
    // Taken before the credit confirm: a double click must not queue a second bill.
    if (inFlight.current) return;
    inFlight.current = true;
    setError('');
    try {
      if (!count) return setError('Choose at least one e-way bill.');
      if (mode === 'Road' && !VEHICLE_PATTERN.test(vehicleNumber)) return setError('Vehicle number format looks wrong (e.g. MH12AB1234).');
      if (mode !== 'Road' && !docNo.trim()) return setError(`Enter the ${DOC_LABEL[mode].toLowerCase()}.`);
      if (!place.trim()) return setError('Enter the place the goods start from.');
      if (!state) return setError('Choose the state the goods start from.');
      if (!gstin) return setError('Choose the GSTIN that makes the consolidated bill.');
      if (balance !== null && balance < cost) {
        if (await dialog.confirm({ title: 'Not enough credits', message: `A consolidated e-way bill uses ${cost} credits. Your wallet has ${balance}.`, confirmLabel: 'Open wallet', cancelLabel: 'Not now', tone: 'warning' })) router.push('/app/wallet');
        return;
      }
      const ok = await dialog.confirm({ title: `Create consolidated e-way bill for ${plural(count, 'bill')}?`, message: `This uses ${plural(cost, 'credit')}${balance !== null ? ` (balance ${balance} → ${balance - cost})` : ''}. Refunded automatically if the portal rejects it.`, confirmLabel: 'Create' });
      if (!ok) return;
      setBusy(true);
      const result = await api.consolidate({
        ewbIds: selected,
        otherEwbNumbers: others,
        gstin,
        vehicleNumber: mode === 'Road' ? vehicleNumber : '',
        fromPlace: place.trim(),
        fromState: state,
        transMode: mode,
        ...(mode === 'Road' ? {} : { transDocNo: docNo.trim(), transDocDate: docDate }),
      });
      store.setWalletBalance(result.balance);
      setCreated(result.cewb);
      setSelected([]);
      setOthers([]);
      dialog.toast(`Consolidated e-way bill ${result.cewb.cewbNumber} created`, 'success');
      void store.refreshEwbs();
      void store.refreshWallet();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (caught) {
      const apiError = caught instanceof ApiError ? caught : null;
      if (apiError?.code === 'insufficient_credits') {
        if (await dialog.confirm({ title: 'Not enough credits', message: apiError.message, confirmLabel: 'Open wallet', cancelLabel: 'Not now', tone: 'warning' })) router.push('/app/wallet');
      } else {
        setError(apiError ? apiError.message : 'Could not consolidate. Check your connection and try again.');
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  // The firm of the GSTIN that made it (each GSTIN can be a different firm).
  const generatorName = (cewb: CewbRecord) => (store.business && (!cewb.gstin || cewb.gstin === store.business.gstin || store.business.gstRegistrations?.some((item) => item.gstin === cewb.gstin)) ? firmFor(store.business, cewb.gstin ?? '').name : '');
  const print = (cewb: CewbRecord) => {
    try { printDocument(cewbHtml(cewb, store.ewbs, cewb.provider === 'sandbox', generatorName(cewb)), `CEWB ${cewb.cewbNumber}`); } catch (caught) { dialog.toast(caught instanceof Error ? caught.message : 'Could not open the print dialog', 'danger'); }
  };
  const carrier = (cewb: CewbRecord) => ((cewb.transMode || 'Road') === 'Road' ? cewb.vehicleNumber : `${cewb.transMode} · ${cewb.transDocNo ?? ''}`);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon="layers" title="Consolidated E-Way Bill" subtitle="One vehicle, several consignments: put many e-way bills on one consolidated bill." actions={<SecondaryButton href="/app/eway-bill/bulk" icon="listChecks">Bulk e-way bill</SecondaryButton>} />

      {created ? (
        <section className="mb-5 rounded-2xl border border-ew-mint-strong bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">Consolidated e-way bill</p>
          <p className="mt-1 text-2xl font-bold tracking-wide text-ew-primary">{created.cewbNumber}</p>
          <dl className="mt-3 grid gap-1 text-sm sm:grid-cols-[160px_1fr]">
            <dt className="text-ink-soft">{(created.transMode || 'Road') === 'Road' ? 'Vehicle' : 'Transport doc'}</dt><dd className="font-medium">{carrier(created)}</dd>
            <dt className="text-ink-soft">From</dt><dd className="font-medium">{created.fromPlace}, {created.fromState}</dd>
            <dt className="text-ink-soft">Bills</dt><dd className="font-mono text-xs">{created.ewbNumbers.join(', ')}</dd>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <PrimaryButton icon="printer" onClick={() => print(created)}>Print / Save PDF</PrimaryButton>
            <SecondaryButton href="/app/eway-bill/history">Back to e-way bills</SecondaryButton>
          </div>
        </section>
      ) : null}

      <div className="grid gap-4">
        <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 text-base font-bold text-ink">1. Your active e-way bills <span className="font-normal text-ink-soft">({eligible.length})</span></h2>
          {eligible.length ? (
            <ul className="divide-y divide-ew-line">
              {eligible.map((ewb) => (
                <li key={ewb.id}>
                  <label className="flex cursor-pointer items-center gap-3 py-2.5 text-sm">
                    <input type="checkbox" className="h-4 w-4 accent-ew-primary" checked={selected.includes(ewb.id)} onChange={() => toggle(ewb.id)} />
                    <span className="min-w-0 flex-1"><strong className="tracking-wide">{ewb.ewbNumber}</strong> · {ewb.buyerName}<span className="block text-xs text-ink-faint">{formatInr(ewb.totals.total)} · valid till {formatDate(ewb.validUntil, true)}{ewb.transport.vehicleNumber ? ` · ${ewb.transport.vehicleNumber}` : ''}</span></span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon="layers" title="No bills of yours to consolidate" body="Only active e-way bills that are not already in a consolidated bill can be added. Transporters can add other suppliers' bills below." action={<GoldButton href="/app/eway-bill/generate" icon="zap">Generate E-Way Bill</GoldButton>} />
          )}
        </section>

        <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-bold text-ink">2. Other suppliers&apos; bills <span className="font-normal text-ink-soft">(optional)</span></h2>
          <p className="mt-1 text-sm text-ink-soft">For transporters: add e-way bills made by other suppliers that travel in the same vehicle. You must be their transporter on the portal.</p>
          <div className="mt-3 flex items-end gap-2">
            <FormInput className="flex-1" label="E-way bill number" inputMode="numeric" maxLength={12} placeholder="12 digits" value={otherInput} onChange={(event) => setOtherInput(event.target.value.replace(/\D/g, ''))} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addOther(); } }} />
            <SecondaryButton icon="plus" onClick={addOther}>Add</SecondaryButton>
          </div>
          {others.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {others.map((number) => (
                <button key={number} onClick={() => setOthers((current) => current.filter((item) => item !== number))} className="inline-flex items-center gap-1.5 rounded-full bg-ew-mint px-3 py-1 text-sm font-medium text-ew-primary hover:bg-ew-mint-strong" aria-label={`Remove ${number}`}>
                  {number}<Icon name="x" className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 text-base font-bold text-ink">3. Transport &amp; starting point</h2>
          <div className="mb-4 inline-flex rounded-xl border border-ew-line bg-ew-bg p-1" role="radiogroup" aria-label="Mode of transport">
            {MODES.map((item) => (
              <button key={item} role="radio" aria-checked={mode === item} onClick={() => setMode(item)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${mode === item ? 'bg-ew-primary text-white shadow-sm' : 'text-ink-soft hover:text-ink'}`}>{item}</button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === 'Road' ? (
              <FormInput label="Vehicle number" required placeholder="MH12AB1234" maxLength={12} value={vehicle} onChange={(event) => setVehicle(event.target.value.toUpperCase())} />
            ) : (
              <>
                <FormInput label={DOC_LABEL[mode]} required placeholder="Document number" maxLength={20} value={docNo} onChange={(event) => setDocNo(event.target.value.toUpperCase())} />
                <FormInput label="Document date" required type="date" value={docDate} onChange={(event) => setDocDate(event.target.value)} />
              </>
            )}
            <FormInput label="From place" required placeholder="City or town" maxLength={50} value={place} onChange={(event) => setPlace(event.target.value)} />
            <FormSelect label="From state" required value={state} onChange={(event) => setState(event.target.value)} options={stateOptions} placeholder="Choose state" />
            <FormSelect label="Made by GSTIN (portal login)" required value={gstin} onChange={(event) => setGstinChoice(event.target.value)} options={gstinOptions} placeholder="Choose GSTIN" />
          </div>
        </section>

        <Notice title={`Uses ${plural(cost, 'credit')}`}>Balance: {balance ?? '—'} credits. Refunded automatically if the portal rejects it.</Notice>
        {error ? <p className="text-sm font-medium text-red-600" role="alert">{error}</p> : null}
        <div>
          <GoldButton size="lg" icon="layers" loading={busy} disabled={!count || store.online === false} onClick={() => void submit()}>Create consolidated bill{count ? ` (${count})` : ''}</GoldButton>
        </div>

        {history.length ? (
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-2 text-base font-bold text-ink">Earlier consolidated bills <span className="font-normal text-ink-soft">({history.length})</span></h2>
            <ul className="divide-y divide-ew-line">
              {history.map((cewb) => (
                <li key={cewb.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                  <span className="min-w-0 flex-1"><strong className="tracking-wide">{cewb.cewbNumber}</strong> · {formatDate(cewb.generatedAt, true)}<span className="block text-xs text-ink-faint">{carrier(cewb)} · {plural(cewb.ewbNumbers.length, 'bill')}</span></span>
                  <SecondaryButton icon="printer" onClick={() => print(cewb)}>Print / PDF</SecondaryButton>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
