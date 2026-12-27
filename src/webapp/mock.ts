/**
 * DEVELOPMENT ONLY: sample answers for the web app when NEXT_PUBLIC_WEBAPP_MOCK=1, so the
 * signed-in pages can be looked at without a real account. api.ts and auth.tsx load this file
 * only when MOCK is true, and MOCK is always false in production builds (NODE_ENV=production).
 * Plans come from lib/plans.ts for realism; the real app always reads them from GET /plan. Add ?mockPlan= to an /app
 * address to see another plan: trial (default), full (the trial with everything used), standard, ended, credits.
 */
import { PLANS, TRIAL } from '@/lib/plans';
import { newInvoice, uid, type Business, type EwbRecord, type Invoice, type Party, type Product } from './shared/domain';
import type { AuthClient, AuthUser } from './shared/auth-types';
import type { PlanInfo } from './shared/plan';
import type { CreditPurchase, RequestInit2, WalletEntry, Notice, EwbCredential } from './api';

const KEY = 'ewayeasy-web-mock:user';
const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString();
const date = (offset: number) => day(offset).slice(0, 10);

const SELLER = { gstin: '24AAAZS1234A1ZX', name: 'Sample Traders', address: '12 Market Yard, Rajkot', state: 'Gujarat', pincode: '360001' };

const business: Business = {
  name: SELLER.name,
  gstin: SELLER.gstin,
  state: SELLER.state,
  address: SELLER.address,
  pincode: SELLER.pincode,
  phone: '9800000000',
  email: 'demo@example.com',
  timezone: 'Asia/Kolkata',
  defaultGstin: SELLER.gstin,
  gstRegistrations: [
    { gstin: SELLER.gstin, displayName: SELLER.name, state: SELLER.state, isDefault: true },
  ],
  updatedAt: day(30),
};

const parties: Party[] = [
  { id: 'pa_1', name: 'Shree Ganesh Steel', gstin: '24AABZG1111B1ZE', address: 'GIDC Phase 2, Ahmedabad', state: 'Gujarat', pincode: '380025', phone: '9800000001', updatedAt: day(20), verified: { legalName: 'Ramesh Kumar Patel', tradeName: 'Shree Ganesh Steel', status: 'Active', verifiedAt: day(20) } },
  { id: 'pa_2', name: 'Patel Hardware Mart', gstin: '27AABZP2222C1ZR', address: 'Lamington Road, Mumbai', state: 'Maharashtra', pincode: '400007', phone: '9800000002', updatedAt: day(12) },
  { id: 'pa_3', name: 'Om Industries', gstin: '24AABZO3333D1ZQ', address: 'Aji GIDC, Rajkot', state: 'Gujarat', pincode: '360003', phone: '', updatedAt: day(5) },
  { id: 'pa_4', name: 'Krishna Packaging', gstin: '29AABZK4444E1ZC', address: 'Peenya Industrial Area, Bengaluru', state: 'Karnataka', pincode: '560058', phone: '', updatedAt: day(3) },
  { id: 'pa_5', name: 'Mehta Electricals', gstin: '08AABZM5555F1Z6', address: 'Sitapura Industrial Area, Jaipur', state: 'Rajasthan', pincode: '302022', phone: '', updatedAt: day(2) },
];

const products: Product[] = [
  { id: 'pr_1', name: 'MS Round Bar 12mm', hsn: '7214', unit: 'Kgs', taxRate: 18, unitPricePaise: 6_250, updatedAt: day(25) },
  { id: 'pr_2', name: 'Brass Fittings Set', hsn: '7412', unit: 'Set', taxRate: 18, unitPricePaise: 145_000, updatedAt: day(15) },
  { id: 'pr_3', name: 'PVC Pipe 1 inch', hsn: '3917', unit: 'NOS', taxRate: 18, unitPricePaise: 32_000, updatedAt: day(4) },
  { id: 'pr_4', name: 'Ceiling Fan 48 inch', hsn: '8414', unit: 'NOS', taxRate: 18, unitPricePaise: 10_000, rateIncludesTax: true, updatedAt: day(3) },
];

