/**
 * API client for EwayEasy on the web. Same endpoints and types as the Android app's
 * lib/api.ts (ewb-vendor-app), so both read and write the same account. Differences:
 * - every request sends `x-client: web`; plans are bought in the Android app (Google Play), not here;
 * - the base URL is the production API unless NEXT_PUBLIC_API_URL overrides it;
 * - development only: NEXT_PUBLIC_WEBAPP_MOCK=1 answers from ./mock with sample data.
 *   The flag is ignored in production builds (NODE_ENV=production), so it can never ship.
 */
import type { Confidence, EwbRecord, GstSnapshot } from './shared/domain';
import type { PlanInfo, PlanPeriod } from './shared/plan';

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://ewb---generator.web.app').replace(/\/$/, '');

/** Sample data instead of the server, for looking at signed-in pages in development. Never true in production builds. */
export const MOCK = process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_WEBAPP_MOCK === '1';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly body: Record<string, unknown> = {},
  ) {
    super(message);
  }
  get offline() {
    return this.status === 0;
  }
}

type Identity = { workspaceId: string | null; getToken: (() => Promise<string | null>) | null };
let identity: Identity = { workspaceId: null, getToken: null };

export function setApiIdentity(next: Identity) {
  identity = next;
}

export type RequestInit2 = { method?: string; body?: unknown; timeoutMs?: number; idToken?: string };

async function request<T>(path: string, init: RequestInit2 = {}): Promise<T> {
  // Written out (not MOCK) so the production build drops this branch and never ships ./mock.
  if (process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_WEBAPP_MOCK === '1') {
    const { mockRequest } = await import('./mock');
    return mockRequest(path, init) as Promise<T>;
  }
  const headers: Record<string, string> = { Accept: 'application/json', 'x-client': 'web' };
  if (init.body !== undefined) headers['Content-Type'] = 'application/json';
  if (identity.workspaceId) headers['x-workspace-id'] = identity.workspaceId;
  // An explicit token (registration finalize) wins over the signed-in session's token.
  const token = init.idToken ?? (identity.getToken ? await identity.getToken().catch(() => null) : null);
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), init.timeoutMs ?? 20_000);
  let response: Response;
  let text: string;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      method: init.method ?? (init.body !== undefined ? 'POST' : 'GET'),
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
    });
    // Reading the body is inside the time limit too: a connection that stalls mid-answer must not hang.
    text = await response.text();
  } catch (error) {
    const aborted = (error as Error).name === 'AbortError';
    throw new ApiError(aborted ? 'The server took too long to respond.' : 'You appear to be offline, or the service is unreachable.', 0, aborted ? 'timeout' : 'offline');
  } finally {
    clearTimeout(timer);
  }
  let json: Record<string, unknown> = {};
  let parsed = true;
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    parsed = false;
  }
  // A Wi-Fi sign-in page or a proxy can answer 200 with a web page: that is not our answer.
  if (response.ok && (!parsed || typeof json !== 'object' || json === null)) {
    throw new ApiError('The internet connection returned a web page instead of the app data. Finish signing in to the Wi-Fi, then try again.', response.status, 'bad_response');
  }
  if (!response.ok) {
    throw new ApiError(typeof json.message === 'string' ? json.message : `Request failed (${response.status}).`, response.status, typeof json.error === 'string' ? json.error : 'error', json);
  }
  return json as T;
}

