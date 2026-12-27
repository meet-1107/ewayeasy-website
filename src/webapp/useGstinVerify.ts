'use client';
import { useCallback, useState } from 'react';
import { api, ApiError, type VerifiedGstin } from './api';
import { gstinProblem } from './shared/domain';

/**
 * Web version of the app's hooks/useGstinVerify.ts: verifies a GSTIN on the server (POST /gstin/verify)
 * and returns the registered details, up to the server's daily limit of new parties and of new transporters (its
 * own message says so). `message` is what the app shows as a toast.
 */
export function useGstinVerify() {
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'success' | 'warning' | 'danger' | 'info' } | null>(null);

  const verify = useCallback(async (raw: string, whose: 'party' | 'transporter' = 'party'): Promise<VerifiedGstin | null> => {
    const gstin = raw.trim().toUpperCase();
    const problem = gstinProblem(gstin);
    if (problem) {
      setMessage({ text: problem, tone: 'danger' });
      return null;
    }
    setVerifying(true);
    setMessage(null);
    try {
      const { gstin: details, stale } = await api.verifyGstin(gstin, whose);
      if (details.status.toLowerCase() !== 'active') {
        setMessage({ text: `GSTIN is ${details.status}: ${details.legalName} is not active on the GST network${details.cancellationDate ? ` (cancelled ${details.cancellationDate})` : ''}. E-way bills may be rejected.`, tone: 'warning' });
      } else if (stale) {
        const asOf = new Date(details.statusCheckedAt ?? details.verifiedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        setMessage({ text: `Details filled in. Status last confirmed ${asOf}.`, tone: 'info' });
      } else {
        setMessage({ text: 'GSTIN verified — details filled in', tone: 'success' });
      }
      return details;
    } catch (error) {
      const limit = error instanceof ApiError && error.code === 'daily_limit';
      setMessage({ text: error instanceof ApiError ? error.message : 'Could not verify right now. You can fill the details by hand.', tone: limit ? 'warning' : 'danger' });
      return null;
    } finally {
      setVerifying(false);
    }
  }, []);

  return { verify, verifying, message };
}
