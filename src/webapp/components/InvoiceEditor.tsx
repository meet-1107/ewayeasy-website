'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  businessNameOf,
  CHALLAN_TYPES,
  DOCUMENT_TYPES,
  draftForBusiness,
  expectedSupplyType,
  financialYear,
  firmFor,
  formatInr,
  formatRoundOff,
  GST_RATES,
  gstinProblem,
  hasDispatch,
  hasShipTo,
  importIssues,
  isProforma,
  invoiceBank,
  invoiceIssues,
  invoiceSeriesProblem,
  invoiceTotals,
  formatDate,
  isPurchase,
  isServiceProduct,
  liveStock,
  newLine,
  nextNumberForSeller,
  paiseToInput,
  parseRupees,
  releasedInvoiceIds,
  sameDocumentType,
  STATES,
  stateForGstin,
  stockOf,
  today,
  toUqc,
  UNIT_OPTIONS,
  type Invoice,
  type InvoiceLine,
  type Party,
  type ProductDiscount,
} from '../shared/domain';
import { invoicePdfLabel } from '../shared/documents';
import { einvoiceApplies, einvoiceLocks, hasEinvoice } from '../shared/einvoice';
import { clearHandoff, readHandoff } from '@/lib/invoice-handoff';
import { applyHandoff } from '../handoff';
import { billChallan, convertProforma } from '../convert';
import { changeLine, choiceRate, enteredDiscount, enteredRate, productChoices, productFromLine, usualDiscount, withProduct, type LineChange, type ProductChoice } from '../lines';
import { useAskStock, useStockMoves, useStockOn } from '../stock';
import { useStore } from '../store';
import { useGstinVerify } from '../useGstinVerify';
import { planHref, usePlan } from '../usePlan';
import { Icon, Notice, Pill } from '../ui';
import { Modal, useDialog } from './Dialog';
import { DocumentActions } from './DocumentActions';
import { FormCheckbox, FormInput, FormSelect } from './FormInput';
import { GoldButton, PrimaryButton, SecondaryButton } from './Buttons';
import { InvoicePaper } from './InvoicePaper';
import InvoiceCharges from './InvoiceCharges';

/**
 * The sales invoice editor (web port of the app's app/invoice/new.tsx + app/invoice/[id].tsx):
 * a new invoice starts from draftForBusiness (seller = the selected GSTIN's firm, next number of
 * its series), and saving runs the app's checks (number series, invoiceIssues), saves through the
 * store's saveInvoice (synced by /sync like the app), remembers new parties and releases a
 * cancelled bill's number exactly as the app does.
 *
 * `challanId`: bill that delivery challan (a new invoice). `billAs`: what the invoice becomes: the document type a challan
 * is billed as, or a proforma invoice (`invoiceId`) is converted to.
 *
 * mode 'page': /app/sales-invoice/create. mode 'ewb': inside Generate E-Way Bill ("Create new
 * invoice"); "Save & continue" hands the saved invoice to the next step.
 */

type Side = 'seller' | 'buyer';
type PartyDetails = Pick<Party, 'name' | 'gstin' | 'address' | 'state' | 'pincode'>;
const sideOf = (invoice: Invoice, side: Side): PartyDetails => ({
  name: invoice[`${side}Name`], gstin: invoice[`${side}Gstin`], address: invoice[`${side}Address`], state: invoice[`${side}State`], pincode: invoice[`${side}Pincode`],
});
const toSide = (side: Side, details: PartyDetails): Partial<Invoice> => ({
  [`${side}Name`]: details.name, [`${side}Gstin`]: details.gstin, [`${side}Address`]: details.address, [`${side}State`]: details.state, [`${side}Pincode`]: details.pincode,
});
const stateOptions = STATES.map((state) => ({ value: state.name, label: `${state.name} (${state.code})` }));
const NO_BANK = '__none__';
const isBlank = (line: InvoiceLine) => !line.description.trim() && !line.taxablePaise;
const CELL = 'h-10 w-full rounded-lg border bg-white px-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2';
const cellCls = (bad?: boolean) => `${CELL} ${bad ? 'border-red-500 focus:ring-red-500/20' : 'border-ew-line focus:border-ew-secondary focus:ring-ew-secondary/20'}`;