export type ProviderInfo = { id: string; label: string; sandbox: boolean } | null;
/** What credits, sold before plans, were used for. */
export type WalletAction = 'generate' | 'part_b' | 'consolidate' | 'cancel' | 'extend' | 'gst_verify' | 'einvoice';
export type ServiceConfig = {
  authMode: string;
  /** "Video tutorial" link (Help & data); null until one is set on the server. */
  tutorialVideoUrl?: string | null;
  ewbProvider: ProviderInfo;
  gstProvider: ProviderInfo;
  billingMode: string;
  pdfParser: string;
  gstinVerification?: boolean;
  emailOtp?: boolean;
  ewbCredentialsRequired?: boolean;
  /** The server can look up road distances between PIN codes. */
  distanceLookup?: boolean;
  /** Android version codes: below `minVersionCode` the app must update; below `latestVersionCode` it is offered (0 = off). */
  androidUpdate?: { minVersionCode: number; latestVersionCode: number; message: string; storeUrl: string };
};
/** Registered details for a GSTIN, from the server's verified-GSTIN registry. */
export type VerifiedGstin = {
  gstin: string;
  legalName: string;
  tradeName: string;
  status: string;
  taxpayerType: string;
  registrationDate: string | null;
  cancellationDate: string | null;
  stateCode: string;
  state: string;
  address: string;
  city: string;
  pincode: string;
  blockStatus: string | null;
  verifiedAt: string;
  /** When the status (Active / Cancelled) was last confirmed with the GST network. */
  statusCheckedAt?: string;
};
export type WalletEntry = {
  id: string;
  at: string;
  kind: WalletAction | 'grant' | 'topup';
  credits: number;
  status: 'charged' | 'refunded' | 'credited';
  label: string;
  ewbNumber?: string;
  note?: string;
};
/** A payment: for a subscription plan (`plan`), or for credits, which were sold before plans. */
export type CreditPurchase = { plan?: PaidPlan; id: string; provider: 'razorpay' | 'sandbox' | 'upi' | 'play'; credits: number; amountPaise: number; status: 'created' | 'paid' | 'expired' | 'cancelled'; shortUrl?: string; createdAt: string; paidAt?: string; paymentId?: string; invoiceNumber?: string; /** 12-digit UPI reference the user sent for a UPI payment. */ utr?: string };
/** The plan a payment was for, and the days it paid for. */
export type PaidPlan = { id: string; name: string; period: PlanPeriod; from?: string; to?: string };
/** Invoice for a payment, numbered per financial year (EWE/2026-27/0001). `credits` is 0 when it was for a plan. */
export type BillingInvoice = {
  number: string; purchaseId: string; issuedAt: string; paidAt: string; paymentId: string | null; provider: 'razorpay' | 'sandbox' | 'upi' | 'play';
  credits: number; amountPaise: number; ratePaise: number;
  plan?: PaidPlan;
  buyer: { name: string; gstin: string; address: string; state: string; pincode: string; email: string; phone: string };
  emailedTo?: string; emailedAt?: string;
};
export type CewbRecord = {
  id: string;
  cewbNumber: string;
  provider: string;
  ewbIds: string[];
  ewbNumbers: string[];
  otherEwbNumbers?: string[];
  gstin?: string;
  vehicleNumber: string;
  fromPlace: string;
  fromState: string;
  transMode: string;
  transDocNo?: string;
  transDocDate?: string;
  generatedAt: string;
};
/** `status`: what the portal last said (verified / saved unchecked / refused by a bill); null on older logins. */
export type EwbCredential = { gstin: string; username: string; updatedAt: string; status?: 'verified' | 'unchecked' | 'refused' | null; verifiedAt?: string | null };
type Movement = { fromPlace?: string; fromState?: string };
export type ProviderIssue = { field: string; section: 'seller' | 'buyer' | 'invoice' | 'items' | 'transport'; message: string };
type Candidate<T = string> = { value: T; confidence: Confidence };
export type ExtractedInvoice = {
  invoiceNumber?: Candidate; invoiceDate?: Candidate;
  sellerName?: Candidate; sellerGstin?: Candidate; sellerState?: Candidate; sellerPincode?: Candidate;
  buyerName?: Candidate; buyerGstin?: Candidate; buyerState?: Candidate; buyerPincode?: Candidate;
  totalPaise?: Candidate<number>; taxablePaise?: Candidate<number>;
  lines: { description: string; hsn: string; quantity: string; unit?: string; unitPricePaise?: number; taxablePaise: number; taxRate: number; confidence: Confidence }[];
  pageCount: number;
};
export type SyncEnvelope = { id: string; updatedAt: string; deleted?: boolean; data?: unknown };

/** A notification under the bell; a tap opens the subscription or the e-way bill (targetId). */
export type Notice = { id: string; at: string; kind: 'credits' | 'payment' | 'ewb' | 'support' | 'reminder' | 'order'; title: string; body: string; route: import('./shared/push-types').NoticeRoute; targetId?: string; read: boolean };
export type NoticeList = { notices: Notice[]; unread: number };
/** The support chat: the user's messages, the assistant's instant answers and the team's replies. */
export type SupportMessage = { id: string; at: string; from: 'user' | 'bot' | 'admin'; text: string; guide?: 'ewb_login' };
export type SupportTopic = 'ewb_login' | 'payment' | 'credits' | 'ewb_generate' | 'other';
export type SupportChat = { messages: SupportMessage[]; status: 'open' | 'replied' | 'closed' | null; unread: number; topics: { value: SupportTopic; label: string }[] };