function invoice(n: number, party: Party, product: Product, qty: number, offset: number, status: Invoice['status']): Invoice {
  const base = newInvoice();
  const inter = party.state !== SELLER.state;
  return {
    ...base,
    id: `inv_mock_${n}`,
    invoiceNumber: `INV/26-27/${String(n).padStart(3, '0')}`,
    invoiceDate: date(offset),
    sellerName: SELLER.name,
    sellerGstin: SELLER.gstin,
    sellerAddress: SELLER.address,
    sellerState: SELLER.state,
    sellerPincode: SELLER.pincode,
    buyerName: party.name,
    buyerGstin: party.gstin,
    buyerAddress: party.address,
    buyerState: party.state,
    buyerPincode: party.pincode,
    placeOfSupply: party.state,
    supplyType: inter ? 'inter' : 'intra',
    lines: [{ id: uid('l'), description: product.name, hsn: product.hsn, quantity: String(qty), unit: product.unit, unitPricePaise: product.unitPricePaise, taxablePaise: qty * product.unitPricePaise, taxRate: product.taxRate }],
    vehicleNumber: 'GJ03AB1234',
    distanceKm: inter ? '780' : '215',
    status,
    ...(status === 'ewb_generated' ? { ewbId: `ewb_mock_${n}`, ewbNumber: `3710${String(10_000_000 + n)}` } : {}),
    createdAt: day(offset),
    updatedAt: day(offset),
  };
}

const invoices: Invoice[] = [
  invoice(10, parties[3]!, products[2]!, 120, 0, 'ready'),
  invoice(9, parties[4]!, products[1]!, 30, 0, 'ready'),
  invoice(8, parties[1]!, products[0]!, 1500, 0, 'ready'),
  invoice(7, parties[0]!, products[0]!, 1200, 0, 'ready'),
  invoice(6, parties[1]!, products[1]!, 8, 1, 'ewb_generated'),
  invoice(5, parties[2]!, products[2]!, 40, 3, 'ewb_generated'),
  invoice(4, parties[0]!, products[2]!, 25, 6, 'draft'),
  invoice(3, parties[1]!, products[0]!, 900, 9, 'ewb_generated'),
];

function ewbFor(inv: Invoice): EwbRecord {
  const total = inv.lines.reduce((sum, line) => sum + line.taxablePaise, 0);
  return {
    id: inv.ewbId!,
    invoiceId: inv.id,
    invoiceNumber: inv.invoiceNumber,
    invoiceDate: inv.invoiceDate,
    provider: 'sample',
    providerBillId: inv.ewbNumber!,
    ewbNumber: inv.ewbNumber!,
    status: 'active',
    generatedAt: inv.updatedAt,
    validUntil: new Date(Date.parse(inv.updatedAt) + 2 * 86_400_000).toISOString(),
    validityDays: 2,
    lastVerifiedAt: inv.updatedAt,
    verificationSource: 'sample',
    sellerName: inv.sellerName,
    sellerGstin: inv.sellerGstin,
    buyerName: inv.buyerName,
    buyerGstin: inv.buyerGstin,
    fromState: inv.sellerState,
    toState: inv.buyerState,
    totals: { taxable: total, tax: Math.round(total * 0.18), total: Math.round(total * 1.18) },
    lines: inv.lines.map((line) => ({ description: line.description, hsn: line.hsn, quantity: line.quantity, unit: line.unit, taxablePaise: line.taxablePaise, taxRate: line.taxRate })),
    transport: { transporterName: '', transporterId: '', vehicleNumber: inv.vehicleNumber, mode: 'Road', distanceKm: inv.distanceKm },
    history: [{ at: inv.updatedAt, action: 'Generated', detail: 'Sample bill' }],
    extensionCount: 0,
  };
}

const ledger: WalletEntry[] = [
  { id: 'w5', at: day(1), kind: 'generate', credits: -5, status: 'charged', label: 'E-way bill generated', ewbNumber: invoices[4]!.ewbNumber },
  { id: 'w4', at: day(3), kind: 'generate', credits: -5, status: 'charged', label: 'E-way bill generated', ewbNumber: invoices[5]!.ewbNumber },
  { id: 'w3', at: day(8), kind: 'topup', credits: 250, status: 'credited', label: 'Credits added (UPI)' },
  { id: 'w2', at: day(9), kind: 'generate', credits: -5, status: 'charged', label: 'E-way bill generated', ewbNumber: invoices[7]!.ewbNumber },
  { id: 'w1', at: day(30), kind: 'grant', credits: 5, status: 'credited', label: 'Welcome credits' },
];

