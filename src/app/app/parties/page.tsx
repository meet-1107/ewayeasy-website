'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '@/webapp/store';
import { businessNameOf, gstinProblem, partyGstinLine, partyRoles, partyOwnerName, relativeTime, STATES, stateForGstin, type Party } from '@/webapp/shared/domain';
import { useGstinVerify } from '@/webapp/useGstinVerify';
import { usePlan } from '@/webapp/usePlan';
import PageHeader from '@/webapp/components/PageHeader';
import { Modal, useDialog } from '@/webapp/components/Dialog';
import { FormInput, FormSelect } from '@/webapp/components/FormInput';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Icon, Pill, Segmented } from '@/webapp/ui';

type Draft = Omit<Party, 'id' | 'updatedAt'> & { id?: string };
const EMPTY: Draft = { name: '', gstin: '', address: '', state: '', pincode: '', phone: '' };
type Side = 'customer' | 'supplier';

/** Saved parties, as customers and suppliers: add, edit, delete and search, the same records as the app's party list. */
export default function PartiesPage() {
  const store = useStore();
  const dialog = useDialog();
  const initial = useSearchParams().get('q') ?? '';
  const [query, setQuery] = useState(initial);
  const [editing, setEditing] = useState<Draft | null>(null);
  const plan = usePlan();
  const add = async () => { if (await plan.allow('party')) setEditing({ ...EMPTY, role: side }); };
  useEffect(() => setQuery(initial), [initial]);
  // Customers are on your sales and suppliers on your purchases (a party on both is in both), as in the app.
  const [side, setSide] = useState<Side>('customer');
  const roleOf = useMemo(() => partyRoles(store.invoices), [store.invoices]);
  const counts = useMemo(() => ({
    customer: store.parties.filter((party) => roleOf(party).customer).length,
    supplier: store.parties.filter((party) => roleOf(party).supplier).length,
  }), [store.parties, roleOf]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...store.parties]
      .filter((party) => roleOf(party)[side])
      .filter((party) => !q || [party.name, party.gstin, party.phone, party.state].some((value) => (value ?? '').toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [store.parties, query, roleOf, side]);

  const remove = async (party: Party) => {
    if (!(await dialog.confirm({ title: `Delete ${party.name}?`, message: 'It is removed from your saved parties on all devices. Invoices already made keep the party’s details.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    await store.removeParty(party.id);
    dialog.toast(`${party.name} deleted`);
  };

  return (
    <div>
      <PageHeader icon="users" title="Saved Parties" subtitle={`${store.parties.length} saved · used to fill the buyer on invoices`} actions={<PrimaryButton icon="plus" onClick={() => void add()}>Add {side}</PrimaryButton>} />
      <Segmented label="Customers or suppliers" className="mb-4 w-full sm:w-96" value={side} onChange={setSide} options={[{ value: 'customer', label: `Customers · ${counts.customer}` }, { value: 'supplier', label: `Suppliers · ${counts.supplier}` }]} />
      <div className="relative mb-4 w-full sm:w-80">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, GSTIN, phone or state" aria-label={`Search ${side}s`} className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
      </div>
      {shown.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((party) => (
            <article key={party.id} className="flex flex-col rounded-2xl border border-ew-line bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-ink">{party.name}</h2>
                {party.verified ? <Pill tone={party.verified.status.toLowerCase() === 'active' ? 'green' : 'red'}>{party.verified.status}</Pill> : null}
              </div>
              {partyOwnerName(party) ? <p className="mt-0.5 text-sm text-ink">{partyOwnerName(party)}</p> : null}
              <p className="mt-0.5 text-sm tracking-wide text-ink-soft">{partyGstinLine(party)}</p>
              <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-soft"><Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-ew-secondary" />{[party.address, party.pincode].filter(Boolean).join(' - ') || '—'}</p>
              <div className="mt-2 flex items-center justify-between text-xs text-ink-faint">
                <span>{party.phone || ''}</span>
                <span>Updated {relativeTime(party.updatedAt)}</span>
              </div>
              <div className="mt-3 flex gap-2 border-t border-ew-line pt-3">
                <button type="button" onClick={() => setEditing({ ...party })} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-ew-primary hover:bg-ew-mint"><Icon name="pencil" className="h-4 w-4" />Edit</button>
                <button type="button" onClick={() => void remove(party)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"><Icon name="trash" className="h-4 w-4" />Delete</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon="users" title={counts[side] ? `No ${side}s match` : `No ${side}s yet`} body={counts[side] ? 'Try another search.' : side === 'supplier' ? 'Add a supplier here, or it is saved when you save a purchase bill in the app.' : 'Add a customer here, or it is saved when you make an invoice for it.'} action={counts[side] ? undefined : <PrimaryButton icon="plus" onClick={() => void add()}>Add {side}</PrimaryButton>} />
      )}
      {editing ? <PartyDialog initial={editing} side={side} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}

/** Add / edit form with the app's checks (components/SavedDetails.tsx); a valid GSTIN fills the details from the GST network. */
function PartyDialog({ initial, side, onClose }: { initial: Draft; side: Side; onClose: () => void }) {
  const store = useStore();
  const dialog = useDialog();
  const [draft, setDraft] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { verify, verifying, message } = useGstinVerify();
  const canVerify = store.config?.gstinVerification !== false;
  const autoVerified = useRef(initial.gstin);

  const fill = async () => {
    const details = await verify(draft.gstin);
    if (!details) return;
    // The GSTIN was changed while the GST network answered: these details are not this party's.
    const asked = draft.gstin.trim().toUpperCase();
    setDraft((current) => (current.gstin.trim().toUpperCase() !== asked ? current : { ...current, name: businessNameOf(details) || current.name, address: details.address || current.address, state: details.state || current.state, pincode: details.pincode || current.pincode, verified: { legalName: details.legalName, tradeName: details.tradeName, status: details.status, verifiedAt: details.verifiedAt, city: details.city } }));
  };
  useEffect(() => {
    const gstin = draft.gstin;
    if (!canVerify || gstin.length !== 15 || gstinProblem(gstin) || autoVerified.current === gstin || draft.verified) return;
    autoVerified.current = gstin;
    void fill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.gstin, canVerify]);

  const save = async () => {
    const next: Record<string, string> = {};
    const party = { ...draft, name: draft.name.trim(), address: draft.address.trim(), phone: draft.phone.trim() };
    if (!party.name) next.name = 'Name is required.';
    const problem = party.gstin && party.gstin.toUpperCase() !== 'URP' ? gstinProblem(party.gstin) : null;
    if (problem) next.gstin = problem;
    if (party.pincode && !/^[1-9]\d{5}$/.test(party.pincode)) next.pincode = 'PIN code must be 6 digits.';
    if (party.phone && !/^[6-9]\d{9}$/.test(party.phone.replace(/\D/g, '').slice(-10))) next.phone = 'Enter a 10-digit mobile number.';
    if (!party.id && party.gstin && store.parties.some((item) => item.gstin.toUpperCase() === party.gstin.toUpperCase())) next.gstin = 'A party with this GSTIN is already saved. Edit that one instead.';
    setErrors(next);
    if (Object.keys(next).length) return;
    await store.saveParty(party);
    dialog.toast(`${party.name} saved`, 'success');
    onClose();
  };

  return (
    <Modal title={`${initial.id ? 'Edit' : 'New'} ${draft.role ?? side}`} subtitle="Saved to your parties on all devices" onClose={onClose} footer={<><SecondaryButton onClick={onClose}>Cancel</SecondaryButton><PrimaryButton icon="check" onClick={() => void save()}>Save {draft.role ?? side}</PrimaryButton></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Customer or supplier" className="sm:col-span-2" value={draft.role ?? side} onChange={(role) => setDraft({ ...draft, role })} options={[{ value: 'customer', label: 'Customer' }, { value: 'supplier', label: 'Supplier' }]} />
        <FormInput id="f-party-gstin" label="GSTIN" className="sm:col-span-2" value={draft.gstin} maxLength={15} placeholder="Enter GSTIN to fill the details" onChange={(event) => { const gstin = event.target.value.toUpperCase().replace(/\s/g, '').slice(0, 15); setDraft((current) => ({ ...current, gstin, ...(gstin !== current.gstin ? { verified: undefined } : {}), ...(gstin.length === 15 && !gstinProblem(gstin) ? { state: stateForGstin(gstin)?.name ?? current.state } : {}) })); }} error={errors.gstin}
          right={canVerify && draft.gstin.length === 15 ? <button type="button" disabled={verifying} onClick={() => void fill()} className="rounded-lg border border-ew-secondary px-2 py-1 text-xs font-semibold text-ew-primary hover:bg-ew-mint disabled:opacity-50">{verifying ? '…' : draft.verified ? 'Re-check' : 'Verify'}</button> : undefined}
          hint={verifying ? 'Getting details from the GST network…' : message?.text ?? 'Leave empty if unregistered.'} />
        <FormInput id="f-party-phone" label="Phone" inputMode="tel" className="sm:col-span-2" value={draft.phone} maxLength={14} placeholder="Optional" onChange={(event) => setDraft({ ...draft, phone: event.target.value })} error={errors.phone} />
        <FormInput id="f-party-name" label="Business name" required className="sm:col-span-2" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} error={errors.name} />
        <FormInput id="f-party-address" label="Address" className="sm:col-span-2" value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} />
        <FormSelect id="f-party-state" label="State" value={draft.state} placeholder="Choose" options={STATES.map((state) => ({ value: state.name, label: `${state.name} (${state.code})` }))} onChange={(event) => setDraft({ ...draft, state: event.target.value })} />
        <FormInput id="f-party-pin" label="PIN code" inputMode="numeric" value={draft.pincode} onChange={(event) => setDraft({ ...draft, pincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} error={errors.pincode} />
      </div>
    </Modal>
  );
}
