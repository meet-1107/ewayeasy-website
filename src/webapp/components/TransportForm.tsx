'use client';
import { useEffect, useState } from 'react';
import { api } from '../api';
import { routePins, TRANSPORT_MODES, transporterIdProblem, VEHICLE_PATTERN, type Invoice, type Transporter } from '../shared/domain';
import { useStore } from '../store';
import { Icon } from '../ui';
import { useDialog } from './Dialog';
import { FormInput, FormSelect } from './FormInput';
import { PrimaryButton, SecondaryButton } from './Buttons';

/** The invoice fields that make Part-B of the e-way bill (the app keeps them on the invoice). */
export type TransportFields = Pick<Invoice, 'transporterName' | 'transporterId' | 'vehicleNumber' | 'transportMode' | 'distanceKm' | 'distanceFor' | 'transportDocNo' | 'transportDocDate' | 'vehicleType'>;
export const transportOf = (invoice: Invoice): TransportFields => ({
  transporterName: invoice.transporterName, transporterId: invoice.transporterId, vehicleNumber: invoice.vehicleNumber, transportMode: invoice.transportMode || 'Road',
  distanceKm: invoice.distanceKm, distanceFor: invoice.distanceFor, transportDocNo: invoice.transportDocNo, transportDocDate: invoice.transportDocDate, vehicleType: invoice.vehicleType || 'regular',
});

type NewTransporter = { name: string; transporterId: string; phone: string; vehicleNumber: string };

/**
 * Step 2 of Generate E-Way Bill: the transport section of the app's invoice editor (mode, saved
 * transporter or a new one, vehicle, transport document, road distance from the PIN codes with a
 * manual override, cargo type). Problems show after Continue (`errorFor`).
 */
