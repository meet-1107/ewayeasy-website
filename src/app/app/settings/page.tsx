'use client';
import { useState } from 'react';
import { useAuth } from '@/webapp/auth';
import { useStore } from '@/webapp/store';
import { businessAccent, firmFor, invoiceAccent, layoutOf, relativeTime, templates, type Business } from '@/webapp/shared/domain';
import type { BusinessKind } from '@/webapp/shared/business-kind';
import PageHeader from '@/webapp/components/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import AccountDanger from '@/webapp/components/AccountDanger';
import { FormSelect } from '@/webapp/components/FormInput';
import { InvoiceColorPicker } from '@/webapp/components/InvoiceColorPicker';
import { useDialog } from '@/webapp/components/Dialog';
import { ThemeChoice } from '@/webapp/components/ThemeSwitch';
import { Icon, Pill } from '@/webapp/ui';

/** Business details, GST registrations, API logins and the account. */
export default function SettingsPage() {
  const auth = useAuth();
  const store = useStore();
  const [syncing, setSyncing] = useState(false);
  const dialog = useDialog();
  const business = store.business;
  const { businessType, businessCategory } = (business ?? {}) as BusinessKind;
  const registrations = business?.gstRegistrations?.length ? business.gstRegistrations : business?.gstin ? [{ gstin: business.gstin, displayName: business.name, state: business.state, isDefault: true }] : [];
  const sync = async () => {
    setSyncing(true);
    await Promise.allSettled([store.syncNow(), store.refreshEwbs({ full: true }), store.refreshPlan(), store.refreshCredentials()]);
    setSyncing(false);
  };
  const saveStyle = async (change: Partial<Business>, message: string) => {
    if (!business) return;
    await store.saveBusiness({ ...business, ...change });
    dialog.toast(message, 'success');
  };
  const card = 'rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5';
  return (
    <div>
      <PageHeader icon="settings" title="Settings" subtitle="Business details, GST registrations, API login and your account." />
      <div className="grid gap-5 xl:grid-cols-2">
        <section className={card}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-ink">Business details</h2>
            <SecondaryButton href="/app/setup" icon="settings">Edit</SecondaryButton>
          </div>
          {business ? (
            <dl className="grid gap-2 text-sm sm:grid-cols-[140px_1fr]">
              <dt className="text-ink-soft">Business name</dt><dd className="font-medium text-ink">{business.name}</dd>
              <dt className="text-ink-soft">GSTIN</dt><dd className="font-medium tracking-wide text-ink">{business.gstin || 'Not GST registered'}{business.verified ? <span className="ml-2"><Pill tone={business.verified.status.toLowerCase() === 'active' ? 'green' : 'red'}>Verified · {business.verified.status}</Pill></span> : null}</dd>
              <dt className="text-ink-soft">Business type</dt><dd className="text-ink">{[businessType, businessCategory].filter(Boolean).join(' · ') || '—'}</dd>
              <dt className="text-ink-soft">Address</dt><dd className="text-ink">{[business.address, [business.state, business.pincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ') || '—'}</dd>
              <dt className="text-ink-soft">Mobile</dt><dd className="text-ink">{business.phone || '—'}</dd>
              <dt className="text-ink-soft">Billing email</dt><dd className="break-all text-ink">{business.email || '—'}</dd>
            </dl>
          ) : <p className="text-sm text-ink-soft">No business yet.</p>}
        </section>

        <section className={card}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-ink">GST registrations &amp; API login</h2>
            <PrimaryButton href="/app/api-login" icon="key">API login</PrimaryButton>
          </div>
          {registrations.length ? (
            <ul className="divide-y divide-ew-line">
              {registrations.map((registration) => {
                const credential = store.credentials?.find((item) => item.gstin.toUpperCase() === registration.gstin.toUpperCase());
                const active = registration.gstin.toUpperCase() === store.activeGstin.toUpperCase();
                return (
                  <li key={registration.gstin} className="flex flex-wrap items-center gap-3 py-3">
                    <Icon name="building" className="h-5 w-5 text-ew-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ink">{business ? firmFor(business, registration.gstin).name : registration.displayName}</span>
                      <span className="block text-xs tracking-wide text-ink-soft">{registration.gstin} · {registration.state || 'State not set'}</span>
                    </span>
                    {store.credentials ? <Pill tone={credential?.status === 'verified' ? 'green' : credential?.status === 'refused' ? 'red' : 'amber'}>{!credential ? 'API login missing' : credential.status === 'verified' ? 'API login verified' : credential.status === 'refused' ? 'API login refused' : 'API login not verified'}</Pill> : null}
                    {active ? <Pill tone="green">Selected</Pill> : <button className="text-sm font-semibold text-ew-secondary hover:underline" onClick={() => void store.setActiveGstin(registration.gstin)}>Select</button>}
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-ink-soft">No GSTIN added. E-way bills need one: add it under Business details.</p>}
          <p className="mt-2 text-xs text-ink-faint">Every plan has 1 company (GSTIN).</p>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-base font-bold text-ink">Invoice style</h2>
          {business ? (
            <div className="grid gap-4">
              <FormSelect id="f-default-layout" label="Default invoice layout" value={layoutOf(business.defaultTemplateId).id} options={templates.map((item) => ({ value: item.id, label: `${item.name} — ${item.note}` }))} onChange={(event) => { const template = templates.find((item) => item.id === event.target.value); if (template) void saveStyle({ defaultTemplateId: template.id }, `New invoices will use ${template.name}`); }} hint="The layout and colour apply to all your invoices, including ones you already made." />
              <InvoiceColorPicker label="Default invoice colour" value={businessAccent(business)} layoutColor={invoiceAccent({ templateId: layoutOf(business.defaultTemplateId).id })} onChange={(hex) => void saveStyle({ defaultAccentColor: hex }, hex ? 'New invoices will print in this colour' : "New invoices will use each layout's own colour")} />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ew-line pt-4">
                <p className="min-w-0 flex-1 basis-56 text-sm text-ink-soft"><span className="block font-medium text-ink">Business logo</span>Prints on your invoices and product catalogue.</p>
                <SecondaryButton href="/app/catalogue?open=logo" icon="upload">Add or change logo</SecondaryButton>
              </div>
            </div>
          ) : <p className="text-sm text-ink-soft">No business yet.</p>}
        </section>

        <section className={card}>
          <h2 className="mb-1 text-base font-bold text-ink">Theme</h2>
          <p className="mb-3 text-sm text-ink-soft">How EwayEasy looks in this browser. Your invoices, bills and catalogue print the same in every theme.</p>
          <ThemeChoice className="max-w-md" />
        </section>

        <section className={card}>
          <h2 className="mb-3 text-base font-bold text-ink">Sync</h2>
          <p className="text-sm text-ink-soft">
            {store.online === false ? 'Offline: showing the data saved in this browser.' : store.syncState === 'syncing' ? 'Syncing…' : store.lastSyncAt ? `Synced with your account ${relativeTime(store.lastSyncAt)}.` : 'Not synced yet.'}
            {' '}Invoices, parties and products sync with the mobile app automatically.
          </p>
          <div className="mt-3"><SecondaryButton icon="refresh" loading={syncing} onClick={() => void sync()}>Sync now</SecondaryButton></div>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-base font-bold text-ink">Account</h2>
          <p className="text-sm text-ink-soft">Signed in as <span className="font-medium text-ink">{auth.user?.email ?? '—'}</span></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <SecondaryButton href="/app/plan" icon="award">Subscription</SecondaryButton>
            <SecondaryButton icon="logout" onClick={() => void auth.signOut()}>Sign out</SecondaryButton>
          </div>
        </section>
        <AccountDanger />
      </div>
    </div>
  );
}
