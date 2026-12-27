'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '@/webapp/auth';
import { useStore } from '@/webapp/store';
import { useGstinVerify } from '@/webapp/useGstinVerify';
import { businessNameOf, gstinProblem, STATES, stateForGstin, validMobile } from '@/webapp/shared/domain';
import { BUSINESS_CATEGORIES, BUSINESS_TYPES, cleanBusinessKind, type BusinessRecord as Business } from '@/webapp/shared/business-kind';
import { BusinessKindFields } from '@/webapp/components/BusinessKind';
import PageHeader from '@/webapp/components/PageHeader';
import { ProgressStepper } from '@/webapp/components/Documents';
import { FormCheckbox, FormInput, FormSelect } from '@/webapp/components/FormInput';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Notice, Pill } from '@/webapp/ui';
import { HANDOFF_NEXT, readHandoff } from '@/lib/invoice-handoff';
import { trackSignUpComplete } from '@/lib/signin';

const stateOptions = STATES.map((state) => ({ value: state.name, label: `${state.name} (${state.code})` }));

/** Business details, saved exactly like the app's app/setup.tsx (also used to edit them later). */
export default function SetupPage() {
  const auth = useAuth();
  const store = useStore();
  const router = useRouter();
  const params = useSearchParams();
  /** From the header's "Add GSTIN": open with the GSTIN field ready instead of "not GST registered". */
  const addingGstin = params.get('addGstin') === '1';
  const existing = store.business;
  const editing = Boolean(existing);
  const [form, setForm] = useState<Business>(() => existing ?? { name: '', gstin: '', state: '', address: '', pincode: '', phone: '', email: auth.user?.email ?? '', timezone: 'Asia/Kolkata' });
  const [errors, setErrors] = useState<Partial<Record<keyof Business, string>>>({});
  const [saving, setSaving] = useState(false);
  const [unregistered, setUnregistered] = useState(Boolean(existing && !existing.gstin && !addingGstin));
  const { verify, verifying, message } = useGstinVerify();
  const canVerify = store.config?.gstinVerification !== false;

  const verifyGstin = async (gstin = form.gstin) => {
    const details = await verify(gstin);
    if (!details) return;
    setForm((current) => ({
      ...current,
      name: businessNameOf(details) || current.name,
      address: details.address || current.address,
      pincode: details.pincode || current.pincode,
      state: details.state || current.state,
      verified: { legalName: details.legalName, tradeName: details.tradeName, status: details.status, verifiedAt: details.verifiedAt, city: details.city },
    }));
    setErrors({});
  };

  // Fetch the registered details as soon as a complete, valid GSTIN is entered (once per GSTIN).
  const autoVerified = useRef(existing?.gstin?.toUpperCase() ?? '');
  useEffect(() => {
    const gstin = form.gstin.toUpperCase();
    if (!canVerify || form.verified || gstin.length !== 15 || gstinProblem(gstin) || autoVerified.current === gstin) return;
    autoVerified.current = gstin;
    void verifyGstin(gstin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.gstin, form.verified, canVerify]);

  const change = (key: keyof Business) => (value: string) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === 'gstin' && value.toUpperCase() !== current.gstin.toUpperCase()) next.verified = undefined;
      if (key === 'gstin' && value.length === 15 && !gstinProblem(value)) next.state = stateForGstin(value.toUpperCase())?.name ?? next.state;
      return next;
    });
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = 'Enter your business name.';
    const gstin = unregistered ? '' : form.gstin.trim().toUpperCase();
    if (!gstin && !unregistered) next.gstin = 'Enter your GSTIN, or tick "My business is not GST registered".';
    else if (gstin && gstinProblem(gstin)) next.gstin = gstinProblem(gstin)!;
    if (!form.state) next.state = 'Choose your state.';
    else if (gstin && !next.gstin && stateForGstin(gstin)?.name !== form.state) next.state = `This GSTIN is registered in ${stateForGstin(gstin)?.name}.`;
    if (form.pincode && !/^[1-9]\d{5}$/.test(form.pincode)) next.pincode = 'PIN code must be 6 digits.';
    if (!form.phone?.trim()) next.phone = 'Enter your mobile number.';
    else if (!validMobile(form.phone)) next.phone = 'Enter a 10-digit mobile number.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    const kind = { businessType: cleanBusinessKind(form.businessType, BUSINESS_TYPES), businessCategory: cleanBusinessKind(form.businessCategory, BUSINESS_CATEGORIES) };
    try {
      if (!existing) {
        // First setup: the same record the app writes.
        const record: Business = {
          ...form,
          ...kind,
          name: form.name.trim(),
          gstin,
          defaultGstin: gstin,
          verified: unregistered ? undefined : form.verified,
          gstRegistrations: gstin ? [{ gstin, displayName: form.name.trim(), state: form.state, isDefault: true }] : [],
        };
        await store.saveBusiness(record);
        await store.setActiveGstin(gstin);
        trackSignUpComplete();
        // An invoice drafted on the free invoice generator before sign-up opens first (API login comes with the e-way bill step).
        if (readHandoff()) return router.replace(HANDOFF_NEXT);
        router.replace(gstin && store.config?.ewbCredentialsRequired !== false ? '/app/api-login?first=1' : '/app/dashboard');
        return;
      }
      // Editing: keep the other GST registrations, bank accounts, signature… untouched.
      const registrations = existing.gstRegistrations ?? [];
      const hasPrimary = registrations.some((item) => item.gstin.toUpperCase() === gstin);
      const record: Business = {
        ...existing,
        ...form,
        ...kind,
        name: form.name.trim(),
        gstin,
        defaultGstin: existing.defaultGstin || gstin,
        verified: unregistered ? undefined : form.verified,
        gstRegistrations: gstin
          ? hasPrimary
            ? registrations.map((item) => (item.gstin.toUpperCase() === gstin ? { ...item, displayName: form.name.trim(), state: form.state } : item))
            : [{ gstin, displayName: form.name.trim(), state: form.state, isDefault: registrations.length === 0 }, ...registrations]
          : registrations,
      };
      await store.saveBusiness(record);
      if (!store.activeGstin) await store.setActiveGstin(gstin);
      // A GSTIN added for the first time: next step is its e-way bill API login.
      if (gstin && !existing.gstin && store.config?.ewbCredentialsRequired !== false) return router.replace(`/app/api-login?first=1&gstin=${gstin}`);
      router.push('/app/settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader icon="building" title={editing ? (addingGstin && !existing?.gstin ? 'Add your GSTIN' : 'Business details') : 'Set up your business'} subtitle={editing ? 'Seller details printed on every new invoice.' : 'Add your seller details once — every new invoice starts with them.'} />
      {!editing ? <div className="mb-5 rounded-2xl border border-ew-line bg-white p-4"><ProgressStepper steps={['Account', 'Business', 'API login']} current={1} /></div> : null}
      <form onSubmit={save} className="grid gap-4" noValidate>
        <section className="grid gap-4 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-ink">Registration</h2>
          <FormCheckbox checked={unregistered} onChange={(value) => { setUnregistered(value); setErrors({}); }}>My business is not GST registered</FormCheckbox>
          {unregistered ? (
            <Notice title="Continue without GSTIN">You can make invoices. E-way bills need a GSTIN: add it later in Settings.</Notice>
          ) : (
            <div className="grid gap-2">
              <FormInput
                label="GSTIN"
                name="gstin"
                required
                value={form.gstin}
                onChange={(event) => change('gstin')(event.target.value.toUpperCase().replace(/\s/g, ''))}
                placeholder="Enter GSTIN to fill the details"
                maxLength={15}
                error={errors.gstin}
                hint={form.verified ? undefined : canVerify ? (verifying ? 'Getting details from the GST network…' : 'Name, address, state and PIN fill in automatically.') : 'We check the format and check digit.'}
                right={canVerify && form.gstin.length === 15 && !form.verified && !verifying ? <SecondaryButton className="!px-3 !py-1.5" onClick={() => void verifyGstin()}>Verify</SecondaryButton> : undefined}
              />
              {message ? <p className={`text-sm ${message.tone === 'danger' ? 'text-red-600' : message.tone === 'warning' ? 'text-amber-700' : 'text-ew-secondary'}`}>{message.text}</p> : null}
              {form.verified ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={form.verified.status.toLowerCase() === 'active' ? 'green' : 'red'}>Verified · {form.verified.status}</Pill>
                  {form.verified.legalName && form.verified.legalName !== form.name.trim() ? <span className="text-xs text-ink-soft">Owner / legal name: {form.verified.legalName}</span> : null}
                </div>
              ) : null}
            </div>
          )}
          <FormInput label="Business name" name="name" required value={form.name} onChange={(event) => change('name')(event.target.value)} placeholder="Your company / trade name" error={errors.name} />
          <BusinessKindFields value={form} onChange={(change) => setForm((current) => ({ ...current, ...change }))} />
          <FormSelect label="State / union territory" name="state" required value={form.state} onChange={(event) => change('state')(event.target.value)} options={stateOptions} placeholder="Choose state" error={errors.state} />
        </section>
        <section className="grid gap-4 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-ink">Address &amp; contact</h2>
          <FormInput label="Business address" name="address" value={form.address} onChange={(event) => change('address')(event.target.value)} placeholder="Building, street, city" />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="PIN code" name="pincode" inputMode="numeric" value={form.pincode ?? ''} onChange={(event) => change('pincode')(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="411001" error={errors.pincode} />
            <FormInput label="Mobile number" name="phone" type="tel" value={form.phone} onChange={(event) => change('phone')(event.target.value)} placeholder="98765 43210" error={errors.phone} required />
          </div>
          <FormInput label="Billing email" name="email" type="email" value={form.email} onChange={(event) => change('email')(event.target.value)} placeholder="billing@business.com" error={errors.email} />
        </section>
        <div className="flex flex-wrap gap-3">
          <PrimaryButton type="submit" size="lg" iconRight="arrowRight" loading={saving}>{editing ? 'Save changes' : 'Save and continue'}</PrimaryButton>
          {editing ? <SecondaryButton href="/app/settings" size="lg">Cancel</SecondaryButton> : null}
        </div>
      </form>
    </div>
  );
}
