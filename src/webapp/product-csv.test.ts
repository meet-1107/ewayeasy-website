import { describe, expect, it } from 'vitest';
import { CSV_COLUMNS, CsvError, csvCells, csvSteps, csvTemplate, csvText, MAX_CSV_ROWS, planCsv, readCsv, type CsvOptions, type CsvProduct } from './product-csv';

const bytes = (text: string) => new TextEncoder().encode(text);
const options = (more: Partial<CsvOptions> = {}): CsvOptions => ({ existing: [], firm: '24AABCT1332L1ZA', stock: true, taxRate: 18, update: false, ...more });
const plan = (text: string, more?: Partial<CsvOptions>) => planCsv(readCsv(text).rows, options(more));

describe('the ready format', () => {
  it('reads back with every column, and its example rows are never added', () => {
    const text = csvText(bytes(csvTemplate()));
    expect(csvCells(text)[0]).toEqual(CSV_COLUMNS.map((column) => column.header));
    expect(() => readCsv(text)).toThrow(/only the example rows/);
  });
  it('keeps the products written under or in place of the examples', () => {
    const file = readCsv(`${csvTemplate()}Bolt,M8,BOLT-M8,731815,PCS,18,12.5,No,8,500,50,Hardware,Bolts,Zinc\r\n,M10,BOLT-M10,,,,15,,9,300,40,,,\r\n`);
    expect(file.samples).toBe(4);
    expect(file.unused).toEqual([]);
    const { fresh, problems, notes } = planCsv(file.rows, options());
    expect(problems).toEqual([]);
    expect(notes).toEqual([]);
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toMatchObject({ name: 'Bolt', kind: 'goods', hsn: '731815', unit: 'PCS', taxRate: 18, unitPricePaise: 0, category: 'Hardware', subCategory: 'Bolts', description: 'Zinc', firms: ['24AABCT1332L1ZA'] });
    expect(fresh[0]!.stock).toBeUndefined();
    expect(fresh[0]!.variants).toMatchObject([
      { name: 'M8', itemCode: 'BOLT-M8', unitPricePaise: 1250, purchasePricePaise: 800, stock: 500, minStock: 50 },
      { name: 'M10', itemCode: 'BOLT-M10', unitPricePaise: 1500, purchasePricePaise: 900, stock: 300, minStock: 40 },
    ]);
  });
});