const PLAN_KEY = 'ewayeasy-web-mock:plan';
const planCase = () => {
  const asked = new URLSearchParams(window.location.search).get('mockPlan');
  if (asked) sessionStorage.setItem(PLAN_KEY, asked);
  return sessionStorage.getItem(PLAN_KEY) ?? 'trial';
};
/** The bills made in this tab, on top of the sample ones: what a sample plan has used. */
const billsMade = () => generatedEwbs().filter((item) => item.history.some((entry) => entry.action === 'Generated' && entry.detail !== 'Sample bill')).length;
const ahead = (days: number) => day(-days);
function samplePlan(): PlanInfo {
  const which = planCase();
  const month = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 7);
  const base = {
    renews: false, playProduct: null, paymentProblem: false, period: null, source: null, history: [], oldCredits: 0,
    usage: { ewb: billsMade(), einvoice: 0, orders: 0 }, usagePeriod: 'trial',
    trial: { startedAt: day(8), endsAt: ahead(22), had: { parties: 0, products: 0 } },
    sales: 'play' as const, trialPlan: TRIAL, plans: PLANS, playBasePlans: { month: 'monthly', half: 'six-months', year: 'yearly' },
  };
  const standard = PLANS.find((item) => item.id === 'standard')!;
  if (which === 'standard') return { ...base, plan: standard, state: 'active', startedAt: day(12), endsAt: ahead(353), period: 'year', source: 'play', renews: true, playProduct: 'plan_standard', usage: { ...base.usage, ewb: 11 + billsMade() }, usagePeriod: month };
  if (which === 'ended') return { ...base, plan: standard, state: 'ended', startedAt: day(40), endsAt: day(9), period: 'month', source: 'play', trial: { ...base.trial, startedAt: day(70), endsAt: day(40) }, usagePeriod: month };
  if (which === 'credits') return { ...base, plan: TRIAL, state: 'ended', startedAt: day(40), endsAt: day(9), oldCredits: 40 - 5 * billsMade() };
  if (which === 'full') return { ...base, plan: { ...TRIAL, limits: { ...TRIAL.limits, invoices: 6, parties: 5, products: 4 } }, state: 'trial', startedAt: day(8), endsAt: ahead(22), usage: { ewb: 5, einvoice: 2, orders: 1 } };
  return { ...base, plan: TRIAL, state: 'trial', startedAt: day(8), endsAt: ahead(22) };
}
const payments = (): CreditPurchase[] => {
  const which = planCase();
  const bought = which === 'standard' || which === 'ended';
  return [
    ...(bought ? [{ id: 'pl_1', provider: 'play' as const, credits: 0, amountPaise: which === 'standard' ? 299_900 : 29_900, status: 'paid' as const, createdAt: day(which === 'standard' ? 12 : 40), paidAt: day(which === 'standard' ? 12 : 40), invoiceNumber: 'EWE/2026-27/0042', paymentId: 'GPA.0000-0000-0000-00000', plan: { id: 'standard', name: 'Standard', period: which === 'standard' ? 'year' as const : 'month' as const, from: day(which === 'standard' ? 12 : 40), to: which === 'standard' ? ahead(353) : day(9) } }] : []),
    ...(which === 'credits' ? [{ id: 'upi_412345678901', provider: 'upi' as const, credits: 250, amountPaise: 25_000, status: 'paid' as const, createdAt: day(60), paidAt: day(60), invoiceNumber: 'EWE/2026-27/0009', utr: '412345678901' }] : []),
  ];
};

let notices: Notice[] = [
  { id: 'n1', at: day(1), kind: 'ewb', title: 'E-way bill generated', body: `EWB ${invoices[4]!.ewbNumber} for ${invoices[4]!.buyerName}.`, route: 'ewb', targetId: invoices[4]!.ewbId, read: false },
  { id: 'n2', at: day(8), kind: 'payment', title: 'Your free trial has started', body: 'Use everything for 1 month, then choose a plan.', route: 'wallet', read: true },
];