export const api = {
  /** `seen`: the chat is on screen, so the team's replies count as read. */
  supportChat: (seen = false) => request<SupportChat>(`/support${seen ? '?seen=1' : ''}`, { timeoutMs: 15_000 }),
  sendSupportMessage: (text: string, topic?: SupportTopic) => request<SupportChat>('/support/messages', { body: { text, ...(topic ? { topic } : {}) }, timeoutMs: 20_000 }),
  notifications: () => request<NoticeList>('/notifications', { timeoutMs: 15_000 }),
  /** Without ids, every notification. */
  markNoticesRead: (ids?: string[]) => request<NoticeList>('/notifications/read', { body: ids ? { ids } : {}, timeoutMs: 15_000 }),
  /** Without ids, every notification. */
  deleteNotices: (ids?: string[]) => request<NoticeList>('/notifications/delete', { body: ids ? { ids } : {}, timeoutMs: 15_000 }),
  savePushToken: (token: string, platform: 'android' | 'ios' | 'web') => request<{ ok: true }>('/push-token', { body: { token, platform }, timeoutMs: 15_000 }),
  removePushToken: (token: string) => request<{ ok: true }>('/push-token/remove', { body: { token }, timeoutMs: 10_000 }),
  health: () => request<{ status: string }>('/healthz', { timeoutMs: 6000 }),
  config: () => request<ServiceConfig>('/config', { timeoutMs: 8000 }),
  /** Whether this account accepted the current Terms & Privacy Policy. */
  consent: () => request<{ version: string; accepted: { version: string; acceptedAt: string } | null; required: boolean }>('/consent', { timeoutMs: 15_000 }),
  acceptConsent: (version: string, method: 'signup' | 'google' | 'prompt') => request<{ version: string; acceptedAt: string }>('/consent', { body: { version, method }, timeoutMs: 15_000 }),
  validateEwb: (input: unknown) => request<{ issues: ProviderIssue[]; warnings: string[]; provider: ProviderInfo }>('/ewb/validate', { body: { input } }),
  generateEwb: (idempotencyKey: string, input: unknown) => request<{ ewb: EwbRecord; replay?: boolean }>('/ewb/generate', { body: { idempotencyKey, input }, timeoutMs: 45_000 }),
  /** With `since` (an earlier list's `serverTime`), only the bills changed after it (`full: false`); servers before this read sent no `full` or `serverTime`. */
  listEwbs: (since?: string) => request<{ ewbs: EwbRecord[]; full?: boolean; serverTime?: string; provider: ProviderInfo }>(since ? `/ewb?since=${encodeURIComponent(since)}` : '/ewb'),
  getEwb: (id: string) => request<{ ewb: EwbRecord }>(`/ewb/${encodeURIComponent(id)}`),
  ewbAction: (id: string, body: { action: 'cancel'; reason: string } | ({ action: 'extend'; reason: string; remainingKm: number; fromPincode?: string } & Movement) | ({ action: 'update_vehicle'; reason: string; vehicleNumber: string } & Movement)) =>
    request<{ ewb: EwbRecord }>(`/ewb/${encodeURIComponent(id)}/actions`, { body, timeoutMs: 45_000 }),
  listConsolidated: () => request<{ cewbs: CewbRecord[] }>('/ewb-consolidated'),
  consolidate: (body: { ewbIds: string[]; otherEwbNumbers?: string[]; gstin?: string; vehicleNumber: string; fromPlace: string; fromState: string; transMode?: string; transDocNo?: string; transDocDate?: string }) =>
    request<{ cewb: CewbRecord }>('/ewb-consolidated', { body, timeoutMs: 45_000 }),
  ewbCredentials: () => request<{ credentials: EwbCredential[]; required: boolean; canStore: boolean; provider?: 'live' | 'test' | 'none'; providerId?: string | null }>('/ewb-credentials'),
  saveEwbCredential: (gstin: string, username: string, password: string) =>
    request<{ credential: EwbCredential; checked: boolean; rateLimited?: boolean; message: string }>('/ewb-credentials', { method: 'PUT', body: { gstin, username, password }, timeoutMs: 55_000 }),
  deleteEwbCredential: (gstin: string) => request<{ ok: true }>(`/ewb-credentials/${encodeURIComponent(gstin)}`, { method: 'DELETE' }),
  /** Road distance between two PIN codes (Google Routes, looked up once per pair on the server). */
  distance: (from: string, to: string) => request<{ from: string; to: string; km: number; cached: boolean }>(`/distance?from=${from}&to=${to}`, { timeoutMs: 20_000 }),
  /** `whose`: new parties and new transporters each have their own daily limit (429 daily_limit). */
  verifyGstin: (gstin: string, whose: 'party' | 'transporter' = 'party') => request<{ gstin: VerifiedGstin; cached: boolean; stale?: boolean }>('/gstin/verify', { body: { gstin, ...(whose === 'transporter' ? { for: whose } : {}) }, timeoutMs: 30_000 }),
  /** The app was opened: counted for daily active users in the admin panel. */
  appOpened: (platform: 'android' | 'ios' | 'web', appVersion: string) => request<Record<string, never>>('/activity/open', { body: { platform, appVersion }, timeoutMs: 10_000 }),
  /** The account's subscription plan and what is used of it (the free trial starts with the first call). */
  plan: () => request<PlanInfo>('/plan', { timeoutMs: 30_000 }),
  /** One page of what credits bought before plans were used for, newest first: a month (YYYY-MM) or every month (''), after the entry `before`. */
  walletHistory: (month: string, limit: number, before?: string) =>
    request<{ month: string; entries: WalletEntry[]; more: boolean }>(`/wallet/history?month=${encodeURIComponent(month)}&limit=${limit}${before ? `&before=${encodeURIComponent(before)}` : ''}`),
  /** Reset email from our server (link opens our page, then the app). */
  requestPasswordReset: (email: string) => request<{ message: string }>('/auth/password-reset', { body: { email }, timeoutMs: 30_000 }),
  sendEmailOtp: (email: string) => request<{ message: string; cooldownSeconds: number }>('/auth/email-otp/send', { body: { email }, timeoutMs: 30_000 }),
  verifyEmailOtp: (email: string, code: string) => request<{ grant: string; expiresInSeconds: number }>('/auth/email-otp/verify', { body: { email, code } }),
  finalizeRegistration: (grant: string, idToken: string) => request<{ activated: boolean }>('/auth/register/finalize', { body: { grant }, idToken, timeoutMs: 30_000 }),
  billingInvoices: () => request<{ invoices: BillingInvoice[]; payments: CreditPurchase[] }>('/wallet/invoices', { timeoutMs: 30_000 }),
  billingInvoice: (id: string) => request<{ invoice: BillingInvoice; html: string }>(`/wallet/invoices/${encodeURIComponent(id)}`, { timeoutMs: 20_000 }),
  emailBillingInvoice: (id: string) => request<{ emailedTo: string; emailedAt: string }>(`/wallet/invoices/${encodeURIComponent(id)}/email`, { body: {}, timeoutMs: 30_000 }),
  gstStatus: (gstin: string, period: string) => request<{ snapshots: GstSnapshot[]; provider: ProviderInfo }>(`/gst/status?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`),
  refreshGst: (gstin: string, period: string) => request<{ snapshots: GstSnapshot[]; provider: ProviderInfo }>('/gst/refresh', { body: { gstin, period } }),
  /** `ownGstins`: the user's registrations, so the PDF reader never takes one as the buyer's. */
  parsePdf: (fileName: string, contentBase64: string, ownGstins: string[] = []) => request<{ fields: ExtractedInvoice; parserVersion: string; retention: string }>('/pdf/parse', { body: { fileName, contentBase64, ownGstins }, timeoutMs: 60_000 }),
  sync: (since: string | undefined, collections: Record<string, SyncEnvelope[]>) =>
    request<{ serverTime: string; changes: Record<string, SyncEnvelope[]> }>(
      '/sync',
      // The first sync brings the whole account, photos too: slow internet needs longer than 30 seconds for it.
      { body: { since, collections }, timeoutMs: since ? 60_000 : 180_000 },
    ),
};

/**
 * Website-only endpoints (newer server routes; not in the Android app's lib/api.ts yet).
 * Callers handle 404 (route not deployed yet) by hiding or falling back.
 */
export const webApi = {
  /** Passwordless sign-in: a 6-digit code to the e-mail (valid 5 minutes). */
  sendLoginCode: (email: string) => request<{ message: string; resendInSeconds: number }>('/auth/email-otp/login/send', { body: { email }, timeoutMs: 30_000 }),
  /** The code from the e-mail → a Firebase custom token for that e-mail's account. */
  verifyLoginCode: (email: string, code: string) => request<{ customToken: string }>('/auth/email-otp/login/verify', { body: { email, code }, timeoutMs: 30_000 }),
  /** Ends every session of this account (all browsers and phones). */
  revokeAllSessions: () => request<{ ok: true }>('/auth/sessions/revoke-all', { body: {}, timeoutMs: 20_000 }),
  /** Asks for the account and its data to be deleted. */
  requestAccountDeletion: (reason?: string) => request<{ ok: true; requestedAt: string }>('/account/delete-request', { body: reason ? { reason } : {}, timeoutMs: 30_000 }),
};