describe('files of other makers', () => {
  it('finds the columns by their other names, in any order, under a title row', () => {
    const file = readCsv('Stock list,,,,,\n\nQty,Item Name,Selling Price,HSN/SAC Code,GST %,Barcode\n25,Pipe,"1,250.50",3917,GST 18%,890\n');
    expect(file.found).toEqual(['Product name', 'HSN code', 'GST %', 'Rate', 'Stock']);
    expect(file.unused).toEqual(['Barcode']);
    expect(file.rows[0]!.row).toBe(4);
    expect(planCsv(file.rows, options()).fresh[0]).toMatchObject({ name: 'Pipe', hsn: '3917', taxRate: 18, unitPricePaise: 125050, stock: 25, unit: 'NOS' });
  });
  it('joins size and colour columns into one variant', () => {
    const { fresh } = plan('Name,HSN,Rate,Size,Colour\nShirt,6109,300,L,Red\nShirt,6109,300,L,Blue\n');
    expect(fresh[0]!.variants!.map((variant) => variant.name)).toEqual(['L, Red', 'L, Blue']);
  });
  it('takes GST-inclusive rates from the header or the column', () => {
    expect(plan('Name,HSN,Rate (incl. GST)\nA,8539,118\n').fresh[0]!.rateIncludesTax).toBe(true);
    expect(plan('Name,HSN,Rate (excl. GST)\nA,8539,118\n').fresh[0]!.rateIncludesTax).toBeUndefined();
    expect(plan('Name,HSN,Rate,Rate includes GST\nA,8539,118,Yes\nB,8539,1,No\nC,8539,1,\n').fresh.map((product) => product.rateIncludesTax)).toEqual([true, undefined, undefined]);
    expect(plan('Name,HSN,Rate,Tax type\nA,8539,118,Without tax\nB,8539,1,With tax\n').fresh.map((product) => product.rateIncludesTax)).toEqual([undefined, true]);
  });
  it('reads semicolons, tabs, a sep= line, quotes and line breaks inside a cell', () => {
    expect(csvCells('a;b\n1;2')).toEqual([['a', 'b'], ['1', '2']]);
    expect(csvCells('a\tb\r1\t2\r')).toEqual([['a', 'b'], ['1', '2']]);
    expect(csvCells('sep=;\r\na;b,c')).toEqual([[], ['a', 'b,c']]);
    expect(csvCells('"a ""big"" one","two\r\nlines",\n')).toEqual([['a "big" one', 'two\r\nlines', '']]);
  });
  it('reads UTF-8, plain Windows text and Unicode text', () => {
    expect(csvText(bytes('\ufeffनाम ½ ₹ 😀'))).toBe('नाम ½ ₹ 😀');
    expect(csvText(new Uint8Array([0x31, 0xbd, 0x20, 0x80, 0x92]))).toBe('1½ €’');
    const wide = 'Name\t½';
    expect(csvText(new Uint8Array([0xff, 0xfe, ...[...wide].flatMap((char) => [char.charCodeAt(0) & 255, char.charCodeAt(0) >> 8])]))).toBe(wide);
  });
  it('says what is wrong with a file that is not a CSV', () => {
    expect(() => csvText(new Uint8Array([0x50, 0x4b, 3, 4, 0]))).toThrow(/Excel file/);
    expect(() => csvText(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toThrow(/not a CSV/);
    expect(() => csvText(new Uint8Array())).toThrow(CsvError);
    expect(() => readCsv('hello\nworld')).toThrow(/column names/);
    expect(() => readCsv('Name,HSN\n')).toThrow(/no products/);
    expect(() => readCsv(`Name,HSN\n${'A,8539\n'.repeat(MAX_CSV_ROWS + 1)}`)).toThrow(/2001 rows/);
  });
});

describe('checks', () => {
  const problem = (row: string, header = 'Name,HSN,GST,Rate,Stock,Variant') => plan(`${header}\n${row}\n`).problems.map((item) => `${item.row}: ${item.text}`);
  it('leaves out a product it cannot read, with the row and the reason', () => {
    expect(problem(',8539,18,1,1,')).toEqual(['2: The product name is empty.']);
    expect(problem('A,,18,1,1,')).toEqual(['2: The HSN code is empty.']);
    expect(problem('A,85,18,1,1,')).toEqual(['2: HSN/SAC must be 4, 6 or 8 digits.']);
    expect(problem('A,8539,7,1,1,')[0]).toMatch(/GST rate must be one of 0, 3, 5, 12, 18, 28, 40/);
    expect(problem('A,8539,18,ten,1,')).toEqual(['2: The rate is not a number.']);
    expect(problem('A,8539,18,"12,50",1,')).toEqual(['2: The rate is not a number.']);
    expect(problem('A,8539,18,1,-5,')).toEqual(['2: The stock is not a number. It cannot be below 0.']);
    expect(problem('A,8539,18,1,1,02-Jan')[0]).toMatch(/into a date/);
  });
  it('asks for a variant when a name comes twice', () => {
    expect(problem('A,8539,18,1,1,\nA,8539,18,2,1,')).toEqual(['2: Rows 2 and 3 have the same name. Write the variant (size or colour) in each.']);
    expect(problem('A,8539,18,1,1,Red\na ,8539,18,2,1,')).toEqual(['3: The variant is empty. Write the size or colour.']);
    expect(problem('A,8539,18,1,1,Red\nA,8539,18,2,1,red')).toEqual(['3: The same variant is in row 2.']);
  });
  it('does not let one bad product stop the others', () => {
    const result = plan('Name,HSN,Rate\nA,8539,1\nB,8,1\nC,8539,1\n');
    expect(result.fresh.map((product) => product.name)).toEqual(['A', 'C']);
    expect(result.problems).toHaveLength(1);
    expect(result.products).toBe(3);
  });
  it('puts back the 0 Excel removes from an HSN code, and says so', () => {
    const { fresh, notes } = plan('Name,HSN,Rate\nTea,902,1\nRice,1006.0,1\n');
    expect(fresh.map((product) => product.hsn)).toEqual(['0902', '1006']);
    expect(notes).toEqual([{ text: 'A 0 was put in front of the HSN code: Excel removes it.', rows: [2] }]);
  });
  it('reads GST written in many ways', () => {
    const rates = (values: string[]) => plan(`Name,HSN,Rate,GST\n${values.map((value, index) => `P${index},8539,1,${value}`).join('\n')}`).fresh.map((product) => product.taxRate);
    expect(rates(['18', '18%', 'GST@5%', '0.18', '0.05', '0', 'Nil', '40.00', '0.28'])).toEqual([18, 18, 5, 18, 5, 0, 0, 40, 28]);
  });
  it('counts products without a GST rate and gives them the chosen one', () => {
    const result = plan('Name,HSN,Rate\nA,8539,1\nB,8539,1\n', { taxRate: 5 });
    expect(result.untaxed).toBe(2);
    expect(result.fresh.map((product) => product.taxRate)).toEqual([5, 5]);
  });
  it('knows units by their usual names', () => {
    const { fresh, notes } = plan('Name,HSN,Unit\nA,8539,Kg\nB,8539,pieces\nC,8539,PCS – Pieces\nD,8539,Sq. Ft\nE,8539,bucket\nF,998719,\n');
    expect(fresh.map((product) => product.unit)).toEqual(['KGS', 'PCS', 'PCS', 'SQF', 'OTH', 'OTH']);
    expect(fresh[5]!.kind).toBe('service');
    expect(notes.find((item) => /GST list/.test(item.text))!.rows).toEqual([6]);
  });
  it('leaves stock out of services and of plans without stock', () => {
    expect(plan('Name,HSN,Rate,Stock\nRepair,9987,1,5\n').fresh[0]).not.toHaveProperty('stock');
    expect(plan('Name,HSN,Rate,Stock\nA,8539,1,5\n', { stock: false }).fresh[0]).not.toHaveProperty('stock');
    expect(plan('Name,HSN,Rate\nA,8539,1\n').fresh[0]!.stock).toBe(0);
  });
  it('tells about a SKU used twice or shortened by Excel', () => {
    const { fresh, notes } = plan('Name,HSN,Rate,SKU\nA,8539,1,x1\nB,8539,1,X1\nC,8539,1,8.90123E+12\n');
    expect(fresh.map((product) => product.itemCode)).toEqual(['X1', 'X1', undefined]);
    expect(notes.map((item) => item.rows)).toEqual([[3], [4]]);
  });
});

describe('products saved already', () => {
  const pipe: CsvProduct = { id: 'pr_1', name: 'Pipe', hsn: '3917', unit: 'MTR', taxRate: 18, unitPricePaise: 5000, updatedAt: '2026-01-01T00:00:00.000Z', kind: 'goods', stock: 10, photoAt: 'x', firms: ['F'], hideInCatalogue: true } as CsvProduct;
  const elbow: CsvProduct = { id: 'pr_2', name: 'Elbow', hsn: '3917', unit: 'PCS', taxRate: 18, unitPricePaise: 0, updatedAt: '2026-01-01T00:00:00.000Z', kind: 'goods', variants: [{ id: 'v1', name: '1/2', unitPricePaise: 900, stock: 4, packs: [{ name: 'Pack', quantity: 100 }] }] };
  const file = 'Name,HSN,Rate,Stock,Variant\nPIPE,,60,30,\nElbow,,10,7,1/2\nElbow,,15,8,3/4\nNew,3917,1,1,\n';
  it('leaves them as they are unless asked', () => {
    const result = plan(file, { existing: [pipe, elbow] });
    expect(result).toMatchObject({ same: ['Pipe', 'Elbow'], updated: [], known: 2, products: 3, problems: [] });
    expect(result.fresh.map((product) => product.name)).toEqual(['New']);
  });
  it('changes only what the file gives, and takes back out of the stock what bills moved', () => {
    const { updated, problems } = plan(file, { existing: [pipe, elbow], update: true, moves: new Map([['pr_1', -4], ['pr_2:v1', 3]]) });
    expect(problems).toEqual([]);
    expect(updated[0]).toEqual({ ...pipe, unitPricePaise: 6000, stock: 34 });
    expect(updated[1]!.id).toBe('pr_2');
    expect(updated[1]!.variants).toMatchObject([{ id: 'v1', name: '1/2', unitPricePaise: 1000, stock: 4, packs: [{ name: 'Pack', quantity: 100 }] }, { name: '3/4', unitPricePaise: 1500, stock: 8 }]);
  });
  it('does not count a product the file changes nothing of', () => {
    expect(plan('Name,HSN,Rate\nPipe,3917,50\n', { existing: [pipe], update: true })).toMatchObject({ updated: [], same: ['Pipe'] });
  });
  it('never turns a one-rate product into variants, or the other way', () => {
    expect(plan('Name,HSN,Rate,Variant\nPipe,3917,50,Red\n', { existing: [pipe], update: true }).problems[0]!.text).toMatch(/saved with one rate/);
    expect(plan('Name,HSN,Rate,Variant\nElbow,3917,50,\n', { existing: [elbow], update: true }).problems[0]!.text).toMatch(/saved with variants/);
  });
});

it('reads a full file quickly, and saves it in at most 8 goes', () => {
  const rows = Array.from({ length: MAX_CSV_ROWS }, (_, index) => `Product ${index % 500},V${index},SKU${index},8539,PCS,18,${index},No,1,${index},2,C,S,D`);
  const start = Date.now();
  const { fresh, problems } = plan(`${CSV_COLUMNS.map((column) => column.header).join(',')}\n${rows.join('\n')}`);
  expect(Date.now() - start).toBeLessThan(3000);
  expect(problems).toEqual([]);
  expect(fresh).toHaveLength(500);
  expect(fresh.reduce((sum, product) => sum + product.variants!.length, 0)).toBe(MAX_CSV_ROWS);
  expect(csvSteps(fresh)).toHaveLength(8);
  expect(csvSteps(fresh).flat()).toEqual(fresh);
  expect(csvSteps([1, 2])).toEqual([[1, 2]]);
});
