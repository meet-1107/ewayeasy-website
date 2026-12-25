'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { api, ApiError, type VerifiedGstin } from './api';
import { gstinProblem } from './shared/domain';
import { useStore } from './store';

/**
 * Web version of the app's hooks/useGstinVerify.ts: verifies a GSTIN on the server (POST /gstin/verify)
 * and returns the registered details. A lookup past the free ones costs credits: asked first; an empty
 * wallet offers Add credits. `message` is what the app shows as a toast.
 */
export function useGstinVerify() {
  const router = useRouter();
  const store = useStore();
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'success' | 'warning' | 'danger' | 'info' } | null>(null);

  const verify = useCallback(async (raw: string): Promise<VerifiedGstin | null> => {
    const gstin = raw.trim().toUpperCase();
    const problem = gstinProblem(gstin);
    if (problem) {
      setMessage({ text: problem, tone: 'danger' });
      return null;
    }
    setVerifying(true);
    setMessage(null);
    try {
      let result: Awaited<ReturnType<typeof api.verifyGstin>>;
      try {
        result = await api.verifyGstin(gstin);
      } catch (error) {
        if (!(error instanceof ApiError) || error.code !== 'credit_needed') throw error;
        const cost = Number(error.body.cost) || 1;
        if (!window.confirm(`${error.message} Verify ${gstin} now for ${cost} credit${cost === 1 ? '' : 's'}?\n\nCancel to fill the details by hand.`)) return null;
        result = await api.verifyGstin(gstin, true);
      }
      const { gstin: details, stale, charged, freeLeft } = result;
      if (charged) void store.refreshWallet();
      const paidNote = charged ? ` · ${charged} credit${charged === 1 ? '' : 's'} used` : typeof freeLeft === 'number' && freeLeft <= 5 ? ` · ${freeLeft} free verification${freeLeft === 1 ? '' : 's'} left` : '';
      if (details.status.toLowerCase() !== 'active') {
        setMessage({ text: `GSTIN is ${details.status}: ${details.legalName} is not active on the GST network${details.cancellationDate ? ` (cancelled ${details.cancellationDate})` : ''}. E-way bills may be rejected.`, tone: 'warning' });
      } else if (stale) {
        const asOf = new Date(details.statusCheckedAt ?? details.verifiedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        setMessage({ text: `Details filled in. Status last confirmed ${asOf}.`, tone: 'info' });
      } else {
        setMessage({ text: `GSTIN verified — details filled in${paidNote}`, tone: 'success' });
      }
      return details;
    } catch (error) {
      if (error instanceof ApiError && error.code === 'insufficient_credits') {
        if (window.confirm(`Not enough credits. ${error.message}\n\nOpen the wallet to add credits?`)) router.push('/app/wallet');
        return null;
      }
      setMessage({ text: error instanceof ApiError ? error.message : 'Could not verify right now. You can fill the details by hand.', tone: 'danger' });
      return null;
    } finally {
      setVerifying(false);
    }
  }, [router, store]);

  return { verify, verifying, message };
}
