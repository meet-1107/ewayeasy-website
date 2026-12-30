// Builds the free Excel formats in public/downloads/ (run: node scripts/make-excel-formats.mjs).
// Every format is written twice from the same function: <name>.xlsx with sample values and
// <name>-blank.xlsx with the inputs empty. The files are committed; re-run only when a layout changes.
// The page /invoice-format-excel quotes cell addresses (B12, F6, L6, F15 … M25, M32): do not move them.
// Formula cells also carry their result, so Protected View and phone previews show the totals.
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.EXCEL_OUT ? path.resolve(process.env.EXCEL_OUT) : path.join(ROOT, 'public', 'downloads');
fs.mkdirSync(OUT, { recursive: true });

const GREEN = 'FF174F39';
const LIGHT = 'FFEAF4EE';
const INPUT = 'FFFFFBEB';
const GREY = 'FF6B7A72';
// Indian digit grouping (1,66,970.00) on every computer, whatever its regional settings.
const MONEY = '[>=10000000]##\\,##\\,##\\,##0.00;[>=100000]##\\,##\\,##0.00;##,##0.00';
const DATE = 'dd-mm-yyyy';
const TEXT = '@'; // keeps leading zeros: 07, 0402
const thin = { style: 'thin', color: { argb: 'FFB9C7BF' } };
const box = { top: thin, left: thin, bottom: thin, right: thin };
const solid = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
const SITE = 'ewayeasy.in/invoice-format-excel';

const day = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const SAMPLE_DATE = day(2026, 11, 6);
const SELLER = ['Sample Pipes Pvt Ltd (Rajkot)', 'Plot 12, GIDC Estate, Rajkot, Gujarat 360004', '24ABCDE1234F1Z5', '24'];
const BUYER = ['Sample Traders (Pune)', '14, Market Yard Road, Pune, Maharashtra 411001', '27ABCDE1234F1Z0', '27'];
const ITEMS = [
  ['PVC pipe 110 mm, 6 m length', '3917', 100, 'PCS', 1250, 0, 18],
  ['PVC elbow 110 mm', '3917', 200, 'PCS', 85, 500, 18],
];

// ------------------------------------------------------------------ Amount in words
const ONES = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const upTo99 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));

/** Hidden sheet "Words": A1:A100 = 0 to 99, B1:B100 = the same in words; D and E = state codes and names. */
function wordsSheet(wb, withStates) {
  const ws = wb.addWorksheet('Words', { state: 'hidden' });
  for (let n = 0; n < 100; n++) ws.addRow([n, upTo99(n)]);
  if (withStates) STATES.forEach(([code, name], i) => { ws.getCell(`D${i + 1}`).value = code; ws.getCell(`D${i + 1}`).numFmt = TEXT; ws.getCell(`E${i + 1}`).value = name; });
}
/** Current GST state codes, and 97 for Other Territory. */
const STATES = [
  ['01', 'Jammu and Kashmir'],
  ['02', 'Himachal Pradesh'],
  ['03', 'Punjab'],
  ['04', 'Chandigarh'],
  ['05', 'Uttarakhand'],
  ['06', 'Haryana'],
  ['07', 'Delhi'],
  ['08', 'Rajasthan'],
  ['09', 'Uttar Pradesh'],
  ['10', 'Bihar'],
  ['11', 'Sikkim'],
  ['12', 'Arunachal Pradesh'],
  ['13', 'Nagaland'],
  ['14', 'Manipur'],
  ['15', 'Mizoram'],
  ['16', 'Tripura'],
  ['17', 'Meghalaya'],
  ['18', 'Assam'],
  ['19', 'West Bengal'],
  ['20', 'Jharkhand'],
  ['21', 'Odisha'],
  ['22', 'Chhattisgarh'],
  ['23', 'Madhya Pradesh'],
  ['24', 'Gujarat'],
  ['26', 'Dadra and Nagar Haveli and Daman and Diu'],
  ['27', 'Maharashtra'],
  ['29', 'Karnataka'],
  ['30', 'Goa'],
  ['31', 'Lakshadweep'],
  ['32', 'Kerala'],
  ['33', 'Tamil Nadu'],
  ['34', 'Puducherry'],
  ['35', 'Andaman and Nicobar Islands'],
  ['36', 'Telangana'],
  ['37', 'Andhra Pradesh'],
  ['38', 'Ladakh'],
  ['97', 'Other Territory'],
];
const stateName = (code) => STATES.find(([c]) => c === code)?.[1] ?? '';
/** Name of the state for the code in a cell: Rule 46 asks for it on an inter-state invoice. */
const stateNameFormula = (cell) => `IF(TRIM(${cell})="","",IFERROR(VLOOKUP(TRIM(${cell}),Words!$D$1:$E$${STATES.length},2,FALSE),""))`;
// [divide the total by, keep the remainder of, unit]
const PLACES = [[1e9, 100, 'Hundred'], [1e7, 100, 'Crore'], [1e5, 100, 'Lakh'], [1000, 100, 'Thousand'], [100, 10, 'Hundred'], [1, 100, '']];
/** Rupees in words for a whole-rupee total cell, up to 999 crore. Plain INDEX/INT/MOD: works in Excel 2010+, Google Sheets, LibreOffice and WPS. */
function wordsFormula(n) {
  const whole = (div) => `INT(${n}${div > 1 ? `/${div}` : ''})`;
  const part = ([div, mod, unit]) => {
    const digits = `MOD(${whole(div)},${mod})`;
    const word = `INDEX(Words!$B$1:$B$100,${digits}+1)`;
    if (unit === 'Crore') return `IF(${whole(div)}=0,"",IF(${digits}=0,"",${word}&" ")&"Crore ")`;
    return `IF(${digits}=0,"",${word}${unit && `&" ${unit} "`})`;
  };
  return `IF(${n}="","",IF(OR(${n}<0,${n}>=10000000000),"",IF(${whole(1)}=0,"Rupees Zero Only","Rupees "&TRIM(${PLACES.map(part).join('&')})&" Only")))`;
}
function inWords(n) {
  if (n === 0) return 'Rupees Zero Only';
  const two = (v, unit) => (v ? [`${upTo99(v)}${unit}`] : []);
  const crore = Math.floor(n / 1e7);
  const below100Crore = [
    ...two(Math.floor(crore / 100), ' Hundred'),
    ...two(crore % 100, ''),
    ...(crore ? ['Crore'] : []),
    ...two(Math.floor(n / 1e5) % 100, ' Lakh'),
    ...two(Math.floor(n / 1000) % 100, ' Thousand'),
    ...two(Math.floor(n / 100) % 10, ' Hundred'),
    ...two(n % 100, ''),
  ];
  return `Rupees ${below100Crore.join(' ')} Only`;
}

