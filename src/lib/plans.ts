// The subscription plans, copied from the server's list (ewb-generator-app: artifacts/api-server/src/lib/plans.ts,
// set by the owner on 26 Dec 2026). The pricing page and the offer texts read them from here; the signed-in web app
// asks the server (GET /plan). When a price or a limit changes on the server, change it here with it.
import type { Plan, PlanLimits, PlanNeed, PlanOnSale } from '@/webapp/shared/plan';

const rupees = (month: number, half: number, year: number) => ({ month: month * 100, half: half * 100, year: year * 100 });
const OPEN = { invoices: null, parties: null, products: null, companies: 1 } as const;
const plan = (id: string, name: string, prices: PlanOnSale['prices'], limits: Omit<PlanLimits, keyof typeof OPEN>): PlanOnSale => ({ id, name, prices, limits: { ...OPEN, ...limits }, playProduct: `plan_${id}` });

export const TRIAL: Plan = {
  id: 'trial',
  name: 'Free trial',
  prices: null,
  limits: { invoices: 20, parties: 20, companies: 1, products: 50, ewb: 5, einvoice: 5, catalogue: 10, orders: 10, stock: false },
};

/** Cheapest first: the order shown. Prices in paise, for the whole period. */
export const PLANS: PlanOnSale[] = [
  plan('basic', 'Basic', rupees(49, 249, 499), { ewb: 0, einvoice: 0, catalogue: 50, orders: 0, stock: false }),
  plan('basic_plus', 'Basic+', rupees(149, 799, 1499), { ewb: 20, einvoice: 0, catalogue: 50, orders: 0, stock: false }),
  plan('standard', 'Standard', rupees(299, 1499, 2999), { ewb: 20, einvoice: 20, catalogue: 300, orders: null, stock: true }),
  plan('pro', 'Pro', rupees(399, 1999, 3999), { ewb: 50, einvoice: 50, catalogue: 500, orders: null, stock: true }),
  plan('enterprise', 'Enterprise', rupees(999, 4999, 9999), { ewb: 200, einvoice: 200, catalogue: null, orders: null, stock: true }),
];

/** What differs between the plans, in the order it is shown. `app`: used in the Android app, not in the web app yet. */
export const PLAN_FEATURES: { need: PlanNeed; label: string; monthly?: boolean; app?: boolean }[] = [
  { need: 'invoice', label: 'GST invoices' },
  { need: 'party', label: 'Customers and suppliers' },
  { need: 'product', label: 'Products' },
  { need: 'ewb', label: 'E-way bills', monthly: true },
  { need: 'einvoice', label: 'E-invoices', monthly: true, app: true },
  { need: 'catalogue', label: 'Products in the catalogue', app: true },
  { need: 'orders', label: 'Customer orders', monthly: true, app: true },
  { need: 'stock', label: 'Stock management', app: true },
];

export const IN_EVERY_PLAN = ['1 company (GSTIN)', 'Party ledger with PDF statement', 'Sales, purchase, cash and bank reports', 'Mobile app and web app', 'Backup & security', 'Help & support'];

/** 49900 → "₹499". */
export const planRupees = (paise: number) => `₹${Math.round(paise / 100).toLocaleString('en-IN')}`;

/** "No", "Yes", "Unlimited", "20 a month" or "300": what a plan has of one feature. */
export function planValue(limit: number | null, feature: { need: PlanNeed; monthly?: boolean }) {
  if (limit === 0) return 'No';
  // Orders and stock are simply in the plan or not.
  if (feature.need === 'stock' || (feature.need === 'orders' && limit === null)) return 'Yes';
  if (limit === null) return 'Unlimited';
  return feature.monthly ? `${limit} a month` : String(limit);
}
