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

/** The same offer in Hindi, for the /hi/ pages. */
export const OFFER_TEXT_HI = {
  friction: `मुफ़्त शुरुआत · इनवॉइस मुफ़्त · हर सफल ई-वे बिल पर सिर्फ़ ₹${rupeesPerBill} · मोबाइल नंबर की ज़रूरत नहीं`,
} as const;

export const RUPEES_PER_EWAY_BILL = rupeesPerBill;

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