export default function InvoiceEditor({ invoiceId, challanId, billAs, mode = 'page', returnTo, onSaved, importDraft = false }: { invoiceId?: string | null; challanId?: string | null; billAs?: string | null; mode?: 'page' | 'ewb'; returnTo?: 'ewb' | null; onSaved?: (invoice: Invoice) => void; importDraft?: boolean }) {
  const store = useStore();
  const router = useRouter();
  const dialog = useDialog();
  const plan = usePlan();
  const askStock = useAskStock();
  const stockOn = useStockOn();
  const moves = useStockMoves();
  const business = store.business;
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [missing, setMissing] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [saved, setSaved] = useState<Invoice | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<null | 'draft' | 'save' | 'ewb'>(null);
  const [showDispatch, setShowDispatch] = useState(false);
  const [showShipTo, setShowShipTo] = useState(false);
  const [rateText, setRateText] = useState<Record<string, string>>({});
  /** Exclusive / Inclusive GST as chosen on a line: kept while its rate is empty, when the line itself cannot tell. */
  const [inclusiveText, setInclusiveText] = useState<Record<string, boolean>>({});
  /** Each line's discount as it was opened: an empty quantity box would lose it. */
  const discounts = useRef<Record<string, number>>({});
  /** The usual discount of the product picked on a line: worked out again with its quantity and rate. */
  const usual = useRef<Record<string, ProductDiscount | undefined>>({});
  const discountOf = (line: InvoiceLine, quantity = line.quantity, ratePaise = enteredRate(line)) =>
    (usual.current[line.id]?.value ? usualDiscount(usual.current[line.id], quantity, ratePaise) : (discounts.current[line.id] ??= enteredDiscount(line)));
  const [previewing, setPreviewing] = useState(false);
  const [importedNote, setImportedNote] = useState(false);
  const loaded = useRef(false);
  const numberTyped = useRef(false);
  const keptPdfNumber = useRef('');
  const autoVerifiedBuyer = useRef('');
  const tapLock = useRef(false);
  /** The invoice as it is now, for code that waited for the server. */
  const latest = useRef<Invoice | null>(null);
  latest.current = invoice;

  // Open the invoice: ?id= (a draft or a saved invoice without a bill), one made from a challan, or a new one for the selected GSTIN.
  useEffect(() => {
    if (loaded.current || !store.isHydrated || !business) return;
    if (invoiceId || challanId) {
      const source = store.invoices.find((item) => item.id === (challanId || invoiceId));
      if (!source) {
        // The invoice may still be on its way from the server.
        if (store.lastSyncAt) setMissing(true);
        return;
      }
      loaded.current = true;
      setMissing(false);
      const found = challanId ? billChallan(source, billAs || 'Tax invoice', store.invoices, store.ewbs)
        : billAs && isProforma(source) ? convertProforma(source, billAs, store.invoices, store.ewbs) : source;
      setInvoice(found);
      if (found !== source) setDirty(true);
      autoVerifiedBuyer.current = found.buyerGstin;
      numberTyped.current = !challanId;
      setShowDispatch(hasDispatch(found));
      setShowShipTo(hasShipTo(found));
      return;
    }
    loaded.current = true;
    const draft = draftForBusiness(business, store.activeGstin, store.invoices, undefined, store.ewbs, today());
    // ?import=draft: the invoice drafted on the free invoice generator before signing in (used once, then removed).
    const handoff = importDraft ? readHandoff() : null;
    if (handoff) {
      clearHandoff();
      const imported = applyHandoff(draft, handoff);
      setInvoice(imported);
      setImportedNote(true);
      setDirty(true);
      setShowShipTo(hasShipTo(imported));
      return;
    }
    setInvoice(draft);
  }, [business, invoiceId, challanId, billAs, importDraft, store.activeGstin, store.ewbs, store.invoices, store.isHydrated, store.lastSyncAt]);

  // A new invoice opened before the earlier invoices synced has no number yet: fill it once they arrive (app rule).
  useEffect(() => {
    if (!invoice?.unsaved || invoice.invoiceNumber.trim() || numberTyped.current) return;
    const next = nextNumberForSeller(store.invoices.filter((other) => other.id !== invoice.id), invoice.sellerGstin, store.ewbs, invoice.documentType, invoice.invoiceDate);
    if (next) setInvoice((current) => (current && current.id === invoice.id && !current.invoiceNumber.trim() ? { ...current, invoiceNumber: next } : current));
  }, [invoice, store.invoices, store.ewbs]);

  // Unsaved changes: the browser asks before the tab is closed or reloaded.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const released = useMemo(() => releasedInvoiceIds(store.invoices, store.ewbs), [store.invoices, store.ewbs]);
  const issues = useMemo(() => (invoice ? (invoice.sourceFileName ? importIssues : invoiceIssues)(invoice, store.invoices, released) : []), [invoice, store.invoices, released]);
  const errorFor = (field: string) => (attempted ? issues.find((issue) => issue.field === field)?.message : undefined);
  const firstInvoice = useMemo(() => Boolean(invoice) && !store.invoices.some((other) => other.id !== invoice!.id && !isPurchase(other) && sameDocumentType(other, invoice!.documentType) && other.sellerGstin.toUpperCase() === invoice!.sellerGstin.toUpperCase() && !other.unsaved && other.invoiceNumber.trim()), [invoice, store.invoices]);

  /** The app's patch: place of supply follows the buyer's state, supply type follows the states, a bill of supply is 0% GST. */
  const patch = (changes: Partial<Invoice>) => {
    setDirty(true);
    setSaved(null);
    setInvoice((current) => {
      if (!current) return current;
      const next = { ...current, ...changes, updatedAt: new Date().toISOString() };
      if ('sellerState' in changes || 'buyerState' in changes || 'placeOfSupply' in changes) {
        if ('buyerState' in changes && (!current.placeOfSupply || current.placeOfSupply === current.buyerState)) next.placeOfSupply = next.buyerState;
        const expected = expectedSupplyType(next);
        if (expected) next.supplyType = expected;
      }
      if ((next.documentType || '').trim().toLowerCase() === 'bill of supply' && next.lines.some((line) => line.taxRate !== 0)) {
        next.lines = next.lines.map((line) => (line.taxRate === 0 ? line : changeLine(line, { taxRate: 0 }, discountOf(line))));
      }
      if ((next.documentType || '').trim().toLowerCase() === 'bill of supply' && next.charges?.some((charge) => charge.taxRate !== 0)) {
        next.charges = next.charges.map((charge) => ({ ...charge, taxRate: 0 }));
      }
      return next;
    });
  };

  const onGstinChange = (key: 'buyerGstin', stateKey: 'buyerState') => (raw: string) => {
    const value = raw.toUpperCase().replace(/\s/g, '').slice(0, 15);
    const changes: Partial<Invoice> = { [key]: value };
    if (value.length === 15 && !gstinProblem(value)) changes[stateKey] = stateForGstin(value)?.name ?? '';
    patch(changes);
  };

  /** Another of your GSTINs: its firm becomes the seller and a new invoice takes that series' next number. */
  const changeSellerGstin = (gstin: string) => {
    if (!invoice || !business) return;
    const firm = firmFor(business, gstin);
    patch({
      sellerGstin: gstin, sellerName: firm.name, sellerAddress: firm.address, sellerState: firm.state, sellerPincode: firm.pincode,
      ...(invoice.unsaved && !numberTyped.current ? { invoiceNumber: nextNumberForSeller(store.invoices.filter((other) => other.id !== invoice.id), gstin, store.ewbs, invoice.documentType, invoice.invoiceDate) } : {}),
    });
    if (invoice.unsaved) void store.setActiveGstin(gstin);
  };

  const changeDocumentType = (documentType: string) => {
    if (!invoice) return;
    if (!invoice.unsaved || numberTyped.current) return patch({ documentType });
    patch({ documentType, invoiceNumber: nextNumberForSeller(store.invoices.filter((other) => other.id !== invoice.id), invoice.sellerGstin, store.ewbs, documentType, invoice.invoiceDate) });
  };

  // Credit / debit note: the invoice it is issued against. Picking one fills its number, date and party;
  // all of them stay editable, for a note against an invoice that is not in E-Way Easy.
  const isNote = Boolean(invoice) && /^(credit|debit) note$/i.test((invoice?.documentType || '').trim());
  const noteSources = useMemo(() => {
    if (!invoice || !isNote) return [];
    const own = invoice.sellerGstin.trim().toUpperCase();
    return store.invoices
      .filter((other) => other.id !== invoice.id && !other.unsaved && other.status !== 'draft' && isPurchase(other) === isPurchase(invoice)
        && !/note|challan|proforma/i.test(other.documentType || '') && (!own || !other.sellerGstin.trim() || other.sellerGstin.trim().toUpperCase() === own))
      .sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate) || b.invoiceNumber.localeCompare(a.invoiceNumber))
      .slice(0, 300);
  }, [invoice, isNote, store.invoices]);
  const pickNoteSource = (id: string) => {
    const source = noteSources.find((other) => other.id === id);
    if (!source) return;
    patch({
      refInvoiceId: source.id, refInvoiceNumber: source.invoiceNumber, refInvoiceDate: source.invoiceDate,
      buyerName: source.buyerName, buyerGstin: source.buyerGstin, buyerAddress: source.buyerAddress, buyerState: source.buyerState, buyerPincode: source.buyerPincode,
    });
    // The note's place of supply is the original invoice's (after the buyer, whose state may reset it).
    if (source.placeOfSupply) patch({ placeOfSupply: source.placeOfSupply });
  };

  // A full, valid buyer GSTIN fills the buyer from your parties, or from the GST network (once per GSTIN).
  const { verify, verifying, message: verifyMessage } = useGstinVerify();
  const canVerify = store.config?.gstinVerification !== false;
  const buyerGstinNow = invoice?.buyerGstin ?? '';
  const locked = invoice?.status === 'ewb_generated';
  /** The saved copy: an e-invoice made for it meanwhile (its own page, a phone) stays with it. */
  const stored = invoice ? store.invoices.find((item) => item.id === invoice.id) : undefined;
  const irnLocked = Boolean((stored && einvoiceLocks(stored)) || (invoice && einvoiceLocks(invoice)));
  useEffect(() => {
    if (!invoice || locked || buyerGstinNow.length !== 15 || gstinProblem(buyerGstinNow) || autoVerifiedBuyer.current === buyerGstinNow) return;
    autoVerifiedBuyer.current = buyerGstinNow;
    const known = store.parties.find((party) => party.gstin.toUpperCase() === buyerGstinNow);
    if (known) {
      patch(toSide('buyer', { name: known.name, gstin: buyerGstinNow, address: known.address, state: known.state || stateForGstin(buyerGstinNow)?.name || '', pincode: known.pincode }));
      if (known.verified) {
        dialog.toast(`${known.name} filled in from your parties`, 'success');
        return;
      }
    }
    if (canVerify) void verifyBuyer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buyerGstinNow, canVerify]);

  const verifyBuyer = async () => {
    if (!invoice) return;
    const current = sideOf(invoice, 'buyer');
    const details = await verify(current.gstin);
    if (!details) return;
    // Another party was chosen while the GST network answered: these details are not theirs.
    if (!latest.current || sideOf(latest.current, 'buyer').gstin.trim().toUpperCase() !== current.gstin.trim().toUpperCase()) return;
    patch(toSide('buyer', { name: businessNameOf(details) || current.name, gstin: current.gstin, address: details.address || current.address, pincode: details.pincode || current.pincode, state: details.state || current.state }));
    const existing = store.parties.find((party) => party.gstin === details.gstin);
    // No room in the plan for one more saved party: the invoice still has its details.
    if (!existing && plan.blockOf('party')) return;
    await store.saveParty({
      ...(existing ?? { phone: '' }),
      name: businessNameOf(details), gstin: details.gstin, address: details.address, state: details.state, pincode: details.pincode,
      verified: { legalName: details.legalName, tradeName: details.tradeName, status: details.status, verifiedAt: details.verifiedAt, city: details.city },
    });
  };

  // Products (the app's InvoiceProducts as table rows): quantity × rate − discount = taxable value, less the GST inside an inclusive rate.
  const setLines = (lines: InvoiceLine[]) => patch({ lines });
  const updateLine = (id: string, changes: Partial<InvoiceLine> | ((line: InvoiceLine) => InvoiceLine)) => {
    // The lines as they are now: this may run after a question was answered.
    const now = latest.current ?? invoice;
    if (!now) return;
    setLines(now.lines.map((line) => (line.id !== id ? line : typeof changes === 'function' ? changes(line) : { ...line, ...changes })));
  };
  const isInclusive = (line: InvoiceLine) => inclusiveText[line.id] ?? Boolean(line.rateWithTaxPaise);
  /** Remembers the choice, so a rate that is cleared and typed again stays inclusive (or exclusive). */
  const keepInclusive = (id: string, inclusive: boolean) => setInclusiveText((current) => ({ ...current, [id]: inclusive }));
  /** A new quantity, rate or GST: the line's amount is worked out again. */
  const recalculate = (id: string, change: LineChange) => updateLine(id, (line) => changeLine(line, { inclusive: isInclusive(line), ...change }, discountOf(line, change.quantity, change.ratePaise)));
  const choices = useMemo(() => productChoices(store.products.map((product) => liveStock(product, moves))), [store.products, moves]);
  /** What is in hand after the saved bills, shown next to a product; nothing for a service, or with stock off. */
  const inHand = ({ product, variant }: ProductChoice) => (stockOn && !isServiceProduct(product) ? stockOf(variant ?? product) : undefined);
  /** The product (or variant) on the line. A bill of supply carries no GST: the rate is what the buyer pays. */
  const putProduct = (line: InvoiceLine, { product, variant }: ProductChoice) => {
    const next = withProduct(line, product, invoice && sameDocumentType(invoice, 'Bill of supply') ? 0 : product.taxRate, discountOf(line), variant);
    usual.current[line.id] = product.discount;
    return next;
  };
  const addLine = (choice?: ProductChoice) => {
    if (!invoice) return;
    const base = newLine(invoice.templateId);
    const line = choice ? putProduct({ ...base, quantity: '1' }, choice) : base;
    setLines([...invoice.lines.filter((item) => !isBlank(item) || !choice), line]);
  };
  const removeDiscount = (line: InvoiceLine) => {
    usual.current[line.id] = undefined;
    discounts.current[line.id] = 0;
    recalculate(line.id, { quantity: line.quantity, ratePaise: enteredRate(line) });
  };
  const removeLine = (id: string) => {
    if (!invoice) return;
    const rest = invoice.lines.filter((line) => line.id !== id);
    setLines(rest.length ? rest : [newLine(invoice.templateId)]);
  };
  const pickProductByName = (id: string, name: string) => {
    const typed = name.trim().toLowerCase();
    const choice = choices.find((item) => item.name.trim().toLowerCase() === typed);
    if (!choice || !invoice) {
      return updateLine(id, (line) => {
        // Words added after a picked product's name keep it that product; another name is not it any more (its stock stays).
        const picked = line.productId ? choices.find((item) => item.product.id === line.productId && item.variant?.id === line.variantId) : undefined;
        const { productId: _product, variantId: _variant, ...plain } = line;
        return picked && typed.startsWith(picked.name.trim().toLowerCase()) ? { ...line, description: name } : { ...plain, description: name };
      });
    }
    updateLine(id, (line) => putProduct(line, choice));
    setRateText((current) => { const next = { ...current }; delete next[id]; return next; });
    setInclusiveText((current) => { const next = { ...current }; delete next[id]; return next; });
  };
  const saveLineAsProduct = async (line: InvoiceLine) => {
    if (!line.description.trim() || !/^\d{4}(\d{2})?(\d{2})?$/.test(line.hsn.trim())) {
      dialog.toast('Add the product name and a 4, 6 or 8 digit HSN first', 'warning');
      return;
    }
    if (!(await plan.allow('product'))) return;
    // The line is this product from now on: the saved invoice moves its stock.
    const product = await store.saveProduct(productFromLine(line));
    updateLine(line.id, { productId: product.id, variantId: undefined });
    dialog.toast(`${line.description.trim()} saved to your products`, 'success');
  };

  /** The app's number-series check: offer the next number, a new series, or editing the number. Null to stop. */
  const checkSeries = async (base: Invoice) => {
    const series = invoiceSeriesProblem(base, store.invoices, released, { imported: Boolean(base.sourceFileName) });
    if (!series) return base;
    if (base.sourceFileName) {
      if (keptPdfNumber.current === base.invoiceNumber) return base;
      const useNext = await dialog.confirm({ title: 'Number is not in your series', message: `${base.invoiceNumber} is the number on the PDF. Your last invoice is ${series.latest}, so the next number is ${series.next}. Keep the PDF's number, or use the next one?`, confirmLabel: `Use ${series.next}`, cancelLabel: `Keep ${base.invoiceNumber}` });
      if (!useNext) { keptPdfNumber.current = base.invoiceNumber; return base; }
      return { ...base, invoiceNumber: series.next };
    }
    const keep = `Start a new series with ${base.invoiceNumber}`;
    const answer = await dialog.choose({
      title: 'Number is not in your series',
      message: `${base.invoiceNumber} does not follow your last invoice ${series.latest}. The next number is ${series.next}. Starting a new series (for example a new financial year) is fine too.`,
      choices: [`Use ${series.next}`, keep, 'Edit number'],
    });
    if (answer === keep) return { ...base, newSeriesNumber: base.invoiceNumber };
    if (!answer?.startsWith('Use ')) {
      setAttempted(true);
      document.getElementById('f-invoice-no')?.focus();
      return null;
    }
    return { ...base, invoiceNumber: series.next };
  };

  const checkNumberNow = async () => {
    if (!invoice || !invoiceSeriesProblem(invoice, store.invoices, released)) return;
    const fixed = await checkSeries(invoice);
    if (fixed && fixed.invoiceNumber !== invoice.invoiceNumber) patch({ invoiceNumber: fixed.invoiceNumber });
    else if (fixed?.newSeriesNumber) patch({ newSeriesNumber: fixed.newSeriesNumber });
  };

  /** New parties are remembered for next time (matched by GSTIN, else by name), as in the app. */
  const rememberDetails = async (done: Invoice) => {
    const party = sideOf(done, 'buyer');
    const partyGstin = party.gstin.trim().toUpperCase();
    const knownParty = store.parties.some((item) => (partyGstin ? item.gstin.toUpperCase() === partyGstin : !item.gstin && item.name.trim().toLowerCase() === party.name.trim().toLowerCase()));
    if (!knownParty && party.name.trim()) {
      if (plan.blockOf('party')) dialog.toast('The invoice is saved with its details. Your plan has no room for more saved parties.', 'warning');
      else await store.saveParty({ name: party.name.trim(), gstin: partyGstin, address: party.address, state: party.state, pincode: party.pincode, phone: '' });
    }
    if (done.transporterName.trim() && !store.transporters.some((item) => item.name.toLowerCase() === done.transporterName.trim().toLowerCase())) {
      await store.saveTransporter({ name: done.transporterName.trim(), transporterId: done.transporterId, vehicleNumber: done.vehicleNumber });
    }
  };

  const showProblems = (count: number) => {
    setAttempted(true);
    dialog.toast(`Fix ${count} item${count === 1 ? '' : 's'} highlighted in red`, 'danger');
    setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 50);
  };

  /** Save (the app's finishInvoice): checks, then status ready; a cancelled bill's number reused replaces that invoice. */
  const saveReady = async (extra: Partial<Invoice> = {}): Promise<Invoice | null> => {
    if (!invoice) return null;
    const checked = await checkSeries(invoice);
    if (!checked) return null;
    const problems = (checked.sourceFileName ? importIssues : invoiceIssues)(checked, store.invoices, released);
    setInvoice(checked);
    if (problems.length) {
      showProblems(problems.length);
      return null;
    }
    let done: Invoice = { ...checked, einvoice: checked.einvoice ?? stored?.einvoice, status: 'ready', unsaved: false, ...extra, updatedAt: new Date().toISOString(), extraction: checked.extraction ? { ...checked.extraction, confirmed: true } : undefined };
    const need = plan.documentNeed(done);
    if (need) {
      // No room in the plan. A new one is kept as a draft, and the plans open: they say why and lead back to it.
      if (store.invoices.some((other) => other.id === done.id && other.status !== 'draft')) {
        await plan.allow(need);
        return null;
      }
      const draft: Invoice = { ...done, status: 'draft' };
      await store.saveInvoice(draft);
      setInvoice(draft);
      setDirty(false);
      router.push(planHref(need, 1, `/app/sales-invoice/create?id=${encodeURIComponent(draft.id)}${mode === 'ewb' || returnTo ? '&from=ewb' : ''}`));
      return null;
    }
    // The goods leave the stock with this invoice, or not: the user says so before it is saved.
    const answered = await askStock(done);
    if (!answered) return null;
    done = answered;
    await store.saveInvoice(done);
    const number = done.invoiceNumber.trim().toLowerCase();
    const replaced = store.invoices.filter((other) => other.id !== done.id && released.has(other.id) && other.status === 'ready' && !isPurchase(other)
      && sameDocumentType(other, done.documentType) && other.sellerGstin.trim().toUpperCase() === done.sellerGstin.trim().toUpperCase()
      && other.invoiceNumber.trim().toLowerCase() === number && financialYear(other.invoiceDate).from === financialYear(done.invoiceDate).from);
    for (const other of replaced) await store.saveInvoice({ ...other, status: 'draft', updatedAt: new Date().toISOString() });
    await rememberDetails(done);
    setInvoice(done);
    setDirty(false);
    return done;
  };

  const guard = async (kind: 'draft' | 'save' | 'ewb', run: () => Promise<void>) => {
    if (tapLock.current) return;
    tapLock.current = true;
    setBusy(kind);
    try {
      await run();
    } finally {
      tapLock.current = false;
      setBusy(null);
    }
  };

  const saveDraft = () => guard('draft', async () => {
    if (!invoice) return;
    if (!invoice.buyerName.trim() && invoice.lines.every(isBlank)) {
      dialog.toast('Add the party or a product before saving a draft', 'warning');
      return;
    }
    const draft: Invoice = { ...invoice, status: 'draft', unsaved: false, updatedAt: new Date().toISOString() };
    await store.saveInvoice(draft);
    setInvoice(draft);
    setDirty(false);
    dialog.toast(`Draft ${draft.invoiceNumber || ''} saved · finish it from My Invoices`.replace('  ', ' '), 'success');
    if (mode === 'page' && !invoiceId) router.replace(`/app/sales-invoice/create?id=${encodeURIComponent(draft.id)}${returnTo ? `&from=${returnTo}` : ''}`);
  });

  const save = () => guard('save', async () => {
    const done = await saveReady();
    if (!done) return;
    if (mode === 'ewb') {
      onSaved?.({ ...done, ewbRequired: true });
      return;
    }
    if (returnTo === 'ewb') {
      const next = { ...done, ewbRequired: true };
      await store.saveInvoice(next);
      router.push(`/app/eway-bill/generate?invoice=${encodeURIComponent(done.id)}`);
      return;
    }
    setSaved(done);
    dialog.toast(`Invoice ${done.invoiceNumber} saved`, 'success');
  });

  const saveAndGenerate = () => guard('ewb', async () => {
    const done = await saveReady({ ewbRequired: true });
    if (!done) return;
    if (mode === 'ewb') onSaved?.(done);
    else router.push(`/app/eway-bill/generate?invoice=${encodeURIComponent(done.id)}`);
  });

  /** After saving: does it need an e-way bill? (the app asks the same three choices). */
  const answerEwb = async (choice: 'now' | 'later' | 'no') => {
    if (!saved) return;
    const next = { ...saved, ewbRequired: choice !== 'no', updatedAt: new Date().toISOString() };
    await store.saveInvoice(next);
    setSaved(next);
    setInvoice(next);
    if (choice === 'now') router.push(`/app/eway-bill/generate?invoice=${encodeURIComponent(next.id)}`);
    else dialog.toast(choice === 'later' ? 'Invoice saved · e-way bill pending' : 'Invoice saved · e-way bill not required', 'success');
  };

  const openPreview = () => {
    if (!invoice) return;
    if (!invoice.lines.some((line) => line.description.trim() && line.taxablePaise > 0)) {
      setAttempted(true);
      dialog.toast('Add at least one product before the preview', 'danger');
      return;
    }
    setPreviewing(true);
  };

  const startNew = () => {
    if (!business) return;
    loaded.current = true;
    numberTyped.current = false;
    autoVerifiedBuyer.current = '';
    setSaved(null);
    setAttempted(false);
    setDirty(false);
    setShowDispatch(false);
    setShowShipTo(false);
    setRateText({});
    setInclusiveText({});
    discounts.current = {};
    usual.current = {};
    setInvoice(draftForBusiness(business, store.activeGstin, store.invoices, undefined, store.ewbs, today()));
    if (invoiceId || challanId) router.replace('/app/sales-invoice/create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (missing) {
    return <Notice tone="warning" title="Invoice not found" action={<SecondaryButton href="/app/sales-invoice/history" icon="list">My Invoices</SecondaryButton>}>It may have been deleted on another device, or it belongs to another account.</Notice>;
  }
  if (!invoice || !business) return <div className="rounded-2xl border border-ew-line bg-white p-6 text-sm text-ink-soft">Opening invoice…</div>;
  if (locked) {
    return (
      <Notice tone="success" title={`E-way bill ${invoice.ewbNumber ?? ''} is generated for invoice ${invoice.invoiceNumber}`} action={<PrimaryButton href={`/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`} icon="eye">View invoice</PrimaryButton>}>
        Generated bills keep the invoice exactly as submitted, so it can no longer be edited.
      </Notice>
    );
  }

  if (irnLocked) {
    return (
      <Notice tone="success" title={`Invoice ${invoice.invoiceNumber} has its e-invoice`} action={<PrimaryButton href={`/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`} icon="eye">View invoice</PrimaryButton>}>
        The e-invoice portal keeps the invoice as filed, so it can no longer be edited. Cancel the e-invoice within 24 hours to bill again with a new number.
      </Notice>
    );
  }

  const totals = invoiceTotals(invoice);
  const registrations = business.gstRegistrations?.length ? business.gstRegistrations.map((item) => item.gstin) : [business.gstin].filter(Boolean);
  const gstinOptions = [...new Set([...registrations, invoice.sellerGstin].filter(Boolean))].map((gstin) => ({ value: gstin, label: `${gstin} – ${firmFor(business, gstin).name}${firmFor(business, gstin).state ? `, ${firmFor(business, gstin).state}` : ''}` }));
  const banks = business.bankAccounts ?? [];
  const partyVerified = store.parties.some((item) => item.gstin && item.gstin === invoice.buyerGstin && item.verified);
  const knownProduct = (line: InvoiceLine) => Boolean(line.productId && store.products.some((product) => product.id === line.productId)) || store.products.some((product) => product.name.trim().toLowerCase() === line.description.trim().toLowerCase());
  const listId = `products-${invoice.id}`;
  const showSaved = mode === 'page' && saved;
  const needsEinvoice = Boolean(saved && einvoiceApplies(saved, business) && !hasEinvoice(stored ?? saved));

  return (
    <div className={`grid items-start gap-5 ${mode === 'page' ? 'xl:grid-cols-[minmax(0,1fr)_minmax(0,430px)]' : '2xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)]'}`}>
      <section className="grid min-w-0 gap-5 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6">
        {importedNote ? <Notice tone="success" title="Your invoice from the free invoice generator is here">Buyer, items, transport and notes were copied in. The seller and invoice number are your business&apos;s own. Check it, save it, then generate the e-way bill.</Notice> : null}
        {invoice.extraction && !invoice.extraction.confirmed ? <Notice tone="warning" title="Check the values read from your PDF">From {invoice.sourceFileName ?? 'your PDF'}. Nothing is used until you review it.</Notice> : null}

        <Block n={1} title="Invoice details">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput id="f-invoice-no" label="Invoice No." required value={invoice.invoiceNumber} maxLength={16} placeholder="e.g. INV-001" onChange={(event) => { numberTyped.current = true; patch({ invoiceNumber: event.target.value.replace(/\s/g, '') }); }} onBlur={() => void checkNumberNow()} error={errorFor('invoiceNumber')} hint={firstInvoice ? `Your first ${invoice.documentType.toLowerCase()}: enter its number. Next ones continue from it.` : 'Next number of this GSTIN’s series. Each document type has its own series.'} />
            <FormInput id="f-invoice-date" label="Date" type="date" required value={invoice.invoiceDate} max={today()} onChange={(event) => patch({ invoiceDate: event.target.value })} error={errorFor('invoiceDate')} />
          </div>
          <div className="rounded-xl bg-ew-mint p-3">
            <FormSelect id="f-seller-gstin" label="GSTIN (your business)" required value={invoice.sellerGstin} options={gstinOptions} onChange={(event) => changeSellerGstin(event.target.value)} error={errorFor('sellerGstin') ?? errorFor('sellerState') ?? errorFor('sellerName') ?? errorFor('sellerPincode')} hint={`${invoice.sellerName} · ${[invoice.sellerAddress, invoice.sellerState, invoice.sellerPincode].filter(Boolean).join(', ')}`} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormSelect id="f-doc-type" label="Document type" value={invoice.documentType} options={DOCUMENT_TYPES.map((item) => ({ value: item, label: item }))} onChange={(event) => changeDocumentType(event.target.value)} />
            <FormSelect id="f-pos" label="Place of supply" value={invoice.placeOfSupply} placeholder="Usually the buyer's state" options={stateOptions} onChange={(event) => patch({ placeOfSupply: event.target.value })} hint={invoice.supplyType === 'intra' ? 'Within state · CGST + SGST' : 'Inter-state · IGST'} error={errorFor('supplyType')} />
          </div>
          {invoice.documentType === 'Delivery challan' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormSelect id="f-challan" label="Challan for (e-way bill)" value={invoice.challanType ?? ''} placeholder="Job work, own use, exhibition…" options={CHALLAN_TYPES.map((item) => ({ value: item, label: item }))} onChange={(event) => patch({ challanType: event.target.value })} />
              {invoice.challanType === 'Others' ? <FormInput id="f-challan-desc" label="Describe the movement" value={invoice.challanDesc ?? ''} maxLength={20} onChange={(event) => patch({ challanDesc: event.target.value })} placeholder="e.g. Sample goods" /> : null}
            </div>
          ) : null}
          {invoice.documentType === 'Proforma invoice' ? <p className="text-xs text-ink-soft">A proforma invoice is only a quote: it is not counted in sales, party balances or reports, and the e-way bill portal has no e-way bill for it.</p> : null}
          {['Credit note', 'Debit note'].includes(invoice.documentType) ? <p className="text-xs text-ink-soft">The e-way bill portal has no e-way bill for a {invoice.documentType.toLowerCase()}. For goods you send, use a tax invoice, bill of supply or delivery challan.</p> : null}
          {isNote ? (
            <div className="grid gap-3 rounded-xl border border-ew-line p-3 sm:grid-cols-2">
              <FormSelect id="f-note-against" label="Against invoice" className="sm:col-span-2" value={invoice.refInvoiceId ?? ''} placeholder={noteSources.length ? 'Choose the invoice' : 'No saved invoices yet'} options={noteSources.map((other) => ({ value: other.id, label: `${other.invoiceNumber || 'No number'} · ${other.buyerName || 'No buyer'} · ${formatDate(other.invoiceDate)} · ${formatInr(invoiceTotals(other).total)}` }))} onChange={(event) => pickNoteSource(event.target.value)} />
              <FormInput id="f-note-ref-no" label="Original invoice no." value={invoice.refInvoiceNumber ?? ''} maxLength={16} placeholder="e.g. INV-12" onChange={(event) => patch({ refInvoiceNumber: event.target.value.replace(/\s/g, ''), refInvoiceId: undefined })} />
              <FormInput id="f-note-ref-date" label="Original date" type="date" value={invoice.refInvoiceDate ?? ''} max={today()} onChange={(event) => patch({ refInvoiceDate: event.target.value })} />
              <p className="text-xs text-ink-soft sm:col-span-2">Pick the invoice to fill its number, date and party, or type them yourself. It prints under the note&apos;s number.</p>
            </div>
          ) : null}
          <FormCheckbox checked={showDispatch} onChange={(next) => { if (!next) patch({ dispatchFrom: '', dispatchState: '', dispatchPincode: '' }); setShowDispatch(next); }}>Goods dispatch from a different place</FormCheckbox>
          {showDispatch ? (
            <div className="grid gap-3 sm:grid-cols-[2fr_1.4fr_1fr]">
              <FormInput id="f-dispatch-address" label="Dispatch address" value={invoice.dispatchFrom} onChange={(event) => patch({ dispatchFrom: event.target.value })} placeholder="Warehouse or factory address" />
              <FormSelect id="f-dispatch-state" label="Dispatch state" required value={invoice.dispatchState} placeholder="Choose" options={stateOptions} onChange={(event) => patch({ dispatchState: event.target.value })} error={errorFor('dispatchState')} />
              <FormInput id="f-dispatch-pin" label="PIN code" required inputMode="numeric" value={invoice.dispatchPincode} onChange={(event) => patch({ dispatchPincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} error={errorFor('dispatchPincode')} />
            </div>
          ) : null}
        </Block>

        <Block n={2} title="Bill To (customer details)" action={store.parties.length ? (
          <label className="flex items-center gap-2 text-sm font-semibold text-ew-secondary">
            <Icon name="users" className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Select saved party</span>
            <select aria-label="Select saved party" value="" onChange={(event) => { const party = store.parties.find((item) => item.id === event.target.value); if (party) { autoVerifiedBuyer.current = party.gstin.toUpperCase(); patch(toSide('buyer', party)); } }} className="h-9 max-w-[180px] rounded-lg border border-ew-line bg-white px-2 text-sm font-medium text-ink">
              <option value="">Choose…</option>
              {[...store.parties].sort((a, b) => a.name.localeCompare(b.name)).map((party) => <option key={party.id} value={party.id}>{party.name}{party.gstin ? ` · ${party.gstin}` : ''}</option>)}
            </select>
          </label>
        ) : null}>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput id="f-buyer-name" label="Party name" required value={invoice.buyerName} onChange={(event) => patch({ buyerName: event.target.value })} placeholder="Business or person" error={errorFor('buyerName')} />
            <FormInput id="f-buyer-gstin" label="GSTIN" value={invoice.buyerGstin} maxLength={15} onChange={(event) => onGstinChange('buyerGstin', 'buyerState')(event.target.value)} placeholder="Enter GSTIN to fill the details" error={errorFor('buyerGstin')}
              right={canVerify && invoice.buyerGstin.length === 15 ? <button type="button" onClick={() => void verifyBuyer()} disabled={verifying} className="rounded-lg border border-ew-secondary px-2 py-1 text-xs font-semibold text-ew-primary hover:bg-ew-mint disabled:opacity-50">{verifying ? '…' : partyVerified ? 'Re-check' : 'Verify'}</button> : undefined}
              hint={verifying ? 'Getting details from the GST network…' : verifyMessage ? verifyMessage.text : partyVerified ? 'Verified party · details filled from your parties' : canVerify ? 'Name, address, state and PIN fill in automatically. Leave empty if unregistered.' : 'Leave empty if unregistered.'} />
            <FormInput id="f-buyer-address" label="Address" className="sm:col-span-2" value={invoice.buyerAddress} onChange={(event) => patch({ buyerAddress: event.target.value })} placeholder="Billing address" />
            <FormSelect id="f-buyer-state" label="State" required value={invoice.buyerState} placeholder="Choose" options={stateOptions} onChange={(event) => patch({ buyerState: event.target.value })} error={errorFor('buyerState')} />
            <FormInput id="f-buyer-pin" label="PIN code" required inputMode="numeric" value={invoice.buyerPincode} onChange={(event) => patch({ buyerPincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder="380001" error={errorFor('buyerPincode')} />
          </div>
          <FormCheckbox checked={showShipTo} onChange={(next) => { if (!next) patch({ shipTo: '', shipToState: '', shipToPincode: '', shipToName: '', shipToGstin: '' }); setShowShipTo(next); }}>Ship to a different address (optional)</FormCheckbox>
          {showShipTo ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormInput id="f-ship-name" label="Consignee name" value={invoice.shipToName ?? ''} onChange={(event) => patch({ shipToName: event.target.value })} placeholder="Same as buyer" />
              <FormInput id="f-ship-gstin" label="Consignee GSTIN" value={invoice.shipToGstin ?? ''} maxLength={15} onChange={(event) => patch({ shipToGstin: event.target.value.toUpperCase().replace(/\s/g, '').slice(0, 15) })} placeholder="Same as buyer" />
              <FormInput id="f-ship-address" label="Delivery address" className="sm:col-span-2" value={invoice.shipTo} onChange={(event) => patch({ shipTo: event.target.value })} placeholder="Where the goods are delivered" />
              <FormSelect id="f-ship-state" label="Delivery state" required value={invoice.shipToState} placeholder="Choose" options={stateOptions} onChange={(event) => patch({ shipToState: event.target.value })} error={errorFor('shipToState')} />
              <FormInput id="f-ship-pin" label="PIN code" required inputMode="numeric" value={invoice.shipToPincode} onChange={(event) => patch({ shipToPincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} error={errorFor('shipToPincode')} />
            </div>
          ) : null}
        </Block>

        <Block n={3} title="Items / Products">
          {errorFor('lines') ? <p className="text-sm text-red-600">{errorFor('lines')}</p> : null}
          <datalist id={listId}>{choices.map((choice) => <option key={choice.key} value={choice.name} />)}</datalist>
          <div className="-mx-1 overflow-x-auto px-1"><div className="grid gap-2 md:min-w-[636px]">
            <div className="hidden grid-cols-[16px_minmax(120px,2fr)_64px_52px_64px_104px_58px_84px_32px] gap-1.5 rounded-lg bg-ew-bg px-1 py-2 text-xs font-semibold text-ink-soft md:grid">
              <span>#</span><span>Item / product name</span><span>HSN / SAC</span><span className="text-right">Qty</span><span>Unit</span><span className="text-right">Rate (₹)</span><span>GST %</span><span className="text-right">Amount (₹)</span><span />
            </div>
            {invoice.lines.map((line, index) => {
              const lineError = (key: string) => errorFor(`line.${line.id}.${key}`);
              const tax = Math.round((line.taxablePaise * line.taxRate) / 100);
              return (
                <div key={line.id} className="grid grid-cols-2 gap-2 rounded-xl border border-ew-line p-3 md:gap-1.5 md:grid-cols-[16px_minmax(120px,2fr)_64px_52px_64px_104px_58px_84px_32px] md:items-start md:rounded-none md:border-0 md:border-b md:px-1 md:py-1.5">
                  <span className="col-span-2 text-xs font-semibold text-ink-soft md:col-span-1 md:pt-2.5 md:text-sm md:font-normal">{index + 1}<span className="md:hidden">. Product</span></span>
                  <Cell label="Item / product name" className="col-span-2 md:col-span-1"><input list={listId} aria-label={`Product ${index + 1} name`} className={cellCls(Boolean(lineError('description')))} aria-invalid={Boolean(lineError('description'))} value={line.description} placeholder={store.products.length ? 'Type or pick a saved product' : 'Product name'} onChange={(event) => pickProductByName(line.id, event.target.value)} />
                    {line.description.length > 14 ? <span className="mt-0.5 hidden text-[11px] leading-tight text-ink-soft md:block" aria-hidden>{line.description}</span> : null}
                    {line.description.trim() && !knownProduct(line) ? <button type="button" onClick={(event) => { event.preventDefault(); void saveLineAsProduct(line); }} className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-ew-secondary hover:underline" aria-label={`Save ${line.description} to products`}><Icon name="bookmarkPlus" className="h-3.5 w-3.5" />Save to products</button> : null}</Cell>
                  <Cell label="HSN / SAC"><input aria-label={`Product ${index + 1} HSN`} inputMode="numeric" className={cellCls(Boolean(lineError('hsn')))} aria-invalid={Boolean(lineError('hsn'))} value={line.hsn} placeholder="9405" onChange={(event) => updateLine(line.id, { hsn: event.target.value.replace(/\D/g, '').slice(0, 8) })} /></Cell>
                  <Cell label="Qty"><input aria-label={`Product ${index + 1} quantity`} inputMode="decimal" className={`${cellCls(Boolean(lineError('quantity')))} md:text-right`} aria-invalid={Boolean(lineError('quantity'))} value={line.quantity} onChange={(event) => recalculate(line.id, { quantity: event.target.value.replace(/[^0-9.]/g, '').slice(0, 10) })} /></Cell>
                  <Cell label="Unit"><select aria-label={`Product ${index + 1} unit`} className={cellCls()} value={toUqc(line.unit)} onChange={(event) => updateLine(line.id, { unit: event.target.value })}>{UNIT_OPTIONS.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select></Cell>
                  <Cell label="Rate (₹)"><input aria-label={`Product ${index + 1} rate`} inputMode="decimal" className={`${cellCls(Boolean(lineError('taxablePaise')) || Boolean(lineError('unitPricePaise')))} md:text-right`} aria-invalid={Boolean(lineError('taxablePaise')) || Boolean(lineError('unitPricePaise'))} value={rateText[line.id] ?? paiseToInput(enteredRate(line))} placeholder="0.00" onChange={(event) => { const text = event.target.value.replace(/[^0-9.,]/g, '').slice(0, 12); setRateText((current) => ({ ...current, [line.id]: text })); keepInclusive(line.id, isInclusive(line)); recalculate(line.id, { ratePaise: parseRupees(text) }); }} />
                    <select aria-label={`Product ${index + 1} rate is`} className="mt-1 h-7 w-full rounded-lg border border-ew-line bg-white px-1 text-[11px] text-ink-soft focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" value={isInclusive(line) ? 'inclusive' : 'exclusive'} disabled={invoice.documentType === 'Bill of supply'} onChange={(event) => { const inclusive = event.target.value === 'inclusive'; keepInclusive(line.id, inclusive); recalculate(line.id, { inclusive }); }}><option value="exclusive">Exclusive GST</option><option value="inclusive">Inclusive GST</option></select></Cell>
                  <Cell label="GST %"><select aria-label={`Product ${index + 1} GST rate`} className={cellCls()} value={line.taxRate} disabled={invoice.documentType === 'Bill of supply'} onChange={(event) => recalculate(line.id, { taxRate: Number(event.target.value) })}>{[...new Set([...GST_RATES, line.taxRate])].map((rate) => <option key={rate} value={rate}>{rate}%</option>)}</select></Cell>
                  <Cell label="Amount (₹)"><span className="block py-2 text-sm font-semibold text-ink md:text-right">{formatInr(line.taxablePaise)}{tax ? <span className="block text-[11px] font-normal text-ink-faint">+ {formatInr(tax)} GST</span> : null}</span>
                    {line.discountPaise ? <button type="button" onClick={(event) => { event.preventDefault(); removeDiscount(line); }} title="Remove this discount" aria-label={`Remove the discount on product ${index + 1}`} className="block w-full text-[11px] font-medium text-ew-secondary hover:text-red-700 md:text-right">− {formatInr(enteredDiscount(line))} disc. ×</button> : null}</Cell>
                  <div className="col-span-2 flex items-center justify-end gap-1 md:col-span-1 md:pt-1.5">
                    <button type="button" onClick={() => removeLine(line.id)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" aria-label={`Remove product ${index + 1}`} title="Remove"><Icon name="trash" className="h-4 w-4" /></button>
                  </div>
                  {lineError('description') || lineError('hsn') || lineError('quantity') || lineError('taxablePaise') || lineError('unitPricePaise') ? <p className="col-span-2 text-xs text-red-600 md:col-span-9">{lineError('description') || lineError('hsn') || lineError('quantity') || lineError('taxablePaise') || lineError('unitPricePaise')}</p> : null}
                </div>
              );
            })}
          </div></div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <button type="button" onClick={() => addLine()} className="inline-flex items-center gap-1.5 rounded-xl border border-ew-secondary px-3.5 py-2 text-sm font-semibold text-ew-primary hover:bg-ew-mint"><Icon name="plus" className="h-4 w-4" />Add item</button>
            {choices.length ? (
              <select aria-label="Add a saved product" value="" onChange={(event) => { const choice = choices.find((item) => item.key === event.target.value); if (choice) addLine(choice); }} className="h-10 max-w-full rounded-xl border border-ew-line bg-white px-3 text-sm text-ink">
                <option value="">+ Add from saved products…</option>
                {choices.map((choice) => <option key={choice.key} value={choice.key}>{choice.name} · HSN {choice.product.hsn}{choiceRate(choice) ? ` · ${formatInr(choiceRate(choice))}${choice.product.rateIncludesTax ? ' incl. GST' : ''}` : ''}{inHand(choice) === undefined ? '' : ` · Stock ${inHand(choice)}`}</option>)}
              </select>
            ) : <SecondaryButton href="/app/products" icon="box">Add products or upload a CSV</SecondaryButton>}
          </div>
        </Block>

        <Block n={4} title="Additional charges & cash discount" optional>
          <InvoiceCharges key={invoice.id} invoice={invoice} subtotal={totals.subtotal} onChange={patch} />
        </Block>

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <Block n={5} title="Notes" optional>
            <label htmlFor="f-notes" className="sr-only">Notes (printed on invoice)</label>
            <textarea id="f-notes" value={invoice.notes} onChange={(event) => patch({ notes: event.target.value })} rows={3} placeholder="Payment terms, delivery notes… (printed on the invoice)" className="w-full rounded-xl border border-ew-line bg-white px-3.5 py-2.5 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
            {banks.length ? (
              <FormSelect id="f-bank" label="Bank details on invoice" value={invoice.bank?.id ?? NO_BANK} options={[...banks.map((bank) => ({ value: bank.id, label: `${bank.bankName} · A/c ${bank.accountNumber} · ${bank.ifsc}` })), { value: NO_BANK, label: 'Do not print bank details' }]} onChange={(event) => { const bank = banks.find((item) => item.id === event.target.value); patch({ bank: bank ? invoiceBank(bank) : null }); }} />
            ) : <p className="text-xs text-ink-faint">No bank account saved in your business profile, so none is printed.</p>}
          </Block>
          <div className="grid content-start gap-1.5 self-start rounded-xl border border-ew-line bg-ew-bg p-4 text-sm">
            {totals.chargesTaxable ? <><Total label="Goods value" value={formatInr(totals.goodsTaxable)} /><Total label="Additional charges" value={formatInr(totals.chargesTaxable)} /></> : null}
            {totals.cashDiscount ? <Total label="Cash discount" value={`−${formatInr(totals.cashDiscount)}`} /> : null}
            <Total label="Taxable value" value={formatInr(totals.taxable)} />
            {invoice.supplyType === 'intra' ? <><Total label="CGST" value={formatInr(totals.cgst)} /><Total label="SGST" value={formatInr(totals.sgst)} /></> : <Total label="IGST" value={formatInr(totals.igst)} />}
            {totals.roundOff ? <Total label="Round off" value={formatRoundOff(totals.roundOff)} /> : null}
            <div className="mt-1 flex items-center justify-between rounded-lg bg-ew-mint px-3 py-2.5 text-base font-bold text-ink"><span>Total amount</span><span>{formatInr(totals.total)}</span></div>
            <p className="text-[11px] text-ink-faint">Tax is calculated per line{totals.chargesTaxable ? ' and charge' : ''}; the total is rounded to the nearest rupee.</p>
          </div>
        </div>

        {attempted && issues.length ? <Notice tone="danger" title={`${issues.length} item${issues.length === 1 ? '' : 's'} to fix`}>{issues.slice(0, 4).map((issue) => issue.message).join(' · ')}</Notice> : null}

        {showSaved ? (
          <div className="grid gap-3 rounded-2xl border border-ew-mint-strong bg-ew-mint p-4">
            <p className="flex items-center gap-2 font-semibold text-ink"><Icon name="checkCircle" className="h-5 w-5 text-ew-secondary" />{saved.documentType} {saved.invoiceNumber} saved.{isProforma(saved) ? '' : needsEinvoice ? ' Generate the e-invoice now?' : ' Do you need an e-way bill?'}</p>
            {needsEinvoice ? (
              <>
                <p className="text-sm text-ink-soft">The IRN and QR code for this B2B invoice. With the transport details filled, the e-way bill is made in the same step. You can also generate it later from this invoice.</p>
                <div><GoldButton href={`/app/einvoice?invoice=${encodeURIComponent(saved.id)}`} icon="fileCheck">Generate e-invoice now</GoldButton></div>
                <p className="border-t border-ew-mint-strong pt-3 font-semibold text-ink">Only an e-way bill?</p>
              </>
            ) : null}
            {isProforma(saved) ? null : (
              <>
                <p className="text-sm text-ink-soft">Usually needed when goods worth more than ₹50,000 move. You can also generate it later from this invoice.</p>
                <div className="flex flex-wrap gap-2">
                  {needsEinvoice ? <SecondaryButton icon="zap" onClick={() => void answerEwb('now')}>Yes, generate e-way bill now</SecondaryButton> : <GoldButton icon="zap" onClick={() => void answerEwb('now')}>Yes, generate e-way bill now</GoldButton>}
                  <SecondaryButton icon="clock" onClick={() => void answerEwb('later')}>Yes, but later</SecondaryButton>
                  <SecondaryButton icon="ban" onClick={() => void answerEwb('no')}>No, not required</SecondaryButton>
                </div>
              </>
            )}
            <div className="flex flex-wrap gap-2 border-t border-ew-mint-strong pt-3">
              <SecondaryButton icon="plus" onClick={startNew}>New invoice</SecondaryButton>
              <SecondaryButton href={`/app/sales-invoice/view?id=${encodeURIComponent(saved.id)}`} icon="eye">Open invoice</SecondaryButton>
            </div>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <SecondaryButton icon="eye" onClick={openPreview} size="lg">Preview</SecondaryButton>
            {invoice.status !== 'ready' ? <SecondaryButton icon="download" loading={busy === 'draft'} disabled={Boolean(busy)} onClick={() => void saveDraft()} size="lg">Save as Draft</SecondaryButton> : null}
            {mode === 'page' ? (
              <>
                <PrimaryButton icon="save" loading={busy === 'save'} disabled={Boolean(busy)} onClick={() => void save()} size="lg">{returnTo === 'ewb' ? 'Save & continue to e-way bill' : invoice.status === 'ready' ? 'Save changes' : 'Save Invoice'}</PrimaryButton>
                {returnTo === 'ewb' ? null : <PrimaryButton icon="truck" loading={busy === 'ewb'} disabled={Boolean(busy)} onClick={() => void saveAndGenerate()} size="lg">Save &amp; generate e-way bill</PrimaryButton>}
              </>
            ) : (
              <PrimaryButton icon="arrowRight" loading={busy === 'ewb'} disabled={Boolean(busy)} onClick={() => void saveAndGenerate()} size="lg">Save invoice &amp; continue</PrimaryButton>
            )}
          </div>
        )}
      </section>

      <aside className="grid gap-3 xl:sticky xl:top-24">
        <div className="overflow-hidden rounded-2xl border border-ew-line bg-white shadow-sm">
          <div className="flex items-center justify-between gap-2 border-b border-ew-line bg-ew-mint px-4 py-3">
            <h2 className="flex items-center gap-2 font-bold text-ink"><Icon name="file" className="h-5 w-5 text-ew-primary" />Invoice Preview</h2>
            <Pill tone="green"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-ew-secondary" />Live Preview</Pill>
          </div>
          <div className="max-h-none overflow-auto xl:max-h-[calc(100dvh-220px)]"><InvoicePaper invoice={invoice} /></div>
          <div className="border-t border-ew-line p-3">
            {invoice.unsaved ? (
              <p className="text-xs text-ink-soft">Save the invoice to download it as PDF, print it or share it on WhatsApp.</p>
            ) : <DocumentActions doc={{ kind: 'invoice', invoice }} show={['download', 'print', 'whatsapp']} />}
          </div>
        </div>
      </aside>

      {previewing ? (
        <Modal title={`Preview · ${invoicePdfLabel(invoice)}`} subtitle="Check everything before saving. This is how it prints." onClose={() => setPreviewing(false)} size="xl"
          footer={<><SecondaryButton icon="pencil" onClick={() => setPreviewing(false)}>Edit</SecondaryButton>{mode === 'page' && !saved ? <PrimaryButton icon="save" onClick={() => { setPreviewing(false); void save(); }}>{invoice.status === 'ready' ? 'Save changes' : 'Save Invoice'}</PrimaryButton> : null}</>}>
          <InvoicePaper invoice={invoice} className="rounded-lg" />
        </Modal>
      ) : null}
    </div>
  );
}

function Block({ n, title, optional, action, children }: { n: number; title: string; optional?: boolean; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-ink">{n}. {title}{optional ? <span className="ml-1 text-sm font-normal text-ink-soft">(optional)</span> : null}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function Cell({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-medium text-ink-soft md:hidden">{label}</span>
      {children}
    </label>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-3"><span className="text-ink-soft">{label}</span><span className="font-medium text-ink">{value}</span></div>;
}

