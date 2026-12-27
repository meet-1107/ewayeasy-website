// THE one place for the offer the website advertises: a free trial, then a plan. The plans, their prices and
// limits are in src/lib/plans.ts; every page, CTA, FAQ and JSON-LD block that quotes the offer reads it from here.
//
// Facts set by the owner (26-27 Dec 2026): a new account gets 1 free month with the trial's limits, then takes a
// plan. Plans are bought in the Android app through Google Play, renew until cancelled there, and work in the web
// app too. Credits bought before the plans still work until they are used up. Nothing on the site may promise
// free invoices, a price per e-way bill or "no subscription" any more. The website's own tools, templates and
// invoice generator (no sign-in) stay free.
import { PLANS, TRIAL, planRupees } from './plans';

const cheapest = PLANS[0]!;
const firstWithEwb = PLANS.find((plan) => plan.limits.ewb !== 0)!;
const firstWithEinvoice = PLANS.find((plan) => plan.limits.einvoice !== 0)!;

/** "₹49": the lowest price for a month. */
export const FROM_PRICE = planRupees(cheapest.prices.month);
/** The cheapest plan with e-way bills, and the cheapest with e-invoices: name, monthly price, how many a month. */
export const EWB_PLAN = { name: firstWithEwb.name, price: planRupees(firstWithEwb.prices.month), count: firstWithEwb.limits.ewb as number };
export const EINVOICE_PLAN = { name: firstWithEinvoice.name, price: planRupees(firstWithEinvoice.prices.month), count: firstWithEinvoice.limits.einvoice as number };

/** Ready-made wording, so every page says it the same way. */
export const OFFER_TEXT = {
  /** "Free for 1 month" */
  trial: 'Free for 1 month',
  /** "20 GST invoices, 5 e-way bills and 5 e-invoices" */
  trialHas: `${TRIAL.limits.invoices} GST invoices, ${TRIAL.limits.ewb} e-way bills and ${TRIAL.limits.einvoice} e-invoices`,
  /** "Plans from ₹49 a month" */
  plansFrom: `Plans from ${FROM_PRICE} a month`,
  /** "E-way bills from ₹149 a month" */
  ewbFrom: `E-way bills from ${EWB_PLAN.price} a month`,
  invoices: 'Unlimited GST invoices in every paid plan',
  noCard: 'No payment details needed to start',
  /** Where a plan is bought, in one sentence. */
  buy: 'Plans are bought in the Android app through Google Play and work in the web app too, on the same account.',
  /** What happens without a plan. */
  after: 'When the free month or a plan ends, everything you saved stays: you can still see, print and share it.',
  /** Homepage trust line. */
  trustLine: ['Mobile & desktop', 'Free for 1 month', `Plans from ${FROM_PRICE} a month`],
  /** The short line under every sign-in button. */
  friction: `Free for 1 month, no payment details needed · Then plans from ${FROM_PRICE} a month`,
} as const;

/** The same offer in Hindi, for the /hi/ pages. */
export const OFFER_TEXT_HI = {
  friction: `1 महीना मुफ़्त, पेमेंट की जानकारी देने की ज़रूरत नहीं · फिर प्लान ${FROM_PRICE} महीने से`,
} as const;

/**
 * Figures confirmed by the owner on 12 Dec 2026 (Google Play listing and app records). Shown as plain text
 * only: never as review/rating markup (no aggregateRating in JSON-LD; Google does not allow ratings copied
 * from another site). Update the numbers here and every page follows.
 */
export const PROOF = { installs: '1,000+', rating: '4.7', invoices: '250+', ewayBills: '100+' } as const;

/** The short social-proof line under sign-in cards; empty = none shown anywhere. */
export const SOCIAL_PROOF: string = `${PROOF.installs} installs · Rated ${PROOF.rating}★ on Google Play`;
export const SOCIAL_PROOF_HI: string = SOCIAL_PROOF ? `${PROOF.installs} इंस्टॉल · Google Play पर ${PROOF.rating}★ रेटिंग` : '';

/** Longer line with usage figures (homepage, download page). */
export const PROOF_STATS = [
  `Rated ${PROOF.rating}★ on Google Play`,
  `${PROOF.installs} installs`,
  `${PROOF.invoices} GST invoices made`,
  `${PROOF.ewayBills} e-way bills generated`,
] as const;
