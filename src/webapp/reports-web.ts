/**
 * Web report tables built on the app's report rules (./shared/reports: which invoices count,
 * credit notes subtract, delivery challans are not sales, drafts left out). Pure, unit-tested.
 */
import { financialYear, invoiceTotals, type EwbRecord, type Invoice } from './shared/domain';
import { ledgerSign } from './shared/ledger';
import { partyOf, salesSummary } from './shared/reports';

export type PartyRow = { name: string; gstin: string; count: number; taxable: number; tax: number; total: number };
export type MonthRow = { month: string; label: string; count: number; taxable: number; tax: number; total: number; ewbs: number };

/** Sales per party (largest first), with the same sign rules as the app's sales summary. */
export function partyWise(invoices: Invoice[]): PartyRow[] {
  const groups = new Map<string, Invoice[]>();
  for (const invoice of invoices) {
    const party = partyOf(invoice);
    const key = party.gstin.trim().toUpperCase() || party.name.trim().toLowerCase() || '—';
    groups.set(key, [...(groups.get(key) ?? []), invoice]);
  }
  return [...groups.values()]
    .map((group) => {
      const sum = salesSummary(group);
      const party = partyOf(group[0]!);
      return { name: party.name.trim() || '—', gstin: party.gstin.trim(), count: sum.count, taxable: sum.taxable, tax: sum.cgst + sum.sgst + sum.igst, total: sum.total };
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

const monthLabel = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const istDay = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 10);

/** Every month from `from` to `to` (YYYY-MM-DD), with sales and e-way bills in it (months with nothing show 0). */
export function monthWise(invoices: Invoice[], ewbs: EwbRecord[], from: string, to: string): MonthRow[] {
  const rows: MonthRow[] = [];
  let year = Number(from.slice(0, 4));
  let month = Number(from.slice(5, 7));
  const end = to.slice(0, 7);
  for (let guard = 0; guard < 240; guard += 1) {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    if (key > end) break;
    const inMonth = invoices.filter((invoice) => invoice.invoiceDate.slice(0, 7) === key);
    const sum = salesSummary(inMonth);
    rows.push({
      month: key,
      label: monthLabel(key),
      count: sum.count,
      taxable: sum.taxable,
      tax: sum.cgst + sum.sgst + sum.igst,
      total: sum.total,
      ewbs: ewbs.filter((ewb) => ewb.status !== 'cancelled' && istDay(ewb.generatedAt).slice(0, 7) === key).length,
    });
    month += 1;
    if (month > 12) { month = 1; year += 1; }
  }
  return rows;
}

/** Financial years from the earliest invoice (or this year) up to this year, newest first. */
export function financialYearOptions(invoices: Pick<Invoice, 'invoiceDate'>[], todayIso: string) {
  const current = Number(financialYear(todayIso).from.slice(0, 4));
  const dates = invoices.map((invoice) => invoice.invoiceDate).filter((date) => /^\d{4}-\d{2}/.test(date));
  const earliest = dates.length ? Number(financialYear(dates.reduce((min, date) => (date < min ? date : min))).from.slice(0, 4)) : current;
  const years: ReturnType<typeof financialYear>[] = [];
  for (let start = current; start >= Math.min(earliest, current) && years.length < 10; start -= 1) years.push(financialYear(`${start}-04-01`));
  return years;
}

const cell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const rupees = (paise: number) => (paise / 100).toFixed(2);

/** The invoices of a report as CSV (rupees with 2 decimals), one row per invoice, for Excel / Tally. */
export function salesCsv(invoices: Invoice[]) {
  const header = ['Date', 'Invoice no.', 'Document type', 'Party', 'Party GSTIN', 'Place of supply', 'Taxable', 'CGST', 'SGST', 'IGST', 'Total', 'E-way bill'];
  const rows = invoices.map((invoice) => {
    const totals = invoiceTotals(invoice);
    const party = partyOf(invoice);
    const sign = ledgerSign(invoice) < 0 ? -1 : 1;
    return [invoice.invoiceDate, invoice.invoiceNumber, invoice.documentType || 'Tax invoice', party.name, party.gstin, invoice.placeOfSupply || invoice.buyerState, rupees(sign * totals.taxable), rupees(sign * totals.cgst), rupees(sign * totals.sgst), rupees(sign * totals.igst), rupees(sign * totals.total), invoice.ewbNumber ?? ''];
  });
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

/** The e-way bills of a report as CSV. */
export function ewbCsv(ewbs: EwbRecord[]) {
  const header = ['Generated', 'EWB no.', 'Invoice no.', 'Party', 'From state', 'To state', 'Vehicle', 'Value', 'Valid until', 'Status'];
  const rows = ewbs.map((ewb) => [istDay(ewb.generatedAt), ewb.ewbNumber, ewb.invoiceNumber, ewb.buyerName, ewb.fromState, ewb.toState, ewb.transport.vehicleNumber, rupees(ewb.totals.total), ewb.status === 'cancelled' ? '' : istDay(ewb.validUntil), ewb.status]);
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}