export function TransportForm({ invoice, value, onChange, errorFor }: { invoice: Invoice; value: TransportFields; onChange: (changes: Partial<TransportFields>) => void; errorFor: (field: string) => string | undefined }) {
  const store = useStore();
  const dialog = useDialog();
  const [distanceState, setDistanceState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [adding, setAdding] = useState<NewTransporter | null>(null);
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});

  // Road distance from the server once both PIN codes are known (dispatch / delivery places when given), as in the app.
  const pins = routePins(invoice);
  const pinKey = /^[1-9]\d{5}$/.test(pins.from) && /^[1-9]\d{5}$/.test(pins.to) ? `${pins.from}-${pins.to}` : '';
  const distanceAuto = Boolean(pinKey && value.distanceFor === pinKey);
  useEffect(() => {
    if (!pinKey || value.distanceFor === pinKey) return;
    if (value.distanceFor === undefined && value.distanceKm.trim()) return;
    if (store.config?.distanceLookup === false) return;
    let active = true;
    setDistanceState('loading');
    const timer = setTimeout(() => {
      const [from, to] = pinKey.split('-') as [string, string];
      api.distance(from, to)
        .then((result) => {
          if (!active) return;
          onChange({ distanceKm: String(result.km), distanceFor: pinKey });
          setDistanceState('idle');
        })
        .catch(() => active && setDistanceState('error'));
    }, 700);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinKey, value.distanceFor]);

  const chosen = store.transporters.find((item) => item.name === value.transporterName && item.transporterId === value.transporterId);
  const choose = (item: Transporter | null) => onChange(item ? { transporterName: item.name, transporterId: item.transporterId, vehicleNumber: item.vehicleNumber || value.vehicleNumber } : { transporterName: '', transporterId: '' });

  const saveNew = async () => {
    if (!adding) return;
    const problems: Record<string, string> = {};
    if (!adding.name.trim()) problems.name = 'Transporter name is required.';
    const idProblem = transporterIdProblem(adding.transporterId);
    if (idProblem) problems.transporterId = idProblem;
    if (adding.phone && !/^[6-9]\d{9}$/.test(adding.phone.replace(/\D/g, '').slice(-10))) problems.phone = 'Enter a 10-digit mobile number.';
    if (adding.vehicleNumber && !VEHICLE_PATTERN.test(adding.vehicleNumber)) problems.vehicleNumber = 'Format looks wrong (e.g. MH12AB1234).';
    setAddErrors(problems);
    if (Object.keys(problems).length) return;
    await store.saveTransporter({ name: adding.name.trim(), transporterId: adding.transporterId, phone: adding.phone.trim() || undefined, vehicleNumber: adding.vehicleNumber });
    onChange({ transporterName: adding.name.trim(), transporterId: adding.transporterId, ...(adding.vehicleNumber && !value.vehicleNumber ? { vehicleNumber: adding.vehicleNumber } : {}) });
    setAdding(null);
    dialog.toast('Transporter saved', 'success');
  };

  const road = value.transportMode === 'Road';
  return (
    <div className="grid gap-4">
      <div>
        <p className="mb-1.5 text-sm font-medium text-ink">Transport mode</p>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-ew-bg p-1" role="radiogroup" aria-label="Transport mode">
          {TRANSPORT_MODES.map((mode) => (
            <button key={mode} type="button" role="radio" aria-checked={value.transportMode === mode} onClick={() => onChange({ transportMode: mode })} className={`rounded-lg px-2 py-2 text-sm font-semibold ${value.transportMode === mode ? 'bg-white text-ew-primary shadow-sm' : 'text-ink-soft hover:text-ink'}`}>{mode}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <FormSelect id="f-transporter" label="Transporter (ID)" value={chosen?.id ?? (value.transporterName ? '__current__' : '')} placeholder={store.transporters.length ? 'Not chosen (optional)' : 'No transporters saved yet'}
            options={[...(value.transporterName && !chosen ? [{ value: '__current__', label: `${value.transporterName}${value.transporterId ? ` · ${value.transporterId}` : ''}` }] : []), ...store.transporters.map((item) => ({ value: item.id, label: `${item.name}${item.transporterId ? ` · ${item.transporterId}` : ''}` }))]}
            onChange={(event) => { if (event.target.value === '__current__') return; choose(store.transporters.find((item) => item.id === event.target.value) ?? null); }}
            error={errorFor('transporterId')} hint="Optional. A transporter ID can stand in for the vehicle (Part-B added later)." />
          <button type="button" onClick={() => { setAddErrors({}); setAdding({ name: '', transporterId: '', phone: '', vehicleNumber: '' }); }} className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-ew-secondary hover:underline"><Icon name="plus" className="h-4 w-4" />Add new transporter</button>
        </div>
        {road ? (
          <FormInput id="f-vehicle" label="Vehicle No." value={value.vehicleNumber} maxLength={12} placeholder="GJ01AB1234" onChange={(event) => onChange({ vehicleNumber: event.target.value.toUpperCase().replace(/[\s-]/g, '') })} error={errorFor('vehicleNumber')} hint="Not known yet? Choose the transporter instead; the vehicle can be added later (Part-B)." />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <FormInput id="f-doc-no" label={`${value.transportMode} doc no.`} required value={value.transportDocNo} placeholder="RR / AWB / BL no." onChange={(event) => onChange({ transportDocNo: event.target.value })} error={errorFor('transportDocNo')} />
            <FormInput id="f-doc-date" label="Doc date" type="date" required value={value.transportDocDate} onChange={(event) => onChange({ transportDocDate: event.target.value })} error={errorFor('transportDocDate')} />
          </div>
        )}
      </div>

      {adding ? (
        <div className="grid gap-3 rounded-xl border border-ew-mint-strong bg-ew-mint/60 p-4">
          <p className="font-semibold text-ink">New transporter <span className="text-sm font-normal text-ink-soft">· saved to your transporter list</span></p>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput id="f-tr-name" label="Transporter name" required value={adding.name} onChange={(event) => setAdding({ ...adding, name: event.target.value })} error={addErrors.name} />
            <FormInput id="f-tr-id" label="Transporter ID / GSTIN" required value={adding.transporterId} maxLength={15} placeholder="15-character ID" onChange={(event) => setAdding({ ...adding, transporterId: event.target.value.toUpperCase().replace(/\s/g, '') })} error={addErrors.transporterId} />
            <FormInput id="f-tr-phone" label="Phone number" value={adding.phone} maxLength={14} placeholder="Optional" inputMode="tel" onChange={(event) => setAdding({ ...adding, phone: event.target.value })} error={addErrors.phone} />
            <FormInput id="f-tr-vehicle" label="Usual vehicle number" value={adding.vehicleNumber} maxLength={12} placeholder="Optional" onChange={(event) => setAdding({ ...adding, vehicleNumber: event.target.value.toUpperCase().replace(/[\s-]/g, '') })} error={addErrors.vehicleNumber} />
          </div>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton icon="check" onClick={() => void saveNew()}>Save and use</PrimaryButton>
            <SecondaryButton onClick={() => setAdding(null)}>Cancel</SecondaryButton>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        <FormInput id="f-distance" label="Distance (km)" required inputMode="numeric" value={value.distanceKm} placeholder={distanceState === 'loading' ? 'Getting…' : 'e.g. 840'} onChange={(event) => onChange({ distanceKm: event.target.value.replace(/\D/g, '').slice(0, 4) })} error={errorFor('distanceKm')}
          hint={distanceState === 'loading' ? 'Getting road distance from Google…' : distanceAuto ? `From Google maps: ${pins.from} → ${pins.to}. You can change it.` : distanceState === 'error' ? 'Could not get the distance. Enter it manually.' : pinKey ? undefined : 'Filled automatically from the PIN codes.'} />
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Cargo</p>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-ew-bg p-1" role="radiogroup" aria-label="Cargo">
            {([['regular', 'Regular'], ['odc', 'Over-dimensional (ODC)']] as const).map(([key, label]) => (
              <button key={key} type="button" role="radio" aria-checked={value.vehicleType === key} onClick={() => onChange({ vehicleType: key })} className={`rounded-lg px-2 py-2 text-sm font-semibold ${value.vehicleType === key ? 'bg-white text-ew-primary shadow-sm' : 'text-ink-soft hover:text-ink'}`}>{label}</button>
            ))}
          </div>
        </div>
      </div>
      <p className="text-xs text-ink-faint">Part-B: a vehicle number, a transporter ID, or both. The portal sets the validity from the distance; the bill shows the exact valid-until time once generated.</p>
    </div>
  );
}
