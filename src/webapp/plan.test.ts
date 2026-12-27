import { describe, expect, it } from 'vitest';
import { PLANS, TRIAL, planRupees, planValue } from '@/lib/plans';
import { EINVOICE_PLAN, EWB_PLAN, FROM_PRICE } from '@/lib/offer';
import { cleanBusinessKind, BUSINESS_TYPES, MAX_BUSINESS_KIND } from './shared/business-kind';
import { planBlock, planCredit, planGlance, planStateNow, planUsed, planWithMore, productLimitNow, type PlanInfo } from './shared/plan';

const NOW = Date.parse('2026-12-27T06:00:00.000Z');
const at = (days: number) => new Date(NOW + days * 86_400_000).toISOString();
const planOf = (id: string) => PLANS.find((plan) => plan.id === id)!;
const NONE = { invoices: [], parties: [], products: [] };

const info = (over: Partial<PlanInfo> = {}): PlanInfo => ({
  plan: TRIAL, state: 'trial', startedAt: at(-8), endsAt: at(22), period: null, source: null, renews: false, playProduct: null, paymentProblem: false,
  usage: { ewb: 0, einvoice: 0, orders: 0 }, usagePeriod: 'trial', trial: { startedAt: at(-8), endsAt: at(22), had: { parties: 0, products: 0 } },
  oldCredits: 0, history: [], sales: 'play', trialPlan: TRIAL, plans: PLANS, playBasePlans: { month: 'monthly', half: 'six-months', year: 'yearly' }, ...over,
});
const invoice = (over: object = {}) => ({ kind: 'sale', documentType: 'Tax invoice', status: 'ready', createdAt: at(-1), ...over }) as never;

describe('the plans shown on the website', () => {
  it('are the owner’s sheet: price for a month, 6 months and a year, and the bills a month', () => {
    expect(PLANS.map((plan) => [plan.name, ...Object.values(plan.prices).map((paise) => paise / 100), plan.limits.ewb, plan.limits.einvoice, plan.limits.catalogue])).toEqual([
      ['Basic', 49, 249, 499, 0, 0, 50],
      ['Basic+', 149, 799, 1499, 20, 0, 50],
      ['Standard', 299, 1499, 2999, 20, 20, 300],
      ['Pro', 399, 1999, 3999, 50, 50, 500],
      ['Enterprise', 999, 4999, 9999, 200, 200, null],
    ]);
    expect([TRIAL, ...PLANS].every((plan) => plan.limits.companies === 1)).toBe(true);
    expect(PLANS.every((plan) => plan.limits.invoices === null && plan.limits.parties === null && plan.limits.products === null)).toBe(true);
  });
  it('a longer period costs less a month, and a dearer plan never has less', () => {
    for (const { prices } of PLANS) {
      expect(prices.half / 6).toBeLessThan(prices.month);
      // Two 6-month plans cost ₹1 less than most yearly ones: that is how the sheet has it.
      expect(prices.year / 12).toBeLessThan(prices.month);
    }
    for (const need of ['ewb', 'einvoice'] as const) {
      const limits = PLANS.map((plan) => plan.limits[need] ?? Infinity);
      expect(limits).toEqual([...limits].sort((a, b) => a - b));
    }
  });
  it('the offer texts name the cheapest plan that has it', () => {
    expect(FROM_PRICE).toBe('₹49');
    expect(EWB_PLAN).toMatchObject({ name: 'Basic+', price: '₹149', count: 20 });
    expect(EINVOICE_PLAN).toMatchObject({ name: 'Standard', price: '₹299', count: 20 });
  });
  it('values read in words', () => {
    expect(planRupees(299_900)).toBe('₹2,999');
    expect(planValue(0, { need: 'ewb', monthly: true })).toBe('No');
    expect(planValue(20, { need: 'ewb', monthly: true })).toBe('20 a month');
    expect(planValue(300, { need: 'catalogue' })).toBe('300');
    expect(planValue(null, { need: 'catalogue' })).toBe('Unlimited');
    expect(planValue(null, { need: 'orders', monthly: true })).toBe('Yes');
  });
});

