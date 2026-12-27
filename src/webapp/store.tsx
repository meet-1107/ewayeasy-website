'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  isPurchase,
  migrateInvoice,
  uid,
  type Business,
  type EwbRecord,
  type GstSnapshot,
  type Invoice,
  type Party,
  type Product,
  type Transporter,
} from './shared/domain';
import type { Entry } from './shared/ledger';
import type { CatalogueOrder } from './shared/orders';
import { laterThan, syncBatches } from './shared/sync-batches';
import type { PlanInfo } from './shared/plan';
import { api, ApiError, MOCK, setApiIdentity, type EwbCredential, type ServiceConfig, type SyncEnvelope } from './api';
import { useAuth } from './auth';

/**
 * Workspace store for the web app. A port of the Android app's state/app-store.tsx with the
 * SAME record shapes and the SAME POST /sync protocol (collections business/profile, invoices,
 * parties, products, transporters, entries and orders; last write wins per record; tombstones for deletes),
 * so the phone and the browser see one account. The browser's localStorage replaces AsyncStorage.
 * Pulls on load, every minute, and when the tab comes back; pushes local changes 2.5 s after an edit.
 */

type SyncState = 'idle' | 'syncing' | 'offline' | 'error';
type Collections = 'invoices' | 'parties' | 'products' | 'transporters' | 'entries' | 'orders';
type Persisted = {
  business: Business | null;
  invoices: Invoice[];
  parties: Party[];
  products: Product[];
  transporters: Transporter[];
  entries: Entry[];
  /** Orders customers sent through the catalogue link. */
  orders: CatalogueOrder[];
  activeGstin: string;
  ewbs: EwbRecord[];
  ewbsFetchedAt: string | null;
  ewbsSince?: string | null;
  gstCache: Record<string, { snapshots: GstSnapshot[]; fetchedAt: string }>;
  lastSyncAt: string | null;
  lastPushAt?: string | null;
  tombstones: Record<string, Record<string, string>>;
  /** The account's subscription plan (GET /plan), kept for when there is no internet; null until first loaded. */
  plan: PlanInfo | null;
};

type StoreValue = Omit<Persisted, 'tombstones'> & {
  isHydrated: boolean;
  /** A business is known, or one sync with the server finished (until then "no business" means "not loaded yet"). */
  accountLoaded: boolean;
  storageError: string;
  workspaceId: string | null;
  online: boolean | null;
  syncState: SyncState;
  config: ServiceConfig | null;
  /** Saved e-way bill portal API logins (per GSTIN); null until loaded. */
  credentials: EwbCredential[] | null;
  refreshCredentials: () => Promise<void>;
  saveBusiness: (business: Business) => Promise<void>;
  setActiveGstin: (gstin: string) => Promise<void>;
  saveInvoice: (invoice: Invoice) => Promise<void>;
  removeInvoice: (invoiceId: string) => Promise<void>;
  saveParty: (party: Omit<Party, 'id' | 'updatedAt'> & { id?: string }) => Promise<Party>;
  removeParty: (id: string) => Promise<void>;
  saveProduct: (product: Omit<Product, 'id' | 'updatedAt'> & { id?: string }) => Promise<Product>;
  saveTransporter: (transporter: Omit<Transporter, 'id' | 'updatedAt'> & { id?: string }) => Promise<Transporter>;
  removeTransporter: (id: string) => Promise<void>;
  upsertEwb: (ewb: EwbRecord) => void;
  refreshEwbs: (options?: { full?: boolean }) => Promise<void>;
  refreshServices: () => Promise<void>;
  /** The plan from the server, or null when it could not be loaded. */
  refreshPlan: () => Promise<PlanInfo | null>;
  syncNow: () => Promise<boolean>;
};

const StoreContext = createContext<StoreValue | null>(null);
const STORE_PREFIX = 'ewayeasy-web-v1:';
const now = () => new Date().toISOString();
const PULL_EVERY_MS = 60_000;
const OPEN_GAP_MS = 30 * 60_000;
const EMPTY: Persisted = {
  business: null,
  invoices: [],
  parties: [],
  products: [],
  transporters: [],
  entries: [],
  orders: [],
  activeGstin: '',
  ewbs: [],
  ewbsFetchedAt: null,
  gstCache: {},
  lastSyncAt: null,
  tombstones: {},
  plan: null,
};

