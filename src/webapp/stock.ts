'use client';
import { useCallback, useMemo } from 'react';
import { useDialog } from './components/Dialog';
import { stockMoves, takesStock, type Invoice } from './shared/domain';
import { useStore } from './store';

/** What saved bills did to the stock (shared/domain stockMoves), worked out again when the invoices change. */
export function useStockMoves() {
  const { invoices } = useStore();
  return useMemo(() => stockMoves(invoices), [invoices]);
}

/** Whether the account's plan has stock. Unknown (offline, or not loaded yet) counts as yes. */
export function useStockInPlan() {
  return useStore().plan?.plan.limits.stock ?? true;
}

/** Whether stock shows: it is in the plan, and not turned off in the product form's settings. */
export function useStockOn() {
  const { business } = useStore();
  const inPlan = useStockInPlan();
  return inPlan && !business?.productFormHidden?.includes('stock');
}

const YES = 'Yes, take out of stock';
const NO = 'No, keep my stock as it is';

/**
 * Asks, before a sale is saved, whether its goods leave your stock (they may go straight from the supplier). Gives the
 * invoice with the answer, or null when the question was closed. Not asked when stock is off or nothing leaves it.
 */
export function useAskStock() {
  const store = useStore();
  const dialog = useDialog();
  const on = useStockOn();
  return useCallback(async (invoice: Invoice): Promise<Invoice | null> => {
    if (!on) return invoice;
    if (!takesStock(invoice, store.products, store.invoices)) return { ...invoice, keepStock: undefined };
    const answer = await dialog.choose({
      title: 'Take these goods out of your stock?',
      message: 'Choose No if they did not come from your stock. To change this later, edit the invoice and save it again.',
      choices: [YES, NO],
    });
    if (!answer) return null;
    return { ...invoice, keepStock: answer === NO ? true : undefined };
  }, [on, store.products, store.invoices, dialog]);
}