let supportMessages: import('./api').SupportMessage[] = [];
let cewbs: import('./api').CewbRecord[] = [];
let credentials: EwbCredential[] = [{ gstin: SELLER.gstin, username: 'SAMPLE@2020_API_ABC', updatedAt: day(29), status: 'verified', verifiedAt: day(29) }];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Bills "generated" in this browser tab (sample numbers), kept for the session like the server would keep them. */
const GENERATED_KEY = 'ewayeasy-web-mock:ewbs';
function generatedEwbs(): EwbRecord[] {
  try { return JSON.parse(sessionStorage.getItem(GENERATED_KEY) ?? '[]') as EwbRecord[]; } catch { return []; }
}
function saveGenerated(list: EwbRecord[]) {
  try { sessionStorage.setItem(GENERATED_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
function allEwbs() {
  const extra = generatedEwbs();
  return [...extra, ...invoices.filter((item) => item.ewbId).map(ewbFor).filter((item) => !extra.some((other) => other.id === item.id))];
}

async function fail(message: string, status: number, code: string, extra: Record<string, unknown> = {}): Promise<never> {
  const { ApiError } = await import('./api');
  throw new ApiError(message, status, code, { error: code, message, ...extra });
}

type MockPlace = { name: string; gstin: string; address: string; state: string; pincode: string };
type MockInput = { invoiceId: string; invoiceNumber: string; invoiceDate: string; documentType: string; seller: MockPlace; buyer: MockPlace; dispatch?: Omit<MockPlace, 'name' | 'gstin'>; shipTo?: Omit<MockPlace, 'name' | 'gstin'>; lines: EwbRecord['lines']; transport: EwbRecord['transport'] & { vehicleType?: string }; totals: EwbRecord['totals'] };

async function mockGenerate(body: Record<string, unknown>) {
  const input = body.input as MockInput;
  const key = String(body.idempotencyKey ?? '');
  const existing = generatedEwbs().find((item) => item.history.some((entry) => entry.detail === key));
  if (existing) return { ewb: existing, replay: true };
  const plan = samplePlan();
  if (plan.oldCredits < 5) {
    if (plan.state === 'ended') await fail('Choose a plan to make new e-way bills.', 402, 'plan_ended');
    if (plan.usage.ewb >= (plan.plan.limits.ewb ?? Infinity)) await fail(`All ${plan.plan.limits.ewb} e-way bills of your plan are used.`, 402, 'plan_limit');
  }
  const now = new Date();
  const km = Number(input.transport.distanceKm) || 1;
  const days = Math.max(1, Math.ceil(km / (input.transport.vehicleType === 'odc' ? 20 : 200)));
  const partB = input.transport.mode === 'Road' && !input.transport.vehicleNumber;
  const lastPart = (address: string, state: string) => address.split(',').pop()?.trim() || state;
  const from = input.dispatch ?? input.seller;
  const to = input.shipTo ?? input.buyer;
  const ewbNumber = `38${String(Math.floor(Math.random() * 1e10)).padStart(10, '0')}`;
  const ewb: EwbRecord = {
    id: uid('ewb_'),
    invoiceId: input.invoiceId,
    invoiceNumber: input.invoiceNumber,
    invoiceDate: input.invoiceDate,
    provider: 'sample',
    providerBillId: ewbNumber,
    ewbNumber,
    status: partB ? 'part_b_pending' : 'active',
    generatedAt: now.toISOString(),
    validUntil: new Date(now.getTime() + days * 86_400_000).toISOString(),
    validityDays: days,
    lastVerifiedAt: now.toISOString(),
    verificationSource: 'sample',
    sellerName: input.seller.name,
    sellerGstin: input.seller.gstin,
    buyerName: input.buyer.name,
    buyerGstin: input.buyer.gstin,
    fromState: from.state,
    toState: to.state,
    totals: input.totals,
    lines: input.lines,
    transport: { transporterName: input.transport.transporterName, transporterId: input.transport.transporterId, vehicleNumber: input.transport.vehicleNumber, mode: input.transport.mode, distanceKm: input.transport.distanceKm, docNumber: input.transport.docNumber, docDate: input.transport.docDate },
    history: [{ at: now.toISOString(), action: 'Generated', detail: key }],
    extensionCount: 0,
    documentType: input.documentType,
    dispatch: { place: lastPart(from.address, from.state), state: from.state, pincode: from.pincode },
    delivery: { place: lastPart(to.address, to.state), state: to.state, pincode: to.pincode },
    nicDistanceKm: km,
  };
  saveGenerated([ewb, ...generatedEwbs()]);
  return { ewb };
}

async function mockAction(id: string, body: Record<string, unknown>) {
  const current = allEwbs().find((item) => item.id === id);
  if (!current) return fail('This e-way bill is not in your workspace.', 404, 'not_found');
  if (current.status === 'cancelled') return fail('This bill is cancelled; no further changes are allowed.', 409, 'cancelled');
  const action = String(body.action);
  const at = new Date().toISOString();
  let next: EwbRecord = { ...current, lastVerifiedAt: at };
  if (action === 'cancel') next = { ...next, status: 'cancelled', cancelledAt: at, cancelReason: String(body.reason), history: [...current.history, { at, action: 'Cancelled', detail: String(body.reason) }] };
  else if (action === 'update_vehicle') next = { ...next, status: 'active', transport: { ...current.transport, vehicleNumber: String(body.vehicleNumber).toUpperCase() }, history: [...current.history, { at, action: 'Vehicle updated', detail: `${current.transport.vehicleNumber || 'None'} → ${String(body.vehicleNumber).toUpperCase()} · ${String(body.reason)}` }] };
  else if (action === 'extend') {
    const days = Math.max(1, Math.ceil(Number(body.remainingKm) / 200));
    next = { ...next, validUntil: new Date(Date.parse(current.validUntil) + days * 86_400_000).toISOString(), extensionCount: current.extensionCount + 1, history: [...current.history, { at, action: 'Extended', detail: `${String(body.reason)} · ${String(body.remainingKm)} km` }] };
  }
  saveGenerated([next, ...generatedEwbs().filter((item) => item.id !== id)]);
  return { ewb: next };
}

export async function mockRequest(path: string, init: RequestInit2): Promise<unknown> {
  await wait(150);
  const route = path.split('?')[0]!;
  const query = new URLSearchParams(path.split('?')[1] ?? '');
  const body = (init.body ?? {}) as Record<string, unknown>;
  const actionMatch = /^\/ewb\/([^/]+)\/actions$/.exec(route);
  if (actionMatch) return mockAction(decodeURIComponent(actionMatch[1]!), body);
  const billMatch = /^\/wallet\/invoices\/([^/]+)(\/email)?$/.exec(route);
  if (billMatch) {
    const item = payments().find((payment) => payment.id === decodeURIComponent(billMatch[1]!));
    if (!item) return fail('This invoice was not found.', 404, 'not_found');
    if (billMatch[2]) return { emailedTo: 'sample@example.com', emailedAt: new Date().toISOString() };
    return { invoice: { number: item.invoiceNumber }, html: `<!doctype html><title>${item.invoiceNumber}</title><h1>Sample invoice ${item.invoiceNumber}</h1><p>Sample data: no payment was made.</p>` };
  }
  const oneMatch = /^\/ewb\/([^/]+)$/.exec(route);
  if (oneMatch && !['validate', 'generate'].includes(oneMatch[1]!)) {
    const found = allEwbs().find((item) => item.id === decodeURIComponent(oneMatch[1]!));
    return found ? { ewb: found } : fail('This e-way bill is not in your workspace.', 404, 'not_found');
  }
  switch (route) {
    case '/ewb/validate':
      return { issues: [], warnings: [], provider: { id: 'sample', label: 'Sample', sandbox: false } };
    case '/ewb/generate':
      return mockGenerate(body);
    case '/distance': {
      const gap = Math.abs(Number(query.get('from')) - Number(query.get('to')));
      return { from: query.get('from'), to: query.get('to'), km: 12 + (Math.round(gap / 40) % 1800), cached: true };
    }
    case '/wallet/invoices':
      return { invoices: payments().map((item) => ({ id: item.id, purchaseId: item.id, number: item.invoiceNumber, credits: item.credits, amountPaise: item.amountPaise, plan: item.plan })), payments: payments() };
    case '/config':
      return { authMode: 'firebase', ewbProvider: { id: 'sample', label: 'Sample', sandbox: false }, gstProvider: null, billingMode: 'plans', pdfParser: 'none', gstinVerification: true, ewbCredentialsRequired: true };
    case '/plan':
      return samplePlan();
    case '/wallet/history':
      return { month: '', entries: query.get('before') ? [] : ledger, more: false };
    case '/sync':
      return body.since
        ? { serverTime: new Date().toISOString(), changes: {} }
        : {
            serverTime: new Date().toISOString(),
            changes: {
              business: [{ id: 'profile', updatedAt: business.updatedAt!, data: business }],
              invoices: invoices.map((item) => ({ id: item.id, updatedAt: item.updatedAt, data: item })),
              parties: parties.map((item) => ({ id: item.id, updatedAt: item.updatedAt, data: item })),
              products: products.map((item) => ({ id: item.id, updatedAt: item.updatedAt, data: item })),
            },
          };
    case '/ewb':
      return { ewbs: allEwbs(), full: true, serverTime: new Date().toISOString(), provider: null };
    case '/ewb-credentials':
      if (init.method === 'PUT') {
        const username = String(body.username ?? '');
        if (!/_API_/i.test(username) || /WRONG/i.test(username)) {
          throw Object.assign(new (await import('./api')).ApiError('The portal did not accept this login.', 400, 'credentials_invalid', { portal: 'Invalid login credentials (108)', hints: [] }));
        }
        const credential: EwbCredential = { gstin: String(body.gstin), username, updatedAt: new Date().toISOString(), status: 'verified', verifiedAt: new Date().toISOString() };
        credentials = [credential, ...credentials.filter((item) => item.gstin !== credential.gstin)];
        return { credential, checked: true, message: 'Verified.' };
      }
      return { credentials, required: true, canStore: true, provider: 'live' };
    case '/ewb-consolidated':
      if (init.method === 'POST' || body.ewbIds) {
        const ids = (body.ewbIds as string[] | undefined) ?? [];
        const numbers = [...allEwbs().filter((item) => ids.includes(item.id)).map((item) => item.ewbNumber), ...((body.otherEwbNumbers as string[] | undefined) ?? [])];
        const cewb = { id: `cewb_${Date.now()}`, cewbNumber: String(Date.now()).slice(-10), provider: 'sample', ewbIds: ids, ewbNumbers: numbers, gstin: String(body.gstin ?? ''), vehicleNumber: String(body.vehicleNumber ?? ''), fromPlace: String(body.fromPlace ?? ''), fromState: String(body.fromState ?? ''), transMode: String(body.transMode ?? 'Road'), generatedAt: new Date().toISOString() };
        cewbs = [cewb, ...cewbs];
        return { cewb };
      }
      return { cewbs };
    case '/support':
      return { messages: supportMessages, status: supportMessages.length ? 'open' : null, unread: 0, topics: [{ value: 'ewb_login', label: 'API login' }, { value: 'payment', label: 'Payment' }, { value: 'credits', label: 'Plan' }, { value: 'ewb_generate', label: 'E-way bill' }, { value: 'other', label: 'Other' }] };
    case '/support/messages':
      supportMessages = [...supportMessages, { id: 'm' + Date.now(), at: new Date().toISOString(), from: 'user', text: String(body.text) }, { id: 'b' + Date.now(), at: new Date().toISOString(), from: 'bot', text: 'Thanks! Our team will reply here soon.' }];
      return { messages: supportMessages, status: 'open', unread: 0, topics: [] };
    case '/notifications':
      return { notices, unread: notices.filter((item) => !item.read).length };
    case '/notifications/read':
      notices = notices.map((item) => ({ ...item, read: true }));
      return { notices, unread: 0 };
    case '/auth/email-otp/login/send':
      return { message: 'Code sent.', resendInSeconds: 60 };
    case '/auth/email-otp/login/verify':
      sessionStorage.setItem(KEY, String(body.email));
      return { customToken: 'mock-token' };
    case '/auth/sessions/revoke-all':
      return { ok: true };
    case '/account/delete-request':
      return { ok: true, requestedAt: new Date().toISOString() };
    case '/gstin/verify':
      return { gstin: { gstin: body.gstin, legalName: 'SAMPLE LEGAL NAME', tradeName: 'Sample Business', status: 'Active', taxpayerType: 'Regular', registrationDate: null, cancellationDate: null, stateCode: String(body.gstin).slice(0, 2), state: 'Gujarat', address: '1 Sample Street, Rajkot', city: 'Rajkot', pincode: '360001', blockStatus: null, verifiedAt: new Date().toISOString() }, cached: true };
    default:
      return {};
  }
}

/** A pretend Firebase: any e-mail and password signs in (kept for this browser tab). */
export function mockAuthClient(): AuthClient {
  const listeners = new Set<(user: AuthUser | null) => void>();
  const make = (email: string): AuthUser => ({ uid: 'mockuser0000001', email, displayName: 'Demo User', verified: true, getIdToken: async () => 'mock-token' });
  const current = () => {
    const email = sessionStorage.getItem(KEY);
    return email ? make(email) : null;
  };
  const emit = () => listeners.forEach((listener) => listener(current()));
  return {
    onChange(listener) {
      listeners.add(listener);
      setTimeout(() => listener(current()), 50);
      return () => listeners.delete(listener);
    },
    async signInWithGoogle() {
      sessionStorage.setItem(KEY, 'demo@example.com');
      emit();
      return true;
    },
    async signInWithEmail(email) {
      sessionStorage.setItem(KEY, email);
      emit();
    },
    async createVerifiedAccount() {},
    async resetPassword() {},
    async signOut() {
      sessionStorage.removeItem(KEY);
      emit();
    },
  };
}
