'use client';
import { useEffect, useRef, useState } from 'react';
import { API_BASE, ApiError, webApi } from '../api';
import { useAuth } from '../auth';
import { formatDate } from '../shared/domain';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { FormInput } from './FormInput';
import { Icon } from '../ui';

const CONFIRM_WORD = 'DELETE';

/** Settings: sign out everywhere, and ask for the account to be deleted (typed confirmation). */
export default function AccountDanger() {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [revokeNote, setRevokeNote] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const signOutEverywhere = async () => {
    if (!window.confirm('Sign out from all devices?\n\nEvery browser and phone signed in to this account will have to sign in again.')) return;
    setRevoking(true);
    setRevokeNote('');
    try {
      await auth.signOutEverywhere();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) {
        setRevokeNote('Signing out other devices is not available yet. You were signed out of this browser only.');
        await auth.signOut();
      } else {
        setRevokeNote(caught instanceof ApiError ? caught.message : 'Could not sign out other devices. Check your connection and try again.');
      }
    } finally {
      setRevoking(false);
    }
  };

  const requestDeletion = async () => {
    if (typed.trim().toUpperCase() !== CONFIRM_WORD) return setError(`Type ${CONFIRM_WORD} to confirm.`);
    setBusy(true);
    setError('');
    try {
      const result = await webApi.requestAccountDeletion(reason.trim() || undefined);
      setDone(result.requestedAt);
      setTimeout(() => void auth.signOut(), 4000);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) {
        // Not deployed yet: the existing public deletion page.
        window.open(`${API_BASE}/delete-account`, '_blank', 'noopener');
        setOpen(false);
      } else {
        setError(caught instanceof ApiError ? caught.message : 'Could not send the request. Check your connection and try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-red-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-1 text-base font-bold text-ink">Security &amp; account</h2>
      <p className="text-sm text-ink-soft">Lost a phone or used a shared computer? Sign out everywhere.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <SecondaryButton icon="logout" loading={revoking} onClick={() => void signOutEverywhere()}>Sign out from all devices</SecondaryButton>
        <button type="button" onClick={() => { setOpen(true); setTyped(''); setError(''); }} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">
          <Icon name="alert" className="h-4 w-4" />Delete my account
        </button>
      </div>
      {revokeNote ? <p className="mt-2 text-sm text-amber-700">{revokeNote}</p> : null}

      <dialog ref={dialogRef} onClose={() => setOpen(false)} className="w-[min(92vw,520px)] rounded-2xl p-0 backdrop:bg-black/40">
        <div className="p-5 sm:p-6">
          {done ? (
            <>
              <h3 className="text-lg font-bold text-ink">Deletion requested</h3>
              <p className="mt-2 text-sm text-ink-soft">Requested on {formatDate(done, true)}. We&apos;ll e-mail you within 7 days. Signing you out…</p>
            </>
          ) : (
            <>
              <h3 className="flex items-center gap-2 text-lg font-bold text-red-700"><Icon name="alert" className="h-5 w-5" />Delete my account</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
                <li>Your account, business details, GST registrations, parties, products and invoices are deleted.</li>
                <li>E-way bill records kept in EwayEasy are deleted. E-way bills already filed with NIC stay on the government portal.</li>
                <li>Your plan and any credits you still have are lost and cannot be moved to another account. Deleting the account does not stop a Google Play subscription: cancel it in the Google Play app too.</li>
                <li>This applies to the mobile app too: it is the same account.</li>
              </ul>
              <div className="mt-4 grid gap-3">
                <FormInput label="Reason (optional)" name="reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Tell us why, if you like" maxLength={300} />
                <FormInput label={`Type ${CONFIRM_WORD} to confirm`} name="confirm" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" error={error || undefined} />
              </div>
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <SecondaryButton onClick={() => setOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton className="!bg-red-700 hover:!bg-red-800" loading={busy} disabled={typed.trim().toUpperCase() !== CONFIRM_WORD} onClick={() => void requestDeletion()}>Request deletion</PrimaryButton>
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
