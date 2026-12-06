// THE one place for the offer the website advertises. Change a number here and every page,
// CTA, FAQ and JSON-LD block that quotes it follows (pricing.ts reads the credit numbers from here).
//
// The live rupee price comes from the server and cannot be read by these static pages, so the site
// states the credit rule: an e-way bill costs CREDITS_PER_EWAY_BILL credits, 1 credit = ₹RUPEES_PER_CREDIT.
// Facts confirmed by the owner (6 Dec 2026): credits are taken only when the e-way bill is generated,
// invoices are free, there is no subscription, and new accounts get FREE_CREDITS_AFTER_API_LOGIN
// credits once the e-way bill API login is verified. No mobile number is needed to sign up
// (Google or e-mail sign-in; the phone field in business setup is optional).

export const OFFER = {
  creditsPerEwayBill: 5,
  rupeesPerCredit: 1,
  freeCreditsAfterApiLogin: 5,
  invoicesFree: true,
  subscription: false,
  mobileNumberNeeded: false,
} as const;

const rupeesPerBill = OFFER.creditsPerEwayBill * OFFER.rupeesPerCredit;

/** Ready-made wording, so every page says it the same way. */
export const OFFER_TEXT = {
  /** "₹5 per successfully generated e-way bill (1 credit = ₹1)" */
  perBillLong: `₹${rupeesPerBill} per successfully generated e-way bill (1 credit = ₹${OFFER.rupeesPerCredit})`,
  /** "₹5 per successful e-way bill" */
  perBill: `₹${rupeesPerBill} per successful e-way bill`,
  /** "5 credits" */
  credits: `${OFFER.creditsPerEwayBill} credits`,
  invoices: 'Invoices free',
  noSubscription: 'No subscription',
  noMobile: 'No mobile number needed',
  /** "5 free credits after your API login is verified" */
  freeCredits: `${OFFER.freeCreditsAfterApiLogin} free credits after your API login is verified`,
  /** Homepage trust line. */
  trustLine: ['Mobile & desktop', `₹${rupeesPerBill} per successful e-way bill`, 'Invoices free', 'No subscription', 'No mobile number needed'],
  /** The short line under every sign-in button. */
  friction: `Free to start · Invoices free · ₹${rupeesPerBill} only per successful e-way bill · No mobile number needed`,
} as const;

export const RUPEES_PER_EWAY_BILL = rupeesPerBill;

/**
 * The only social-proof line the site may show. Owner-approved (6 Dec 2026), from a read-only count of
 * production accounts: 271 have a business profile, rounded DOWN to 250+. No ratings, review quotes,
 * logos or bigger numbers. Re-check the count before raising it.
 */
export const SOCIAL_PROOF = '250+ businesses use E-Way Easy';