// ------------------------------------------------------------------ Sheet helpers
const round = (n, d = 2) => Number(`${Math.round(Number(`${n}e${d}`))}e-${d}`);
const sum = (list) => list.reduce((a, b) => a + b, 0);

function newBook({ title: name, sheet, widths, lastRow, headerRow, blank }) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'EwayEasy (ewayeasy.in)';
  wb.title = blank ? `${name} (blank)` : name;
  wb.calcProperties.fullCalcOnLoad = true;
  const ws = wb.addWorksheet(sheet);
  widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const lastCol = ws.getColumn(widths.length).letter;
  ws.pageSetup = {
    paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true,
    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
    printArea: `A$1:${lastCol}$${lastRow}`, // exceljs adds the $ before the columns
    printTitlesRow: `${headerRow}:${headerRow}`, // the item headings repeat on page 2
  };
  ws.properties.defaultRowHeight = 18;
  ws.views = [{ showGridLines: false }];
  ws.isBlank = blank;
  return { wb, ws };
}
function title(ws, range, text) {
  ws.mergeCells(range);
  const c = ws.getCell(range.split(':')[0]);
  c.value = text;
  c.font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };
  c.fill = solid(GREEN);
  c.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(c.row).height = 30;
}
function label(ws, addr, text, alignment) {
  const c = ws.getCell(addr);
  c.value = text;
  c.font = { bold: true, size: 10, color: { argb: 'FF2F3B35' } };
  c.alignment = { vertical: 'middle', ...alignment };
}
/** Plain text over a merged range. */
function note(ws, range, text, { font, align = 'center', top } = {}) {
  ws.mergeCells(range);
  const c = ws.getCell(range.split(':')[0]);
  c.value = text;
  if (font) c.font = font;
  c.alignment = { horizontal: align, vertical: 'middle' };
  if (top) c.border = { top: thin };
  return c;
}
/** Yellow cell. In the blank file it is empty, or holds opts.blank (defaults and placeholders). */
function input(ws, range, value, opts = {}) {
  if (range.includes(':')) ws.mergeCells(range);
  const c = ws.getCell(range.split(':')[0]);
  c.value = ws.isBlank ? opts.blank ?? null : value;
  c.fill = solid(INPUT);
  c.border = box;
  c.alignment = { vertical: 'middle', wrapText: true, ...(opts.align ? { horizontal: opts.align } : {}) };
  if (opts.numFmt) c.numFmt = opts.numFmt;
  if (opts.list) {
    c.dataValidation = {
      type: 'list', allowBlank: true, formulae: [`"${opts.list.join(',')}"`],
      showErrorMessage: true, errorTitle: 'Choose from the list', error: 'Pick one of the values in the list.',
    };
  }
  return c;
}
/** 2-digit state code: text, so 07 stays 07 and both codes always match. */
function stateCode(ws, range, value, align = 'center') {
  const c = input(ws, range, value, { align, numFmt: TEXT });
  c.dataValidation = {
    type: 'textLength', operator: 'equal', allowBlank: true, formulae: [2],
    showErrorMessage: true, errorTitle: 'State code', error: 'Type the 2-digit GST state code, for example 24 or 07.',
  };
}
/** White cell with a formula and its result (always empty text in the blank file). */
function calc(ws, addr, formula, result, opts = {}) {
  const c = ws.getCell(addr);
  c.value = { formula, result: ws.isBlank ? opts.blank ?? '' : result };
  if (opts.money) {
    c.numFmt = MONEY;
    c.alignment = { horizontal: 'right', vertical: 'middle', shrinkToFit: true };
  }
  return c;
}
function head(ws, row, headers) {
  headers.forEach((h, i) => {
    const c = ws.getRow(row).getCell(i + 1);
    c.value = h;
    c.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
    c.fill = solid(GREEN);
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    c.border = box;
  });
  ws.getRow(row).height = 32;
}
/** Item rows. cols: { col, key, kind: 'sr' | 'text' | 'code' | 'num' | 'money' | 'calc', formula(r), value(line) } in column order. */
function itemRows(ws, first, last, cols, lines) {
  for (let r = first; r <= last; r++) {
    const line = ws.isBlank ? undefined : lines[r - first];
    for (const k of cols) {
      const c = ws.getCell(`${k.col}${r}`);
      if (k.formula) c.value = { formula: k.formula(r), result: line ? k.value(line) : '' };
      else {
        c.value = line?.[k.key] ?? null;
        c.fill = solid(INPUT);
      }
      c.border = box;
      const money = k.kind === 'money' || k.kind === 'calc';
      if (money) c.numFmt = MONEY;
      if (k.kind === 'code') c.numFmt = TEXT;
      c.alignment = k.kind === 'text'
        ? { vertical: 'middle', wrapText: true } // long names wrap and the row grows
        : { vertical: 'middle', horizontal: money ? 'right' : 'center', shrinkToFit: true };
      if (k.key === 'gst') {
        c.dataValidation = {
          type: 'custom', allowBlank: true, formulae: [`OR(${k.col}${r}=0,${k.col}${r}=0.1,${k.col}${r}=0.25,${k.col}${r}>=1)`],
          showErrorMessage: true, errorTitle: 'GST rate', error: 'Type the rate as a number: 18, not 18%.',
        };
      }
    }
  }
}
/** Green "Total" row under the items. */
function totalRow(ws, T, first, last, labelTo, cols, totals) {
  const lastIndex = ws.getRow(first).cellCount;
  ws.mergeCells(`A${T}:${labelTo}${T}`);
  ws.getCell(`A${T}`).value = 'Total';
  for (const col of cols) calc(ws, `${col}${T}`, `IF(COUNT(${col}${first}:${col}${last})=0,"",SUM(${col}${first}:${col}${last}))`, totals[col], { money: true });
  for (let i = 1; i <= lastIndex; i++) {
    const c = ws.getRow(T).getCell(i);
    c.font = { bold: true };
    c.border = box;
    c.fill = solid(LIGHT);
  }
  ws.getCell(`A${T}`).alignment = { horizontal: 'right', vertical: 'middle' };
}
/** Totals block: rows = [name, formula, result, strong?]. An array formula entry of null makes a yellow input. */
function totalsBlock(ws, start, from, to, col, rows) {
  rows.forEach(({ name, formula, result, strong, value, numFmt = MONEY }, i) => {
    const r = start + i;
    ws.mergeCells(`${from}${r}:${to}${r}`);
    const n = ws.getCell(`${from}${r}`);
    n.value = name;
    n.alignment = { horizontal: 'right', vertical: 'middle' };
    const c = formula ? calc(ws, `${col}${r}`, formula, result, { money: true }) : input(ws, `${col}${r}`, value, { align: 'right', numFmt });
    c.border = box;
    if (strong) {
      n.font = { bold: true };
      c.font = { bold: true, size: 12 };
      c.fill = solid(LIGHT);
    }
  });
}
function amountInWords(ws, row, range, totalCell, total) {
  label(ws, `A${row}`, 'Amount in words');
  ws.mergeCells(range);
  const c = calc(ws, range.split(':')[0], wordsFormula(totalCell), inWords(total));
  c.border = box;
  c.alignment = { vertical: 'middle', wrapText: true };
}
function signature(ws, row, from, to, sellerName) {
  ws.mergeCells(`${from}${row}:${to}${row}`);
  const c = calc(ws, `${from}${row}`, 'IF(TRIM(A4)="","",CONCATENATE("For ",A4))', `For ${sellerName}`);
  c.alignment = { horizontal: 'center', vertical: 'middle', shrinkToFit: true };
  note(ws, `${from}${row + 3}:${to}${row + 3}`, 'Authorised signatory', { top: true });
}
function credit(ws, range, what) {
  const text = `Free ${what} by EwayEasy · ${SITE}${ws.isBlank ? '' : ' · Sample values are illustrative; replace them with your own.'}`;
  note(ws, range, text, { align: 'left', font: { italic: true, size: 8, color: { argb: GREY } } });
}
const SECTION = { vertical: 'bottom' }; // heading of the buyer block: a taller row with the text at the bottom
const spacers = (ws, rows) => rows.forEach((r) => { ws.getRow(r).height = 8; });