/** Applies the server's EWB list to invoices so each one links to its bill (same as the app). */
function linkInvoices(invoices: Invoice[], ewbs: EwbRecord[]) {
  let changed = false;
  const byInvoice = new Map<string, EwbRecord>();
  for (const ewb of ewbs) {
    const current = byInvoice.get(ewb.invoiceId);
    if (!current || (current.status === 'cancelled' && ewb.status !== 'cancelled')) byInvoice.set(ewb.invoiceId, ewb);
  }
  const next = invoices.map((invoice) => {
    const ewb = byInvoice.get(invoice.id);
    if (!ewb) return invoice;
    if (ewb.status === 'cancelled') {
      if (invoice.status === 'ewb_generated' && invoice.ewbId === ewb.id) {
        changed = true;
        return { ...invoice, status: 'ready' as const, ewbId: undefined, ewbNumber: undefined, idempotencyKey: undefined, updatedAt: new Date().toISOString() };
      }
      return invoice;
    }
    if (invoice.ewbId === ewb.id && invoice.status === 'ewb_generated') return invoice;
    changed = true;
    return { ...invoice, status: 'ewb_generated' as const, ewbId: ewb.id, ewbNumber: ewb.ewbNumber, updatedAt: new Date().toISOString() };
  });
  return changed ? next : invoices;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const verifiedUser = user?.verified ? user : null;
  const scope = verifiedUser?.uid ?? null;
  const [data, setData] = useState<Persisted>(EMPTY);
  const [hydratedScope, setHydratedScope] = useState<string | null>(null);
  const [storageError, setStorageError] = useState('');
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [config, setConfig] = useState<ServiceConfig | null>(null);
  const [credentials, setCredentials] = useState<EwbCredential[] | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;
  const syncing = useRef(false);
  const persistBlocked = useRef(false);
  const generation = useRef(0);

  const update = useCallback((fn: (current: Persisted) => Persisted) => setData((current) => fn(current)), []);

  // Identity for API calls: the Firebase uid + ID token.
  useEffect(() => {
    if (!verifiedUser) {
      setWorkspaceId(null);
      setApiIdentity({ workspaceId: null, getToken: null });
      return;
    }
    setWorkspaceId(verifiedUser.uid);
    setApiIdentity({ workspaceId: verifiedUser.uid, getToken: () => verifiedUser.getIdToken() });
  }, [verifiedUser]);

  // Hydrate from this browser whenever the signed-in account changes.
  useEffect(() => {
    setData(EMPTY);
    setHydratedScope(null);
    setStorageError('');
    setCredentials(null);
    persistBlocked.current = false;
    generation.current += 1;
    if (!scope) return;
    try {
      const stored = localStorage.getItem(`${STORE_PREFIX}${scope}`);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<Persisted>;
        setData({
          ...EMPTY,
          ...parsed,
          // Saved before this browser kept orders: one full sync brings them.
          ...(parsed.orders ? {} : { lastSyncAt: null }),
          invoices: (parsed.invoices ?? []).map((invoice) => migrateInvoice(invoice)),
          activeGstin: parsed.activeGstin ?? parsed.business?.defaultGstin ?? parsed.business?.gstin ?? '',
        });
      }
    } catch {
      persistBlocked.current = true;
      setStorageError('Could not read the details saved in this browser. Your synced data is safe in your account.');
    }
    setHydratedScope(scope);
  }, [scope]);

  // Persist every change.
  useEffect(() => {
    if (!scope || hydratedScope !== scope || persistBlocked.current) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(`${STORE_PREFIX}${scope}`, JSON.stringify(data));
        setStorageError('');
      } catch {
        setStorageError('Could not save changes in this browser. Check that site storage is allowed.');
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [scope, hydratedScope, data]);

  const handleError = useCallback((error: unknown) => {
    if (error instanceof ApiError && error.code === 'offline') setOnline(false);
  }, []);

  const syncNow = useCallback(async (): Promise<boolean> => {
    if (!workspaceId) return false;
    while (syncing.current) await new Promise((resolve) => setTimeout(resolve, 200));
    syncing.current = true;
    setSyncState('syncing');
    const startedIn = generation.current;
    try {
      const snapshotAt = new Date().toISOString();
      const current = dataRef.current;
      const since = current.lastSyncAt ?? undefined;
      const pushedAt = current.lastPushAt ?? undefined;
      const changed = <T extends { id: string; updatedAt: string }>(items: T[]) => items.filter((item) => !pushedAt || item.updatedAt >= pushedAt).map((item) => ({ id: item.id, updatedAt: item.updatedAt, data: item }));
      const collections: Record<string, SyncEnvelope[]> = {
        invoices: changed(current.invoices),
        parties: changed(current.parties),
        products: changed(current.products),
        transporters: changed(current.transporters),
        entries: changed(current.entries),
        orders: changed(current.orders),
        business: current.business && (!pushedAt || (current.business.updatedAt ?? '') >= pushedAt) ? [{ id: 'profile', updatedAt: current.business.updatedAt ?? new Date(0).toISOString(), data: current.business }] : [],
      };
      for (const [name, ids] of Object.entries(current.tombstones)) {
        for (const [id, at] of Object.entries(ids)) (collections[name] ??= []).push({ id, updatedAt: at, deleted: true });
      }
      // A big upload (a long CSV file) goes in several requests; only the last one asks for the changes made elsewhere.
      const batches = syncBatches(collections);
      const last = batches.pop()!;
      for (const batch of batches) {
        await api.sync(now(), batch);
        if (startedIn !== generation.current) { setSyncState('idle'); return false; }
      }
      const result = await api.sync(since, last);
      setOnline(true);
      if (startedIn !== generation.current) { setSyncState('idle'); return false; }
      update((state) => {
        const pending: Persisted['tombstones'] = {};
        for (const [name, ids] of Object.entries(state.tombstones)) {
          for (const [id, at] of Object.entries(ids)) {
            if (current.tombstones[name]?.[id] !== at) pending[name] = { ...pending[name], [id]: at };
          }
        }
        let next: Persisted = { ...state, lastSyncAt: result.serverTime, lastPushAt: snapshotAt, tombstones: pending };
        const merge = <T extends { id: string; updatedAt: string }>(key: Collections, map: (raw: unknown) => T) => {
          const incoming = result.changes[key] ?? [];
          if (!incoming.length) return;
          const list = [...(next[key] as unknown as T[])];
          let changes = false;
          for (const record of incoming) {
            if (pending[key]?.[record.id]) continue;
            const index = list.findIndex((item) => item.id === record.id);
            if (record.deleted) {
              if (index >= 0 && list[index]!.updatedAt <= record.updatedAt) { list.splice(index, 1); changes = true; }
            } else if (record.data && (index < 0 || list[index]!.updatedAt < record.updatedAt)) {
              if (index >= 0) list[index] = map(record.data);
              else list.push(map(record.data));
              changes = true;
            }
          }
          // The server also sends back what was just sent: with nothing newer the list stays the same object.
          if (!changes) return;
          next = { ...next, [key]: list.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')) };
        };
        merge<Invoice>('invoices', (raw) => migrateInvoice(raw as Invoice));
        merge<Party>('parties', (raw) => raw as Party);
        merge<Product>('products', (raw) => raw as Product);
        merge<Transporter>('transporters', (raw) => raw as Transporter);
        merge<Entry>('entries', (raw) => raw as Entry);
        merge<CatalogueOrder>('orders', (raw) => raw as CatalogueOrder);
        const remoteBusiness = result.changes.business?.find((item) => item.id === 'profile');
        if (remoteBusiness?.data && (!next.business || (next.business.updatedAt ?? '') < remoteBusiness.updatedAt)) {
          next.business = remoteBusiness.data as Business;
          next.activeGstin = next.activeGstin || next.business.defaultGstin || next.business.gstin;
        }
        return next;
      });
      setSyncState('idle');
      return true;
    } catch (error) {
      handleError(error);
      setSyncState(error instanceof ApiError && error.code === 'offline' ? 'offline' : 'error');
      return false;
    } finally {
      syncing.current = false;
    }
  }, [handleError, update, workspaceId]);

  const refreshEwbs = useCallback(async (options?: { full?: boolean }) => {
    if (!workspaceId) return;
    const started = generation.current;
    try {
      const result = await api.listEwbs(options?.full ? undefined : dataRef.current.ewbsSince ?? undefined);
      if (generation.current !== started) return;
      setOnline(true);
      update((state) => {
        const ewbs = result.full === false
          ? [...new Map([...state.ewbs, ...result.ewbs].map((ewb) => [ewb.id, ewb])).values()].sort((a, b) => b.generatedAt.localeCompare(a.generatedAt))
          : result.ewbs;
        return { ...state, ewbs, ewbsFetchedAt: new Date().toISOString(), ewbsSince: result.serverTime ?? null, invoices: linkInvoices(state.invoices, ewbs) };
      });
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [handleError, update, workspaceId]);

  const refreshServices = useCallback(async () => {
    try {
      setConfig(await api.config());
      setOnline(true);
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  const refreshPlan = useCallback(async () => {
    if (!workspaceId) return null;
    const started = generation.current;
    try {
      const plan = await api.plan();
      if (generation.current !== started) return null;
      update((state) => ({ ...state, plan }));
      setOnline(true);
      return plan;
    } catch (error) {
      handleError(error);
      return null;
    }
  }, [handleError, update, workspaceId]);

  const refreshCredentials = useCallback(async () => {
    if (!workspaceId) return;
    const started = generation.current;
    try {
      const result = await api.ewbCredentials();
      if (generation.current !== started) return;
      setCredentials(result.credentials);
    } catch (error) {
      handleError(error);
    }
  }, [handleError, workspaceId]);

  const ready = Boolean(scope && hydratedScope === scope && workspaceId);
  const lastOpen = useRef(0);
  useEffect(() => {
    if (!ready) return;
    const countOpen = () => {
      if (Date.now() - lastOpen.current < OPEN_GAP_MS) return;
      lastOpen.current = Date.now();
      // Lets the admin panel tell website users from app users (POST /activity/open, platform web). Not in mock mode.
      if (MOCK) return;
      void api.appOpened('web', process.env.NEXT_PUBLIC_WEBSITE_VERSION || '').catch(() => { lastOpen.current = 0; });
    };
    const pull = () => {
      void refreshEwbs().catch(() => undefined);
      void syncNow();
    };
    countOpen();
    void refreshServices();
    void refreshCredentials();
    void refreshEwbs().catch(() => undefined);
    // After the sync: the free trial starts with the first GET /plan, and what was saved before it does not count.
    void syncNow().then(refreshPlan);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') pull();
    }, PULL_EVERY_MS);
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now();
      else {
        if (hiddenAt && Date.now() - hiddenAt >= OPEN_GAP_MS) countOpen();
        void refreshEwbs().catch(() => undefined);
        void syncNow().then(refreshPlan);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [ready, refreshEwbs, refreshServices, refreshPlan, refreshCredentials, syncNow]);

  // Debounced background sync after local edits.
  const latest = (items: { updatedAt?: string }[]) => items.reduce((max, item) => ((item.updatedAt ?? '') > max ? item.updatedAt ?? '' : max), '');
  const syncKey = `${data.invoices.length}:${data.invoices[0]?.updatedAt}:${data.parties.length}:${latest(data.parties)}:${data.products.length}:${latest(data.products)}:${data.transporters.length}:${latest(data.transporters)}:${data.entries.length}:${data.entries[0]?.updatedAt}:${data.business?.updatedAt}:${data.orders.length}:${latest(data.orders)}:${Object.values(data.tombstones).reduce((sum, ids) => sum + Object.keys(ids).length, 0)}`;
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => void syncNow(), 2500);
    return () => clearTimeout(timer);
  }, [ready, syncKey, syncNow]);

  const actor = user?.uid ?? 'unknown';

  const saveBusiness = useCallback(async (next: Business) => {
    update((state) => {
      // Products without a firm of their own are in the main firm. When another of the user's firms becomes
      // the main one they stay where they are, so they get the old one's GSTIN first.
      const main = state.business?.gstin?.trim().toUpperCase();
      const moved = main && main !== next.gstin?.trim().toUpperCase() && (next.gstRegistrations ?? []).some((item) => item.gstin.trim().toUpperCase() === main);
      return {
        ...state,
        business: { ...next, updatedAt: laterThan(now(), state.lastPushAt, state.business?.updatedAt) },
        products: moved ? state.products.map((product) => (product.firms?.length ? product : { ...product, firms: [main], updatedAt: laterThan(now(), state.lastPushAt, product.updatedAt) })) : state.products,
        activeGstin: state.activeGstin || next.defaultGstin || next.gstin || '',
      };
    });
  }, [update]);

  const saveInvoice = useCallback(async (next: Invoice) => {
    update((state) => {
      const previous = state.invoices.find((item) => item.id === next.id);
      if (!previous) return { ...state, invoices: [{ ...next, updatedAt: laterThan(next.updatedAt, state.lastPushAt), createdBy: next.createdBy ?? actor, updatedBy: actor }, ...state.invoices] };
      // A generated bill's invoice is immutable; ignore late writes from a stale editor.
      if (previous.status === 'ewb_generated' && next.status !== 'ewb_generated') return state;
      const strip = ({ updatedAt: _u, createdBy: _c, updatedBy: _b, revisionHistory: _h, ...rest }: Invoice) => rest;
      const changed = JSON.stringify(strip(previous)) !== JSON.stringify(strip(next));
      if (!changed && previous.updatedAt === next.updatedAt) return state;
      const { revisionHistory: oldHistory, ...snapshot } = previous;
      const revisionHistory = changed && previous.status !== 'draft' ? [...(oldHistory ?? []), snapshot].slice(-3) : (oldHistory ?? []).slice(-3);
      const merged = { ...next, updatedAt: changed ? laterThan(next.updatedAt, state.lastPushAt, previous.updatedAt) : next.updatedAt, createdBy: previous.createdBy ?? actor, updatedBy: actor, revisionHistory };
      return { ...state, invoices: [merged, ...state.invoices.filter((item) => item.id !== next.id)] };
    });
  }, [actor, update]);

  /** A deletion must be newer than the record's last copy (`was`), or the next sync would bring that back. */
  const tombstone = (state: Persisted, collection: string, id: string, was?: string): Persisted['tombstones'] => ({
    ...state.tombstones,
    [collection]: { ...state.tombstones[collection], [id]: laterThan(now(), was) },
  });
  const timeOf = (list: { id: string; updatedAt: string }[], id: string | undefined) => (id ? list.find((item) => item.id === id)?.updatedAt : undefined);

  const removeInvoice = useCallback(async (invoiceId: string) => {
    update((state) => ({ ...state, invoices: state.invoices.filter((item) => item.id !== invoiceId), tombstones: tombstone(state, 'invoices', invoiceId, timeOf(state.invoices, invoiceId)) }));
  }, [update]);

  const saveParty = useCallback(async (item: Omit<Party, 'id' | 'updatedAt'> & { id?: string }) => {
    const saved: Party = { ...item, id: item.id ?? uid('pa_'), updatedAt: laterThan(now(), dataRef.current.lastPushAt, timeOf(dataRef.current.parties, item.id)) };
    update((state) => ({ ...state, parties: [saved, ...state.parties.filter((existing) => existing.id !== saved.id)] }));
    return saved;
  }, [update]);
  const saveProduct = useCallback(async (item: Omit<Product, 'id' | 'updatedAt'> & { id?: string }) => {
    const saved: Product = { ...item, id: item.id ?? uid('pr_'), updatedAt: laterThan(now(), dataRef.current.lastPushAt, timeOf(dataRef.current.products, item.id)) };
    update((state) => ({ ...state, products: [saved, ...state.products.filter((existing) => existing.id !== saved.id)] }));
    return saved;
  }, [update]);
  const saveTransporter = useCallback(async (item: Omit<Transporter, 'id' | 'updatedAt'> & { id?: string }) => {
    const saved: Transporter = { ...item, id: item.id ?? uid('tr_'), updatedAt: laterThan(now(), dataRef.current.lastPushAt, timeOf(dataRef.current.transporters, item.id)) };
    update((state) => ({ ...state, transporters: [saved, ...state.transporters.filter((existing) => existing.id !== saved.id)] }));
    return saved;
  }, [update]);
  const removeTransporter = useCallback(async (id: string) => {
    update((state) => ({ ...state, transporters: state.transporters.filter((item) => item.id !== id), tombstones: tombstone(state, 'transporters', id, timeOf(state.transporters, id)) }));
  }, [update]);
  const removeParty = useCallback(async (id: string) => {
    update((state) => ({ ...state, parties: state.parties.filter((item) => item.id !== id), tombstones: tombstone(state, 'parties', id, timeOf(state.parties, id)) }));
  }, [update]);

  const setActiveGstin = useCallback(async (gstin: string) => update((state) => ({ ...state, activeGstin: gstin })), [update]);

  const upsertEwb = useCallback((ewb: EwbRecord) => {
    update((state) => {
      const ewbs = [ewb, ...state.ewbs.filter((item) => item.id !== ewb.id)].sort((a, b) => b.generatedAt.localeCompare(a.generatedAt));
      return { ...state, ewbs, invoices: linkInvoices(state.invoices, ewbs) };
    });
  }, [update]);

  const value = useMemo<StoreValue>(() => ({
    business: data.business,
    invoices: data.invoices,
    parties: data.parties,
    products: data.products,
    transporters: data.transporters,
    entries: data.entries,
    orders: data.orders,
    activeGstin: data.activeGstin,
    ewbs: data.ewbs,
    ewbsFetchedAt: data.ewbsFetchedAt,
    ewbsSince: data.ewbsSince,
    gstCache: data.gstCache,
    lastSyncAt: data.lastSyncAt,
    lastPushAt: data.lastPushAt,
    isHydrated: !scope || hydratedScope === scope,
    accountLoaded: Boolean(data.business) || Boolean(data.lastSyncAt),
    storageError,
    workspaceId,
    online,
    syncState,
    config,
    plan: data.plan ?? null,
    credentials,
    refreshCredentials,
    saveBusiness,
    setActiveGstin,
    saveInvoice,
    removeInvoice,
    saveParty,
    removeParty,
    saveProduct,
    saveTransporter,
    removeTransporter,
    upsertEwb,
    refreshEwbs,
    refreshServices,
    refreshPlan,
    syncNow,
  }), [data, scope, hydratedScope, storageError, workspaceId, online, syncState, config, credentials, refreshCredentials, saveBusiness, setActiveGstin, saveInvoice, removeInvoice, saveParty, removeParty, saveProduct, saveTransporter, removeTransporter, upsertEwb, refreshEwbs, refreshServices, refreshPlan, syncNow]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider.');
  return value;
}

/** Sales invoices, purchases and bills of the selected GST registration (same rules as the app). */
export function useScopedRecords() {
  const store = useStore();
  return useMemo(() => {
    const gstin = store.activeGstin.toUpperCase();
    const saved = store.invoices.filter((invoice) => !invoice.unsaved);
    const mine = (own: string) => !gstin || !own || own.toUpperCase() === gstin;
    const invoices = saved.filter((invoice) => !isPurchase(invoice) && mine(invoice.sellerGstin));
    const purchases = saved.filter((invoice) => isPurchase(invoice) && mine(invoice.buyerGstin));
    const ewbs = gstin ? store.ewbs.filter((ewb) => ewb.sellerGstin.toUpperCase() === gstin) : store.ewbs;
    return { invoices, purchases, ewbs };
  }, [store.activeGstin, store.invoices, store.ewbs]);
}
