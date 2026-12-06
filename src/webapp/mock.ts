/**
 * DEVELOPMENT ONLY: sample answers for the web app when NEXT_PUBLIC_WEBAPP_MOCK=1, so the
 * signed-in pages can be looked at without a real account. api.ts and auth.tsx load this file
 * only when MOCK is true, and MOCK is always false in production builds (NODE_ENV=production).
 * Prices and costs below mirror the server's defaults for realism; the real app always reads them
 * from GET /config and GET /wallet.
 */
import { newInvoice, uid, type Business, type EwbRecord, type Invoice, type Party, type Product } from './shared/domain';
import type { AuthClient, AuthUser } from './shared/auth-types';
import type { RequestInit2, WalletEntry, WalletSummary, Notice, EwbCredential } from './api';

const KEY = 'ewayeasy-web-mock:user';
const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString();
const date = (offset: number) => day(offset).slice(0, 10);

const SELLER = { gstin: '24AAACS1234A1Z8', name: 'Sample Traders', address: '12 Market Yard, Rajkot', state: 'Gujarat', pincode: '360001' };
const SECOND = { gstin: '27AAACS1234A1Z2', name: 'Sample Traders (Mumbai)', address: '4 Dock Road, Mumbai', state: 'Maharashtra', pincode: '400001' };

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
    { gstin: SECOND.gstin, displayName: SECOND.name, state: SECOND.state, isDefault: false, name: SECOND.name, address: SECOND.address, pincode: SECOND.pincode },
  ],
  updatedAt: day(30),
};

const parties: Party[] = [
  { id: 'pa_1', name: 'Shree Ganesh Steel', gstin: '24AABCG1111B1ZP', address: 'GIDC Phase 2, Ahmedabad', state: 'Gujarat', pincode: '380025', phone: '9800000001', updatedAt: day(20) },
  { id: 'pa_2', name: 'Patel Hardware Mart', gstin: '27AABCP2222C1Z2', address: 'Lamington Road, Mumbai', state: 'Maharashtra', pincode: '400007', phone: '9800000002', updatedAt: day(12) },
  { id: 'pa_3', name: 'Om Industries', gstin: '24AABCO3333D1Z1', address: 'Aji GIDC, Rajkot', state: 'Gujarat', pincode: '360003', phone: '', updatedAt: day(5) },
];

const products: Product[] = [
  { id: 'pr_1', name: 'MS Round Bar 12mm', hsn: '7214', unit: 'Kgs', taxRate: 18, unitPricePaise: 6_250, updatedAt: day(25) },
  { id: 'pr_2', name: 'Brass Fittings Set', hsn: '7412', unit: 'Set', taxRate: 18, unitPricePaise: 145_000, updatedAt: day(15) },
  { id: 'pr_3', name: 'PVC Pipe 1 inch', hsn: '3917', unit: 'Nos', taxRate: 18, unitPricePaise: 32_000, updatedAt: day(4) },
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
  { id: 'w5', at: day(1), kind: 'generate', credits: -5, status: 'charged', label: 'E-way bill generated', ewbNumber: invoices[1]!.ewbNumber },
  { id: 'w4', at: day(3), kind: 'generate', credits: -5, status: 'charged', label: 'E-way bill generated', ewbNumber: invoices[2]!.ewbNumber },
  { id: 'w3', at: day(8), kind: 'topup', credits: 100, status: 'credited', label: 'Credits added (UPI)' },
  { id: 'w2', at: day(9), kind: 'generate', credits: -5, status: 'charged', label: 'E-way bill generated', ewbNumber: invoices[4]!.ewbNumber },
  { id: 'w1', at: day(30), kind: 'grant', credits: 25, status: 'credited', label: 'Welcome credits' },
];

const costs = { generate: 5, part_b: 5, consolidate: 5, cancel: 5, extend: 5, gst_verify: 1 };
const wallet: WalletSummary = {
  balance: 110,
  costs,
  counts: { generate: 3, part_b: 0, consolidate: 0, cancel: 0, extend: 0, gst_verify: 0 },
  creditsUsed: 15,
  ledger,
  ledgerMore: false,
  historyMonths: [],
  pricing: { creditPricePaise: 100, packs: [50, 100, 250, 500, 1000], min: 10, max: 100_000, payments: 'off', upi: { id: 'sample@upi', name: 'E-Way Easy' }, playBilling: null },
  gstLookups: { free: 10, used: 2 },
};

let notices: Notice[] = [
  { id: 'n1', at: day(1), kind: 'ewb', title: 'E-way bill generated', body: `EWB ${invoices[1]!.ewbNumber} for ${invoices[1]!.buyerName}.`, route: 'ewb', targetId: invoices[1]!.ewbId, read: false },
  { id: 'n2', at: day(8), kind: 'credits', title: '100 credits added', body: 'Your UPI payment was confirmed.', route: 'wallet', read: true },
];

let credentials: EwbCredential[] = [{ gstin: SELLER.gstin, username: 'SAMPLE@2020_API_ABC', updatedAt: day(29), status: 'verified', verifiedAt: day(29) }];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockRequest(path: string, init: RequestInit2): Promise<unknown> {
  await wait(150);
  const route = path.split('?')[0]!;
  const body = (init.body ?? {}) as Record<string, unknown>;
  switch (route) {
    case '/config':
      return { authMode: 'firebase', ewbProvider: { id: 'sample', label: 'Sample', sandbox: false }, gstProvider: null, billingMode: 'credits', pdfParser: 'none', gstinVerification: true, ewbCredentialsRequired: true, creditCosts: costs };
    case '/wallet':
      return wallet;
    case '/wallet/history':
      return { month: '', entries: [], more: false };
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
      return { ewbs: invoices.filter((item) => item.ewbId).map(ewbFor), full: true, serverTime: new Date().toISOString(), provider: null };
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