const STATE_CODES = `GST state codes: ${STATES.map((x) => x.join(' ')).join(', ')}.`;
const YELLOW = 'Light yellow cells are for your input. White cells contain formulas: do not type over them.';
const MORE_ROWS = 'Need more rows? Select a whole item row by its row number, copy it, right-click a row number in the middle of the list and choose "Insert Copied Cells". Totals and the print area grow by themselves, and the item headings repeat on page 2.';
const PRINT = 'To save as PDF: File > Save As > PDF (in Google Sheets: File > Download > PDF). The page is already set to A4, one page wide.';
const wordsHelp = (cell) => `The amount in words (cell ${cell}) writes itself from the total, in crore, lakh and thousand. It uses the hidden sheet "Words": do not delete that sheet.`;

function guideSheet(wb, lines) {
  const ws = wb.addWorksheet('How to use');
  ws.getColumn(1).width = 110;
  ws.views = [{ showGridLines: false }];
  ws.pageSetup = { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  lines.filter(Boolean).forEach((l, i) => {
    const c = ws.getCell(`A${i + 1}`);
    c.value = l;
    c.alignment = { wrapText: true, vertical: 'top' };
    if (i === 0) c.font = { bold: true, size: 14, color: { argb: GREEN } };
  });
}
async function save(wb, name, blank, { states = false } = {}) {
  wordsSheet(wb, states);
  await wb.xlsx.writeFile(path.join(OUT, `${name}${blank ? '-blank' : ''}.xlsx`));
}

// ------------------------------------------------------------------ GST form: tax invoice, proforma, quotation
// Same grid for all three: items in rows 15-24, totals in row 25, invoice total in M32, words in A28.
async function gstForm(blank, o) {
  const { wb, ws } = newBook({ title: o.bookTitle, sheet: o.sheet, widths: [6, 31, 10, 8, 7, 11, 11, 15, 7, 11, 11, 11, 15], lastRow: 42, headerRow: 14, blank });
  const [sellerName, sellerAddress, sellerGstin, sellerState] = SELLER;
  const [buyerName, buyerAddress, buyerGstin, buyerState] = o.buyer;

  title(ws, 'A1:M1', o.title);
  note(ws, 'A2:M2', o.subtitle.text, o.subtitle);

  // Seller and document details
  label(ws, 'A3', 'Seller');
  input(ws, 'A4:F4', sellerName);
  input(ws, 'A5:F5', sellerAddress);
  label(ws, 'A6', 'GSTIN'); input(ws, 'B6:C6', sellerGstin);
  label(ws, 'D6', 'State code', { indent: 1 }); stateCode(ws, 'F6', sellerState);
  label(ws, 'H3', `${o.doc} details`);
  label(ws, 'H4', `${o.doc} no.`); input(ws, 'J4:M4', o.number, { numFmt: TEXT });
  label(ws, 'H5', `${o.doc} date`); input(ws, 'J5:M5', SAMPLE_DATE, { numFmt: DATE, align: 'left' });
  label(ws, 'H6', 'Place of supply (state code)'); stateCode(ws, 'L6:M6', buyerState);
  ws.mergeCells('J6:K6');
  Object.assign(calc(ws, 'J6', stateNameFormula('L6'), stateName(buyerState)), { font: { size: 9 }, border: box, alignment: { vertical: 'middle', wrapText: true } });
  label(ws, 'H7', o.row7.name); input(ws, 'J7:M7', o.row7.value, o.row7);

  // Buyer / ship to
  label(ws, 'A8', o.buyerLabel, SECTION);
  input(ws, 'A9:F9', buyerName);
  input(ws, 'A10:F10', buyerAddress);
  label(ws, 'A11', 'GSTIN'); input(ws, 'B11:C11', buyerGstin);
  label(ws, 'D11', 'State code', { indent: 1 }); stateCode(ws, 'F11', buyerState);
  label(ws, 'H8', o.shipLabel, SECTION);
  ws.getRow(6).height = 24; // the longest state name (code 26) needs two lines
  ws.getRow(8).height = 18;
  input(ws, 'H9:M10', o.ship);
  ws.getRow(5).height = 30; // room for two-line addresses
  ws.getRow(10).height = 30;

  // Supply type
  const intra = sellerState === buyerState;
  label(ws, 'A12', 'Tax');
  ws.mergeCells('B12:F12');
  calc(ws, 'B12', 'IF(OR(TRIM(F6)="",TRIM(L6)=""),IF(COUNT(D15:D24)=0,"","Enter both state codes: F6 and L6"),IF(TRIM(F6)=TRIM(L6),"Intra-state: CGST + SGST","Inter-state: IGST"))', intra ? 'Intra-state: CGST + SGST' : 'Inter-state: IGST');
  ws.getCell('B12').font = { bold: true, color: { argb: GREEN } };
  ws.getCell('B12').alignment = { vertical: 'middle' };
  ws.getRow(13).height = 4.4;

  // Items
  const H = 14, first = 15, last = 24, T = 25;
  head(ws, H, ['Sr', 'Description of goods / services', 'HSN/SAC', 'Qty', 'Unit', 'Rate (₹)', 'Discount (₹)', 'Taxable value (₹)', 'GST %', 'CGST (₹)', 'SGST (₹)', 'IGST (₹)', 'Line total (₹)']);
  const lines = o.items.map(([name, hsn, qty, unit, rate, discount, gst], i) => {
    const taxable = round(qty * rate - discount);
    const cgst = intra ? round((taxable * gst) / 200) : 0;
    const igst = intra ? 0 : round((taxable * gst) / 100);
    return { sr: i + 1, name, hsn, qty, unit, rate, discount, taxable, gst, cgst, sgst: cgst, igst, total: round(taxable + cgst * 2 + igst) };
  });
  const same = 'TRIM($F$6)=TRIM($L$6)';
  itemRows(ws, first, last, [
    { col: 'A', kind: 'sr', formula: (r) => `IF(B${r}="","",ROW()-${H})`, value: (l) => l.sr },
    { col: 'B', kind: 'text', key: 'name' },
    { col: 'C', kind: 'code', key: 'hsn' },
    { col: 'D', kind: 'num', key: 'qty' },
    { col: 'E', kind: 'num', key: 'unit' },
    { col: 'F', kind: 'money', key: 'rate' },
    { col: 'G', kind: 'money', key: 'discount' },
    { col: 'H', kind: 'calc', formula: (r) => `IF(D${r}="","",ROUND(D${r}*F${r}-IF(G${r}="",0,G${r}),2))`, value: (l) => l.taxable },
    { col: 'I', kind: 'num', key: 'gst' },
    { col: 'J', kind: 'calc', formula: (r) => `IF(H${r}="","",IF(${same},ROUND(H${r}*I${r}/200,2),0))`, value: (l) => l.cgst },
    { col: 'K', kind: 'calc', formula: (r) => `IF(H${r}="","",IF(${same},ROUND(H${r}*I${r}/200,2),0))`, value: (l) => l.sgst },
    { col: 'L', kind: 'calc', formula: (r) => `IF(H${r}="","",IF(${same},0,ROUND(H${r}*I${r}/100,2)))`, value: (l) => l.igst },
    { col: 'M', kind: 'calc', formula: (r) => `IF(H${r}="","",H${r}+J${r}+K${r}+L${r})`, value: (l) => l.total },
  ], lines);
  const totals = { H: sum(lines.map((l) => l.taxable)), J: sum(lines.map((l) => l.cgst)), K: sum(lines.map((l) => l.sgst)), L: sum(lines.map((l) => l.igst)), M: sum(lines.map((l) => l.total)) };
  totalRow(ws, T, first, last, 'G', ['H', 'J', 'K', 'L', 'M'], totals);
  spacers(ws, [26]);
  const total = round(totals.M, 0);
  const advance = o.advance ? round((total * o.advance) / 100, 0) : 0;
  totalsBlock(ws, 27, 'J', 'L', 'M', [
    { name: 'Taxable value', formula: `H${T}`, result: totals.H },
    { name: 'CGST', formula: `J${T}`, result: totals.J },
    { name: 'SGST', formula: `K${T}`, result: totals.K },
    { name: 'IGST', formula: `L${T}`, result: totals.L },
    { name: 'Round off', formula: `IF(M${T}="","",ROUND(M${T},0)-M${T})`, result: round(total - totals.M) },
    { name: `${o.doc} total (₹)`, formula: `IF(M${T}="","",ROUND(M${T},0))`, result: total, strong: true },
    ...(o.advance ? [
      { name: 'Advance %', value: o.advance, numFmt: 'General' },
      { name: 'Advance to pay now (₹)', formula: 'IF(OR(M32="",M33=""),"",ROUND(M32*IF(M33<=1,M33,M33/100),0))', result: advance, strong: true },
      { name: 'Balance (₹)', formula: 'IF(M34="","",M32-M34)', result: total - advance },
    ] : []),
  ]);

  // Left side: words and two text boxes
  amountInWords(ws, 27, 'A28:H29', 'M32', total);
  o.boxes.forEach(([name, value, blankValue], i) => {
    label(ws, `A${30 + i * 3}`, name);
    input(ws, `A${31 + i * 3}:H${32 + i * 3}`, value, { blank: blankValue });
  });
  spacers(ws, [36, 41]);
  signature(ws, 37, 'J', 'M', sellerName);
  if (o.acceptance) {
    note(ws, 'A37:F37', o.acceptance[0], { align: 'left' });
    note(ws, 'A40:F40', o.acceptance[1], { top: true });
  }
  credit(ws, 'A42:M42', o.credit);
  guideSheet(wb, o.guide);
  await save(wb, o.file, blank, { states: true });
}

const BANK = 'Bank: Sample Bank · A/c no: 000000000000 · IFSC: SAMP0000000 · UPI: sample@upi';
const BANK_BLANK = 'Bank:                              A/c no:                              IFSC:                         UPI:';
const italic = { italic: true, size: 9 };

const gstInvoice = (blank) => gstForm(blank, {
  file: 'gst-invoice-format', bookTitle: 'GST Tax Invoice Format', sheet: 'GST Invoice', doc: 'Invoice',
  title: 'TAX INVOICE', subtitle: { text: 'Original for recipient', align: 'right', font: italic },
  number: 'RPM/26-27/0001', row7: { name: 'Reverse charge', value: 'No', blank: 'No', list: ['No', 'Yes'] },
  buyerLabel: 'Bill to (buyer)', shipLabel: 'Ship to (if different)', ship: 'Same as bill to', buyer: BUYER, items: ITEMS,
  boxes: [
    ['Bank details', BANK, BANK_BLANK],
    ['Terms', 'Goods once sold will not be taken back. Interest at 18% p.a. on payments delayed beyond 30 days. Subject to Rajkot jurisdiction.', 'Goods once sold will not be taken back. Payment due within ____ days. Subject to ____________ jurisdiction.'],
  ],
  credit: 'GST invoice format',
  guide: [
    'How to use this GST invoice format',
    `1. ${blank ? 'Enter' : 'Replace the sample seller details with yours:'}${blank ? ' your' : ''} business name, address, GSTIN and your 2-digit state code (cell F6).`,
    '2. Enter the invoice number (unique for the financial year, up to 16 characters, letters, numbers, - and / only) and the date.',
    '3. Enter the place of supply as a 2-digit state code (cell L6). If it matches your state code, CGST + SGST are charged; if not, IGST is charged. Cell B12 shows which, and the name of the state appears next to the code.',
    '4. Fill the buyer (bill to) details and GSTIN. Use "Ship to" if goods go to a different address.',
    '5. Fill one row per item: description, HSN/SAC, quantity, unit, rate, any discount and the GST rate (type 18, not 18%). Taxable value, tax, line total and invoice total calculate automatically.',
    `6. ${wordsHelp('A28')}`,
    '7. Add bank details and terms, then save as PDF or print on A4.',
    YELLOW, MORE_ROWS, PRINT, STATE_CODES,
    'Need buyer details filled from GSTIN and an e-way bill from the same invoice? Use the EwayEasy Android app. Prefer not to use Excel? Make the invoice online free at ewayeasy.in/invoice-generator.',
    'This format is a starting point. Check current GST rules (CGST Rules, Rule 46) and whether e-invoicing applies to your business.',
  ],
});

const proforma = (blank) => gstForm(blank, {
  file: 'proforma-invoice-format', bookTitle: 'Proforma Invoice Format', sheet: 'Proforma Invoice', doc: 'Proforma',
  title: 'PROFORMA INVOICE', subtitle: { text: 'This is not a tax invoice', font: { bold: true, size: 10, color: { argb: GREEN } } },
  number: 'PI/26-27/0001', row7: { name: 'Valid until', value: day(2026, 11, 21), numFmt: DATE, align: 'left' },
  buyerLabel: 'Buyer', shipLabel: 'Ship to (if different)', ship: 'Same as buyer', buyer: BUYER, items: ITEMS, advance: 50,
  boxes: [
    ['Bank details for the advance', BANK, BANK_BLANK],
    ['Terms', 'Goods will be dispatched after the advance is received. The tax invoice will be issued at the time of supply.', 'Goods will be dispatched after the advance is received. The tax invoice will be issued at the time of supply.'],
  ],
  credit: 'proforma invoice format',
  guide: [
    'How to use this proforma invoice format',
    '1. A proforma invoice tells the buyer what the final bill will be, usually to ask for an advance or to help the buyer arrange payment. It is not a tax invoice, so the buyer cannot claim input tax credit from it. For services, GST can be due when you receive an advance: check the current rule.',
    '2. Enter your business name, address, GSTIN and 2-digit state code (cell F6), then the buyer details.',
    '3. Enter the proforma number, the date and the "Valid until" date (cell J7). Keep these numbers in their own series, separate from your tax invoices.',
    '4. Enter the place of supply as a 2-digit state code (cell L6). If it matches your state code the sheet shows CGST + SGST; if not, IGST. Cell B12 shows which, and the name of the state appears next to the code.',
    '5. Fill one row per item. Taxable value, tax and totals calculate automatically. Type the GST rate as 18, not 18%.',
    '6. Enter the advance you want in cell M33, for example 50. The advance to pay now (M34) and the balance (M35) calculate from the total. Leave M33 empty if you do not ask for an advance.',
    `7. ${wordsHelp('A28')}`,
    '8. When you supply the goods or services, issue a proper tax invoice with its own number.',
    YELLOW, MORE_ROWS, PRINT, STATE_CODES,
    'Need the tax invoice next? Use the GST invoice format from the same page, or make it online free at ewayeasy.in/invoice-generator.',
  ],
});

const quotation = (blank) => gstForm(blank, {
  file: 'quotation-format-excel', bookTitle: 'Quotation Format', sheet: 'Quotation', doc: 'Quotation',
  title: 'QUOTATION', subtitle: { text: 'Price quotation. This is not a tax invoice.', align: 'right', font: italic },
  number: 'QT/26-27/0001', row7: { name: 'Valid until', value: day(2026, 11, 21), numFmt: DATE, align: 'left' },
  buyerLabel: 'Quotation for (customer)', shipLabel: 'Delivery address (if different)', ship: 'Site: Sample Heights, Ring Road, Surat, Gujarat 395002',
  buyer: ['Sample Builders (Surat)', '21, Textile Market Road, Surat, Gujarat 395002', '24ABCDE1234F2Z5', '24'], items: ITEMS,
  boxes: [
    ['Delivery terms', 'Delivery within 7 days of the confirmed order. Freight up to Surat included; unloading by the customer.', 'Delivery within ____ days of the confirmed order. Freight: included / extra.'],
    ['Payment terms', '50% advance with the order, balance before dispatch. Prices are valid until the date shown above.', '____% advance with the order, balance ____________. Prices are valid until the date shown above.'],
  ],
  acceptance: ['We accept this quotation and its terms.', 'Accepted by customer: name, signature and date'],
  credit: 'quotation format',
  guide: [
    'How to use this quotation format',
    '1. Enter your business name, address, GSTIN and 2-digit state code (cell F6), then the customer details. Leave GSTIN empty if the customer is not registered.',
    '2. Enter the quotation number, the date and the "Valid until" date (cell J7), so an old price cannot be held against you.',
    '3. Enter the place of supply as a 2-digit state code (cell L6). If it matches your state code the sheet shows CGST + SGST; if not, IGST. Cell B12 shows which, and the name of the state appears next to the code.',
    '4. Fill one row per item. Taxable value, tax and totals calculate automatically. Type the GST rate as 18, not 18%.',
    '5. Write the delivery terms (cell A31) and the payment terms (cell A34) clearly: days, freight, advance and balance.',
    `6. ${wordsHelp('A28')}`,
    '7. Send the PDF. Ask the customer to sign the acceptance line and return a copy, then keep it with the order.',
    '8. A quotation is only an offer. Issue a tax invoice when you supply the goods or services. Not registered under GST? Leave the GST % column empty.',
    YELLOW, MORE_ROWS, PRINT, STATE_CODES,
    'Need the invoice next? Use the GST invoice format from the same page, or make it online free at ewayeasy.in/invoice-generator.',
  ],
});

// ------------------------------------------------------------------ Bill without GST
async function simpleBill(blank) {
  const { wb, ws } = newBook({ title: 'Bill Format without GST', sheet: 'Bill', widths: [6, 40, 10, 9, 13, 16], lastRow: 41, headerRow: 12, blank });

  title(ws, 'A1:F1', 'BILL');
  label(ws, 'A3', 'From');
  input(ws, 'A4:C4', 'Sample Kirana Store');
  input(ws, 'A5:C5', 'Shop 3, Station Road, Jamnagar 361001');
  input(ws, 'A6:C6', 'Phone: 90000 00000');
  label(ws, 'D3', 'Bill no.', { indent: 1 }); input(ws, 'E3:F3', 'B-0001', { numFmt: TEXT });
  label(ws, 'D4', 'Date', { indent: 1 }); input(ws, 'E4:F4', SAMPLE_DATE, { numFmt: DATE, align: 'left' });
  label(ws, 'A8', 'Bill to');
  input(ws, 'A9:C9', 'Customer name');
  input(ws, 'A10:C10', 'Address or phone (optional)');
  ws.getRow(5).height = 30;
  ws.getRow(10).height = 30;
  spacers(ws, [2, 7, 11]);

  const H = 12, first = 13, last = 24, T = 25;
  head(ws, H, ['Sr', 'Item / description', 'Qty', 'Unit', 'Rate (₹)', 'Amount (₹)']);
  const lines = [['Basmati rice 5 kg bag', 4, 'BAG', 640], ['Sunflower oil 1 L', 6, 'LTR', 165]]
    .map(([name, qty, unit, rate], i) => ({ sr: i + 1, name, qty, unit, rate, amount: round(qty * rate) }));
  itemRows(ws, first, last, [
    { col: 'A', kind: 'sr', formula: (r) => `IF(B${r}="","",ROW()-${H})`, value: (l) => l.sr },
    { col: 'B', kind: 'text', key: 'name' },
    { col: 'C', kind: 'num', key: 'qty' },
    { col: 'D', kind: 'num', key: 'unit' },
    { col: 'E', kind: 'money', key: 'rate' },
    { col: 'F', kind: 'calc', formula: (r) => `IF(C${r}="","",ROUND(C${r}*E${r},2))`, value: (l) => l.amount },
  ], lines);
  const subtotal = sum(lines.map((l) => l.amount));
  const total = round(subtotal, 0);
  totalsBlock(ws, T, 'D', 'E', 'F', [
    { name: 'Subtotal', formula: `IF(COUNT(F${first}:F${last})=0,"",SUM(F${first}:F${last}))`, result: subtotal },
    { name: 'Discount', value: null },
    { name: 'Other charges', value: null },
    { name: 'Total (₹)', formula: `IF(F${T}="","",ROUND(F${T}-IF(F${T + 1}="",0,F${T + 1})+IF(F${T + 2}="",0,F${T + 2}),0))`, result: total, strong: true },
  ]);
  spacers(ws, [29, 40]);
  amountInWords(ws, 30, 'A31:F31', 'F28', total);
  ws.getRow(31).height = 32;
  label(ws, 'A32', 'Payment');
  input(ws, 'A33:F33', 'Cash / UPI: sample@upi', { blank: 'Cash / UPI:' });
  label(ws, 'A34', 'Declaration (optional)');
  input(ws, 'A35:F36', 'Seller not registered under GST. No GST charged.', { blank: 'Seller not registered under GST. No GST charged.' });
  note(ws, 'D39:F39', 'Signature', { top: true });
  credit(ws, 'A41:F41', 'bill format');

  guideSheet(wb, [
    'How to use this bill format (without GST)',
    '1. For sellers who are not registered under GST. A registered seller must not issue a plain bill for a taxable supply: use the GST invoice format instead.',
    `2. ${blank ? 'Enter your' : 'Replace the sample'} shop details, bill number and date. Keep bill numbers in one running series.`,
    '3. Fill one row per item: description, quantity, unit and rate. Amounts, subtotal and total calculate automatically.',
    '4. Enter any discount or other charges in the yellow cells next to the totals (F26 and F27). The total is rounded to the nearest rupee.',
    `5. ${wordsHelp('A31')}`,
    '6. Composition taxpayers and sellers of exempt goods issue a bill of supply, not this bill: use the bill of supply format from the same page.',
    YELLOW, MORE_ROWS, PRINT,
    'Prefer a ready PDF without Excel? Make a bill online free at ewayeasy.in/invoice-generator (choose Without GST).',
  ]);
  await save(wb, 'bill-format-without-gst', blank);
}

// ------------------------------------------------------------------ Bill of supply (no tax columns anywhere)
async function billOfSupply(blank) {
  const { wb, ws } = newBook({ title: 'Bill of Supply Format', sheet: 'Bill of Supply', widths: [6, 40, 11, 9, 8, 14, 13, 16], lastRow: 42, headerRow: 14, blank });
  const COMPOSITION = 'composition taxable person, not eligible to collect tax on supplies';
  const sellerName = 'Sample Provision Store (Rajkot)';

  title(ws, 'A1:H1', 'BILL OF SUPPLY');
  input(ws, 'A2:H2', COMPOSITION, { align: 'center', blank: COMPOSITION });
  ws.getRow(2).height = 20;

  label(ws, 'A3', 'Seller');
  input(ws, 'A4:D4', sellerName);
  input(ws, 'A5:D5', 'Shop 8, Grain Market, Rajkot, Gujarat 360001');
  label(ws, 'A6', 'GSTIN'); input(ws, 'B6', '24ABCDE1234F1Z5');
  label(ws, 'C6', 'State code', { indent: 1 }); stateCode(ws, 'D6', '24');
  label(ws, 'F3', 'Bill details');
  label(ws, 'F4', 'Bill no.'); input(ws, 'G4:H4', 'BOS/26-27/0001', { numFmt: TEXT });
  label(ws, 'F5', 'Bill date'); input(ws, 'G5:H5', SAMPLE_DATE, { numFmt: DATE, align: 'left' });

  label(ws, 'A8', 'Bill to (buyer)', SECTION);
  input(ws, 'A9:D9', 'Sample Caterers (Rajkot)');
  input(ws, 'A10:D10', '5, Kalawad Road, Rajkot, Gujarat 360005');
  label(ws, 'A11', 'GSTIN'); input(ws, 'B11', '24ABCDE1234F2Z5');
  label(ws, 'C11', 'State code', { indent: 1 }); stateCode(ws, 'D11', '24');
  label(ws, 'F8', 'Ship to (if different)');
  input(ws, 'F9:H10', 'Same as bill to');
  ws.getRow(5).height = 30;
  ws.getRow(10).height = 30;
  spacers(ws, [7, 12, 13]);

  const H = 14, first = 15, last = 24, T = 25;
  head(ws, H, ['Sr', 'Description of goods / services', 'HSN/SAC', 'Qty', 'Unit', 'Rate (₹)', 'Discount (₹)', 'Value (₹)']);
  const lines = [['Basmati rice 25 kg bag', '1006', 10, 'BAG', 1850, 200], ['Sunflower oil 1 L pouch', '1512', 24, 'LTR', 165, 0]]
    .map(([name, hsn, qty, unit, rate, discount], i) => ({ sr: i + 1, name, hsn, qty, unit, rate, discount, value: round(qty * rate - discount) }));
  itemRows(ws, first, last, [
    { col: 'A', kind: 'sr', formula: (r) => `IF(B${r}="","",ROW()-${H})`, value: (l) => l.sr },
    { col: 'B', kind: 'text', key: 'name' },
    { col: 'C', kind: 'code', key: 'hsn' },
    { col: 'D', kind: 'num', key: 'qty' },
    { col: 'E', kind: 'num', key: 'unit' },
    { col: 'F', kind: 'money', key: 'rate' },
    { col: 'G', kind: 'money', key: 'discount' },
    { col: 'H', kind: 'calc', formula: (r) => `IF(D${r}="","",ROUND(D${r}*F${r}-IF(G${r}="",0,G${r}),2))`, value: (l) => l.value },
  ], lines);
  const value = sum(lines.map((l) => l.value));
  const total = round(value, 0);
  totalRow(ws, T, first, last, 'G', ['H'], { H: value });
  spacers(ws, [26, 36, 41]);
  totalsBlock(ws, 27, 'F', 'G', 'H', [
    { name: 'Value of supplies', formula: `H${T}`, result: value },
    { name: 'Round off', formula: `IF(H${T}="","",ROUND(H${T},0)-H${T})`, result: round(total - value) },
    { name: 'Bill total (₹)', formula: `IF(H${T}="","",ROUND(H${T},0))`, result: total, strong: true },
  ]);
  amountInWords(ws, 27, 'A28:D29', 'H29', total);
  label(ws, 'A30', 'Bank details');
  input(ws, 'A31:D32', BANK.replace(' · IFSC', '\nIFSC'), { blank: 'Bank:                         A/c no:\nIFSC:                         UPI:' });
  label(ws, 'A33', 'Terms');
  input(ws, 'A34:D35', 'Goods once sold will not be taken back. Subject to Rajkot jurisdiction.', { blank: 'Goods once sold will not be taken back. Subject to ____________ jurisdiction.' });
  signature(ws, 37, 'F', 'H', sellerName);
  credit(ws, 'A42:H42', 'bill of supply format');

  guideSheet(wb, [
    'How to use this bill of supply format',
    '1. A bill of supply is for GST-registered sellers who do not charge GST on the bill: composition taxpayers, and sellers of exempt goods or services. For a taxable supply under regular GST, use the GST invoice format.',
    `2. Cell A2 holds the line "${COMPOSITION}". Only composition taxpayers print it, and they must keep it at the top of every bill of supply. If you are a regular taxpayer selling exempt goods or services, clear cell A2.`,
    '3. Enter your business name, address, GSTIN and 2-digit state code (cell D6).',
    '4. Enter the bill number (its own running series for the financial year, up to 16 characters) and the date.',
    '5. Fill the buyer name, address, state code (cell D11) and GSTIN, if the buyer is registered.',
    '6. Fill one row per item: description, HSN/SAC, quantity, unit, rate and any discount. Values, round-off and the bill total calculate automatically. There is no tax column, because no GST may be charged on this bill.',
    `7. ${wordsHelp('A28')}`,
    '8. Composition taxpayers cannot sell goods to another state, so the seller and buyer state codes are normally the same for them.',
    YELLOW, MORE_ROWS, PRINT, STATE_CODES,
    'This format is a starting point. Check current GST rules (CGST Rules, Rule 49) for the particulars that apply to you.',
  ]);
  await save(wb, 'bill-of-supply-format', blank);
}

// ------------------------------------------------------------------ Delivery challan
async function deliveryChallan(blank) {
  const { wb, ws } = newBook({ title: 'Delivery Challan Format', sheet: 'Delivery Challan', widths: [6, 32, 10, 9, 8, 12, 14, 8, 11, 11, 11, 15], lastRow: 39, headerRow: 14, blank });
  const COPIES = ['ORIGINAL FOR CONSIGNEE', 'DUPLICATE FOR TRANSPORTER', 'TRIPLICATE FOR CONSIGNOR'];
  const REASONS = ['Job work', 'SKD/CKD/Lots', 'For own use', 'Exhibition or fairs', 'Line sales', 'Recipient not known', 'Others'];
  const [name, address, gstin, state] = SELLER;

  title(ws, 'A1:L1', 'DELIVERY CHALLAN');
  label(ws, 'G2', 'Copy');
  input(ws, 'I2:L2', COPIES[0], { list: COPIES, blank: COPIES[0], align: 'center' }).font = { bold: true, size: 10 };

  label(ws, 'A3', 'Consignor (from)');
  input(ws, 'A4:E4', name);
  input(ws, 'A5:E5', address);
  label(ws, 'A6', 'GSTIN'); input(ws, 'B6', gstin);
  label(ws, 'C6', 'State code', { indent: 1 }); stateCode(ws, 'E6', state);
  label(ws, 'G3', 'Challan details');
  label(ws, 'G4', 'Challan no.'); input(ws, 'I4:L4', 'DC/26-27/0001', { numFmt: TEXT });
  label(ws, 'G5', 'Challan date'); input(ws, 'I5:L5', SAMPLE_DATE, { numFmt: DATE, align: 'left' });
  label(ws, 'G6', 'Reason for movement'); input(ws, 'I6:L6', REASONS[0], { list: REASONS });
  label(ws, 'G7', 'Is it a supply?'); input(ws, 'I7:L7', 'No', { list: ['No', 'Yes'], blank: 'No' });
  label(ws, 'G8', 'Place of supply (code)'); stateCode(ws, 'I8', '27');
  ws.mergeCells('J8:L8');
  Object.assign(calc(ws, 'J8', stateNameFormula('I8'), stateName('27')), { border: box, alignment: { vertical: 'middle', shrinkToFit: true } });
  label(ws, 'G9', 'Vehicle no.'); input(ws, 'I9:L9', 'GJ03XX0000', { numFmt: TEXT });
  label(ws, 'G10', 'Transporter'); input(ws, 'I10:L10', 'Sample Roadlines');
  label(ws, 'G11', 'E-way bill no.'); input(ws, 'I11:L11', '000000000000', { numFmt: TEXT });

  label(ws, 'A8', 'Consignee (to)');
  input(ws, 'A9:E9', 'Sample Threading Works (Pune)');
  input(ws, 'A10:E10', 'Gala 6, MIDC, Bhosari, Pune, Maharashtra 411026');
  label(ws, 'A11', 'GSTIN'); input(ws, 'B11', BUYER[2]);
  label(ws, 'C11', 'State code', { indent: 1 }); stateCode(ws, 'E11', '27');
  ws.getRow(5).height = 30;
  ws.getRow(10).height = 30;

  label(ws, 'A12', 'Tax');
  ws.mergeCells('B12:F12');
  calc(ws, 'B12', 'IF(COUNT(D15:D24)=0,"",IF(I7<>"Yes","Not a supply: no tax on this challan",IF(OR(TRIM(E6)="",TRIM(I8)=""),"Enter both state codes: E6 and I8",IF(TRIM(E6)=TRIM(I8),"Intra-state: CGST + SGST","Inter-state: IGST"))))', 'Not a supply: no tax on this challan');
  ws.getCell('B12').font = { bold: true, color: { argb: GREEN } };
  ws.getCell('B12').alignment = { vertical: 'middle' };
  spacers(ws, [13]);

  const H = 14, first = 15, last = 24, T = 25;
  head(ws, H, ['Sr', 'Description of goods', 'HSN', 'Qty', 'Unit', 'Rate (₹)', 'Taxable value (₹)', 'GST %', 'CGST (₹)', 'SGST (₹)', 'IGST (₹)', 'Line total (₹)']);
  const lines = [['MS pipe 50 mm, sent for threading', '7306', 120, 'PCS', 640], ['MS socket 50 mm', '7307', 200, 'PCS', 45]]
    .map(([n, hsn, qty, unit, rate], i) => ({ sr: i + 1, name: n, hsn, qty, unit, rate, taxable: round(qty * rate) }));
  const tax = (r, f) => `IF(OR(G${r}="",$I$7<>"Yes"),"",${f})`;
  const same = 'TRIM($E$6)=TRIM($I$8)';
  itemRows(ws, first, last, [
    { col: 'A', kind: 'sr', formula: (r) => `IF(B${r}="","",ROW()-${H})`, value: (l) => l.sr },
    { col: 'B', kind: 'text', key: 'name' },
    { col: 'C', kind: 'code', key: 'hsn' },
    { col: 'D', kind: 'num', key: 'qty' },
    { col: 'E', kind: 'num', key: 'unit' },
    { col: 'F', kind: 'money', key: 'rate' },
    { col: 'G', kind: 'calc', formula: (r) => `IF(D${r}="","",ROUND(D${r}*F${r},2))`, value: (l) => l.taxable },
    { col: 'H', kind: 'num', key: 'gst' },
    { col: 'I', kind: 'calc', formula: (r) => tax(r, `IF(${same},ROUND(G${r}*H${r}/200,2),0)`), value: () => '' },
    { col: 'J', kind: 'calc', formula: (r) => tax(r, `IF(${same},ROUND(G${r}*H${r}/200,2),0)`), value: () => '' },
    { col: 'K', kind: 'calc', formula: (r) => tax(r, `IF(${same},0,ROUND(G${r}*H${r}/100,2))`), value: () => '' },
    { col: 'L', kind: 'calc', formula: (r) => `IF(G${r}="","",G${r}+SUM(I${r}:K${r}))`, value: (l) => l.taxable },
  ], lines);
  const value = sum(lines.map((l) => l.taxable));
  const total = round(value, 0);
  totalRow(ws, T, first, last, 'F', ['G', 'I', 'J', 'K', 'L'], { G: value, I: '', J: '', K: '', L: value });
  spacers(ws, [26, 33, 38]);
  totalsBlock(ws, 27, 'I', 'K', 'L', [
    { name: 'Taxable value', formula: `G${T}`, result: value },
    { name: 'GST (only on a supply)', formula: `IF(COUNT(I${T}:K${T})=0,"",SUM(I${T}:K${T}))`, result: '' },
    { name: 'Round off', formula: `IF(L${T}="","",ROUND(L${T},0)-L${T})`, result: round(total - value) },
    { name: 'Total value (₹)', formula: `IF(L${T}="","",ROUND(L${T},0))`, result: total, strong: true },
  ]);
  amountInWords(ws, 27, 'A28:G29', 'L30', total);
  label(ws, 'A30', 'Remarks');
  input(ws, 'A31:G32', 'Sent for job work (threading). Goods remain the property of the consignor and will be returned after the work.');
  signature(ws, 34, 'I', 'L', name);
  note(ws, 'A37:D37', 'Received by: name, signature and date', { top: true });
  credit(ws, 'A39:L39', 'delivery challan format');

  guideSheet(wb, [
    'How to use this delivery challan format',
    '1. Use a delivery challan when goods move without a tax invoice: job work, own use, exhibition, line sales, goods sent in SKD/CKD condition or in lots, or when the recipient is not known at the time of removal.',
    '2. Enter the consignor details with the 2-digit state code (cell E6), then the consignee details. If the consignee is not registered, write URP in the GSTIN cell.',
    '3. Enter the challan number (one or more running series for the financial year, up to 16 characters) and the date. Choose the reason for movement from the list in cell I6. If you choose Others, write the reason in Remarks.',
    '4. Cell I7: choose "Yes" only if this movement is itself a supply to the consignee. Then enter the GST % for each item, and the place of supply as a 2-digit state code in cell I8: the state name appears next to it, and the sheet shows CGST + SGST or IGST. Choose "No" for job work, own use or exhibition: the tax columns stay empty.',
    '5. Fill one row per item: description, HSN, quantity, unit and rate. If the exact quantity is not known, enter the provisional quantity and say so in Remarks. The value of the goods is needed even when no tax is charged.',
    '6. Enter the vehicle number, transporter and e-way bill number. Where an e-way bill is needed, make it before the goods move, with the document type Delivery Challan and the same number, date and value.',
    '7. Print three copies. Change the copy marking in cell I2 each time: ORIGINAL FOR CONSIGNEE, DUPLICATE FOR TRANSPORTER, TRIPLICATE FOR CONSIGNOR.',
    `8. ${wordsHelp('A28')}`,
    '9. If the goods are being supplied and the invoice could not be made at the time of removal, issue the tax invoice after delivery.',
    YELLOW, MORE_ROWS, PRINT, STATE_CODES,
    'This format is a starting point. Check current GST rules (CGST Rules, Rule 55) for the particulars that apply to you.',
  ]);
  await save(wb, 'delivery-challan-format', blank, { states: true });
}

for (const make of [gstInvoice, simpleBill, billOfSupply, proforma, quotation, deliveryChallan]) {
  await make(false);
  await make(true);
}
console.log('Wrote', fs.readdirSync(OUT).join(', '));
