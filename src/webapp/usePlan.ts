'use client';
import { useRouter } from 'next/navigation';
import { ApiError } from './api';
import { useDialog } from './components/Dialog';
import { sameDocumentType, type Invoice } from './shared/domain';
import { isGstInvoice, planBlock, planLimit, planStateNow, planUsed, type PlanBlock, type PlanNeed } from './shared/plan';
import { useStore } from './store';

/** Where the plans open; `back`: the page with what was filled in, which the plan page leads back to. */
export function planHref(need?: PlanNeed, more = 1, back?: string) {
  const query = new URLSearchParams();
  if (need) query.set('need', need);
  if (more > 1) query.set('more', String(more));
  if (back) query.set('back', back);
  return `/app/plan${query.size ? `?${query}` : ''}`;
}

/**
 * Web version of the app's hooks/usePlan.ts: what the account's subscription plan allows (shared/plan), asked before
 * something new is made. The server checks e-way bills again; what it refuses comes back through `handleError`.
 */
export function usePlan() {
  const router = useRouter();
  const store = useStore();
  const dialog = useDialog();
  const info = store.plan;
  const counts = { invoices: store.invoices, parties: store.parties, products: store.products };

  const show = async (block: PlanBlock) => {
    const open = await dialog.confirm({ title: block.title, message: block.message, confirmLabel: 'See plans', cancelLabel: 'Not now', tone: 'warning' });
    if (open) router.push('/app/plan');
    return open;
  };

  /** Why `more` of it cannot be made now; null when it can. */
  const blockOf = (need: PlanNeed, more = 1) => planBlock(info, need, counts, more);

  /**
   * True when the plan has room. Otherwise something `filled` in already goes straight to the plans, which say why and
   * lead back to it. For the rest the reason comes first, with a way to the plans.
   */
  const allow = async (need: PlanNeed, more = 1, filled?: string) => {
    const block = blockOf(need, more);
    if (!block) return true;
    if (filled) router.push(planHref(need, more, filled));
    else await show(block);
    return false;
  };

  /** What a document needs of the plan before it is saved, printed or shared; null when it may be. One already counted can always be changed. */
  const documentNeed = (invoice: Invoice): 'invoice' | 'document' | null => {
    const before = store.invoices.find((other) => other.id === invoice.id && !other.unsaved && other.status !== 'draft');
    if (before && (isGstInvoice(before) || !isGstInvoice(invoice))) return null;
    // A delivery challan needs an e-way bill as an invoice does: it can be saved whenever an invoice can.
    if (sameDocumentType(invoice, 'Delivery challan') && !blockOf('invoice')) return null;
    const need = isGstInvoice(invoice) ? 'invoice' : 'document';
    return blockOf(need) ? need : null;
  };

  /** "3 of 10 e-way bills used this month", or null when the plan has no limit on them. After its end: that it has ended, or the credits still left. */
  const usageText = (need: 'ewb' | 'einvoice') => {
    const limit = info ? planLimit(info.plan.limits, need) : null;
    if (!info || !limit) return null;
    if (planStateNow(info) === 'ended') return blockOf(need)?.title ?? `${info.oldCredits} credits left from before`;
    const used = Math.min(limit, planUsed(info, need, counts));
    const what = need === 'ewb' ? 'e-way bills' : 'e-invoices';
    return info.plan.id === 'trial' ? `${used} of ${limit} ${what} used in your free trial` : `${used} of ${limit} ${what} used this month`;
  };

  /** Handles plan and portal-login errors from the server. Returns true when it did. */
  const handleError = async (error: unknown) => {
    if (!(error instanceof ApiError)) return false;
    if (['plan_ended', 'plan_feature', 'plan_limit', 'insufficient_credits'].includes(error.code)) {
      void store.refreshPlan();
      await show({ title: error.code === 'plan_ended' ? 'Your plan has ended' : error.code === 'plan_feature' ? 'This is not in your plan' : 'Your plan is full', message: error.message });
      return true;
    }
    if (error.code === 'credentials_missing') {
      const open = await dialog.confirm({ title: 'E-way bill portal login needed', message: error.message, confirmLabel: 'Add login', cancelLabel: 'Not now', tone: 'warning' });
      const gstin = String(error.body.gstin ?? '');
      if (open) router.push(`/app/api-login${gstin ? `?gstin=${encodeURIComponent(gstin)}` : ''}`);
      return true;
    }
    return false;
  };

  return { info, counts, blockOf, allow, documentNeed, usageText, handleError };
}