describe('what the plan allows in the web app', () => {
  it('the free trial stops at its numbers', () => {
    expect(planBlock(info(), 'ewb', NONE, 1, NOW)).toBeNull();
    expect(planBlock(info({ usage: { ewb: 5, einvoice: 0, orders: 0 } }), 'ewb', NONE, 1, NOW)?.title).toBe('All 5 e-way bills are used');
    const invoices = Array.from({ length: 20 }, () => invoice());
    expect(planBlock(info(), 'invoice', { ...NONE, invoices: invoices.slice(1) }, 1, NOW)).toBeNull();
    expect(planBlock(info(), 'invoice', { ...NONE, invoices }, 1, NOW)?.title).toBe('All 20 GST invoices are used');
  });
  it('drafts, purchases, challans and invoices from before the trial are not counted', () => {
    const invoices = [invoice(), invoice({ status: 'draft' }), invoice({ kind: 'purchase' }), invoice({ documentType: 'Delivery challan' }), invoice({ createdAt: at(-30) })];
    expect(planUsed(info(), 'invoice', { ...NONE, invoices }, NOW)).toBe(1);
  });
  it('after the end nothing new is made, but products up to the free number', () => {
    const over = info({ state: 'ended', endsAt: at(-1) });
    expect(planStateNow(info({ endsAt: at(-1) }), NOW)).toBe('ended');
    expect(planBlock(over, 'invoice', NONE, 1, NOW)?.title).toBe('Your free trial has ended');
    expect(productLimitNow(over, NOW)).toBe(50);
    expect(planBlock(over, 'product', { ...NONE, products: Array(49).fill({}) }, 1, NOW)).toBeNull();
    expect(planBlock(over, 'product', { ...NONE, products: Array(50).fill({}) }, 1, NOW)?.title).toBe('All 50 free products are used');
  });
  it('credits bought earlier still make bills, five each', () => {
    const over = info({ state: 'ended', endsAt: at(-1), oldCredits: 5 });
    expect(planBlock(over, 'ewb', NONE, 1, NOW)).toBeNull();
    expect(planBlock(over, 'ewb', NONE, 2, NOW)).not.toBeNull();
  });
  it('Basic has no e-way bills and names the plan that has', () => {
    const basic = info({ plan: planOf('basic'), state: 'active', source: 'play', period: 'month', renews: true });
    expect(planBlock(basic, 'ewb', NONE, 1, NOW)).toEqual({ title: 'E-way bills are not in your plan', message: 'You get it from the Basic+ plan.' });
    expect(planWithMore(info({ plan: planOf('basic_plus') }), 'ewb')?.id).toBe('pro');
  });
  it('what is left of a plan is worth days of the next one', () => {
    const basic = info({ plan: planOf('basic'), state: 'active', source: 'play', period: 'half', endsAt: at(60) });
    const credit = planCredit(basic, planOf('basic_plus'), 'month', NOW)!;
    expect(credit.left).toBe(60);
    // 60 days × (₹249 / 182.5 days) = ₹81.86, at ₹149 for 30.4 days = 17 days.
    expect(credit.paise).toBe(8186);
    expect(credit.days).toBe(17);
    expect(planCredit(info(), planOf('basic'), 'month', NOW)).toBeNull();
  });
  it('the dashboard banner says when it ends', () => {
    expect(planGlance(info(), NOW)).toMatchObject({ state: 'running', left: 22, startLabel: 'Start date', endLabel: 'End date' });
    expect(planGlance(info({ endsAt: at(5) }), NOW).state).toBe('ending');
    expect(planGlance(info({ plan: planOf('pro'), state: 'active', source: 'play', period: 'year', renews: true, endsAt: at(300) }), NOW)).toMatchObject({ startLabel: 'Purchase date', endLabel: 'Renews on' });
  });
});

it('a business type is saved as on the list, or as the user wrote it', () => {
  expect(cleanBusinessKind('  wholesale ', BUSINESS_TYPES)).toBe('Wholesale');
  expect(cleanBusinessKind('Pipe   trader', BUSINESS_TYPES)).toBe('Pipe trader');
  expect(cleanBusinessKind(undefined, BUSINESS_TYPES)).toBe('');
  expect(cleanBusinessKind('x'.repeat(80), BUSINESS_TYPES)).toHaveLength(MAX_BUSINESS_KIND);
});
