'use client';
import { useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { CSV_COLUMNS, csvCells, CsvError, csvSteps, csvTemplate, csvText, MAX_CSV_BYTES, planCsv, readCsv, TEMPLATE_FILE, type CsvFile, type CsvProduct } from '../product-csv';
import { downloadText } from '../print';
import { smallPhoto } from '../product-photo';
import { formatInr, GST_RATES, isServiceProduct, type Product } from '../shared/domain';
import { stockMoves } from '../stock-moves';
import { planUsed, productLimitNow } from '../shared/plan';
import { useStore } from '../store';
import { usePlan } from '../usePlan';
import { Icon, Notice, Segmented, Spinner, type IconName } from '../ui';
import { GoldButton, PrimaryButton, SecondaryButton } from './Buttons';
import { Modal, useDialog } from './Dialog';
import { FormSelect } from './FormInput';

/** What the app keeps with a product besides what the web shows. */
type AppProduct = Product & { firms?: string[]; photoAt?: string };
type Step = 'choose' | 'reading' | 'review' | 'saving' | 'done';
type Stage = 'reading' | 'saving' | 'done' | 'waiting';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const TITLES: Record<Step, string> = { choose: 'Import products', reading: 'Reading your file', review: 'Check before saving', saving: 'Saving your products', done: 'Your products are in' };

/** "Rows 2, 5, 9 and 4 more". */
const rowsText = (rows: number[]) => (rows.length === 1 ? `Row ${rows[0]}` : rows.length <= 6 ? `Rows ${rows.join(', ')}` : `Rows ${rows.slice(0, 6).join(', ')} and ${rows.length - 6} more`);
const count = (value: number, word = 'product') => `${value} ${word}${value === 1 ? '' : 's'}`;

/**
 * Many products at once from a CSV file, as in the phone app (app/import-products.tsx there): the ready format, the file
 * read and checked in front of the user, saved in the account (the app shows them too), then only the photos left to add.
 */
export default function ProductImport({ onClose }: { onClose: () => void }) {
  const store = useStore();
  const dialog = useDialog();
  const { info, counts, blockOf } = usePlan();
  const stockInPlan = !blockOf('stock');
  const input = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>('choose');
  const [file, setFile] = useState<(CsvFile & { name: string }) | null>(null);
  const [failure, setFailure] = useState('');
  const [over, setOver] = useState(false);
  const [shown, setShown] = useState(0);
  const [taxRate, setTaxRate] = useState(18);
  const [updateKnown, setUpdateKnown] = useState(false);
  const [sent, setSent] = useState(0);
  const [result, setResult] = useState<{ added: number; updated: number; synced: boolean; items: CsvProduct[] } | null>(null);
  const latest = useRef(store);
  latest.current = store;

  const main = (store.business?.gstin ?? '').trim().toUpperCase();
  const firm = store.activeGstin.trim().toUpperCase() || main;
  // The chosen firm's products: one without a list of firms is the main firm's.
  const existing = useMemo(() => (store.products as AppProduct[]).filter((product) => {
    const firms = (product.firms ?? []).map((gstin) => gstin.trim().toUpperCase()).filter(Boolean);
    return firms.length ? firms.includes(firm) : firm === main;
  }), [store.products, firm, main]);
  const moves = useMemo(() => stockMoves(store.invoices), [store.invoices]);
  const plan = useMemo(() => (file && step === 'review' ? planCsv(file.rows, { existing, firm, stock: stockInPlan, moves, taxRate, update: updateKnown }) : null), [file, step, existing, firm, stockInPlan, moves, taxRate, updateKnown]);
  // New products the subscription plan still has room for (null: no limit).
  const limit = info ? productLimitNow(info) : null;
  const block = plan?.fresh.length ? blockOf('product', plan.fresh.length) : null;
  const room = !block ? Infinity : blockOf('product') || limit === null || !info ? 0 : Math.max(0, limit - planUsed(info, 'product', counts));
  const fresh = plan ? plan.fresh.slice(0, room) : [];

  const read = async (chosen: File | undefined) => {
    if (!chosen) return;
    setFailure('');
    try {
      if (chosen.size > MAX_CSV_BYTES) throw new CsvError('This file is too large. Choose a CSV file under 5 MB.');
      const found = readCsv(csvText(new Uint8Array(await chosen.arrayBuffer())));
      setFile({ ...found, name: chosen.name });
      setShown(0);
      setUpdateKnown(false);
      setStep('reading');
      // The rows are read at once: they are counted off slowly enough to be seen.
      const frames = Math.min(28, Math.max(10, found.rows.length));
      for (let frame = 1; frame <= frames; frame += 1) {
        setShown(Math.ceil((found.rows.length * frame) / frames));
        await wait(75);
      }
      await wait(350);
      setStep('review');
    } catch (error) {
      setFailure(error instanceof CsvError ? error.message : 'Could not open this file. Try choosing it again.');
      setStep('choose');
    }
  };

  const save = async () => {
    if (!plan) return;
    const items = [...fresh, ...plan.updated];
    if (!items.length) return;
    setSent(0);
    setResult({ added: fresh.length, updated: plan.updated.length, synced: false, items });
    setStep('saving');
    let synced = true;
    let done = 0;
    // In a few goes, each saved here and then sent, so the count shown is what has arrived.
    for (const part of csvSteps(items)) {
      await store.saveProducts(part as Product[]);
      if (synced) synced = await latest.current.syncNow();
      done += part.length;
      if (synced) setSent(done);
    }
    await wait(500);
    setResult((current) => current && { ...current, synced });
    setStep('done');
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    void read(event.dataTransfer.files[0]);
  };

  const total = result ? result.items.length : 0;
  const footer = step === 'review' && plan ? (
    <>
      <SecondaryButton onClick={() => input.current?.click()}>Choose another file</SecondaryButton>
      {fresh.length || plan.updated.length ? (
        <PrimaryButton icon="check" onClick={() => void save()} data-testid="csv-save">
          {fresh.length && plan.updated.length ? `Add ${fresh.length} and update ${plan.updated.length}` : fresh.length ? `Add ${count(fresh.length)}` : `Update ${count(plan.updated.length)}`}
        </PrimaryButton>
      ) : null}
    </>
  ) : step === 'done' ? <PrimaryButton icon="check" onClick={onClose}>Done</PrimaryButton> : undefined;

  return (
    <Modal title={TITLES[step]} subtitle={step === 'choose' ? 'Many at once, from a CSV file' : file?.name} onClose={onClose} size="xl" busy={step === 'reading' || step === 'saving'} footer={footer}>
      <input ref={input} type="file" accept=".csv,text/csv,text/plain" className="hidden" aria-label="CSV file" data-testid="csv-input" onChange={(event) => { const chosen = event.target.files?.[0]; event.target.value = ''; void read(chosen); }} />

      {step === 'choose' ? (
        <div className="grid gap-5">
          {failure ? <Notice tone="danger" title="This file could not be read">{failure}</Notice> : null}
          <Part number={1} title="Get the ready format" detail="A CSV file with the column names already in it. Open it in Excel or Google Sheets and write one product in each row.">
            <FormatTable />
            <SecondaryButton icon="download" onClick={() => downloadText(csvTemplate().replace(/^\uFEFF/, ''), TEMPLATE_FILE)} data-testid="csv-template">Download the format</SecondaryButton>
          </Part>
          <Part number={2} title="Choose your filled file" detail="Name, rate, HSN code, stock, SKU and variants are read from it by themselves. You check them before anything is saved.">
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(event) => { event.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={drop}
              className={`flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition ${over ? 'scale-[1.01] border-ew-gold-dark bg-ew-gold/25' : 'border-ew-gold bg-ew-gold/10 hover:bg-ew-gold/20'}`}
            >
              <span className="mb-1 grid h-12 w-12 place-items-center rounded-full bg-ew-gold text-ink"><Icon name="cloud" className="h-6 w-6" /></span>
              <span className="font-bold text-ink">{over ? 'Drop it here' : 'Choose a CSV file'}</span>
              <span className="text-xs text-ink-soft">or drag it here from a folder</span>
            </button>
          </Part>
          <details className="rounded-2xl border border-ew-line p-4">
            <summary className="cursor-pointer text-sm font-semibold text-ink">What to write in each column</summary>
            <dl className="mt-3 grid gap-2 text-sm">
              {CSV_COLUMNS.map((column) => (
                <div key={column.field} className="grid gap-x-3 sm:grid-cols-[150px_1fr]">
                  <dt className="font-semibold text-ink">{column.header}{column.needed ? <span className="ml-1.5 text-xs font-bold text-[#a33a10]">Needed</span> : null}</dt>
                  <dd className="text-ink-soft">{column.help}</dd>
                </div>
              ))}
            </dl>
          </details>
          <Notice tone="warning" title="Sizes like 1/2 in Excel">Excel turns 1/2 into a date. Before you type, make the column Text (Format cells, then Text).</Notice>
        </div>
      ) : null}

      {step === 'reading' && file ? (
        <Flow stage="reading" title={`Reading row ${shown} of ${file.rows.length}`} detail={file.name} done={shown} total={file.rows.length}
          names={file.rows.slice(Math.max(0, shown - 3), Math.max(3, shown)).map((row) => [row.name, row.variant].filter(Boolean).join(' · ') || `Row ${row.row}`)} />
      ) : null}

      {step === 'review' && file && plan ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Tile value={plan.fresh.length} label={plan.fresh.length === 1 ? 'New product' : 'New products'} className="bg-ew-gold text-ink" />
            <Tile value={plan.fresh.reduce((sum, product) => sum + (product.variants?.length ?? 0), 0)} label="Variants" className="bg-ew-mint text-ew-primary" />
            <Tile value={plan.known} label="Saved already" className="bg-ew-bg text-ink" />
            <Tile value={new Set(plan.problems.map((problem) => problem.name || problem.row)).size} label="Left out" className={plan.problems.length ? 'bg-red-50 text-red-700' : 'bg-ew-bg text-ink'} />
          </div>
          {plan.problems.length ? (
            <section className="rounded-2xl border border-red-200 p-4">
              <h3 className="font-bold text-red-700">Not added: correct these in the file</h3>
              <p className="mt-0.5 text-xs text-ink-soft">Then choose the file again. Products added now are not added twice.</p>
              <ul className="mt-3 grid max-h-52 gap-2 overflow-y-auto text-sm">
                {plan.problems.map((problem, index) => (
                  <li key={`${problem.row}-${index}`} className="flex items-start gap-2.5">
                    <span className="shrink-0 rounded-lg bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">Row {problem.row}</span>
                    <span>{problem.name ? <strong className="text-ink">{problem.name}: </strong> : null}<span className="text-ink-soft">{problem.text}</span></span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {block ? <Notice tone="warning" title={block.title} action={<GoldButton href="/app/plan#plans" icon="award">See plans</GoldButton>}>{block.message}{fresh.length ? ` The first ${fresh.length} of ${plan.fresh.length} are added now.` : ''}</Notice> : null}
          {plan.untaxed ? (
            <div className="grid items-end gap-3 rounded-2xl border border-ew-line p-4 sm:grid-cols-[1fr_180px]">
              <p className="text-sm text-ink">{plan.untaxed === 1 ? '1 product has no GST rate in the file.' : `${plan.untaxed} products have no GST rate in the file.`}</p>
              <FormSelect id="csv-tax" label="GST rate for them" value={String(taxRate)} options={GST_RATES.map((rate) => ({ value: String(rate), label: `${rate}%` }))} onChange={(event) => setTaxRate(Number(event.target.value))} />
            </div>
          ) : null}
          {plan.known ? (
            <div className="grid gap-2 rounded-2xl border border-ew-line p-4">
              <p className="text-sm text-ink">{plan.known === 1 ? '1 product of the file is saved already.' : `${plan.known} products of the file are saved already.`}</p>
              <Segmented label="Products saved already" className="w-full sm:w-96" value={updateKnown ? 'update' : 'leave'} onChange={(value) => setUpdateKnown(value === 'update')} options={[{ value: 'leave', label: 'Leave as they are' }, { value: 'update', label: 'Update from file' }]} />
              {updateKnown ? <p className="text-xs text-ink-soft">{plan.updated.length ? `${plan.updated.length} will change. Empty cells change nothing.` : 'Nothing in them is different from the file.'}</p> : null}
            </div>
          ) : null}
          {plan.notes.length || file.unused.length || (!stockInPlan && file.found.includes('Stock')) ? (
            <ul className="grid gap-1.5 rounded-2xl bg-ew-bg p-4 text-sm">
              {plan.notes.map((note) => <li key={note.text} className="flex gap-2"><Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" /><span>{note.text} <span className="text-ink-faint">{rowsText(note.rows)}</span></span></li>)}
              {!stockInPlan && file.found.includes('Stock') ? <li className="flex gap-2"><Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" /><span>Stock is not in your plan, so it is not read.</span></li> : null}
              {file.unused.length ? <li className="flex gap-2"><Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" /><span>Columns not used: <span className="text-ink-faint">{file.unused.slice(0, 8).join(', ')}</span></span></li> : null}
            </ul>
          ) : null}
          {fresh.length || plan.updated.length ? <Preview products={[...fresh, ...plan.updated]} moves={moves} /> : block ? null : (
            <Notice title="Nothing new to add from this file">{plan.problems.length ? 'Correct the rows above in the file and choose it again.' : 'All its products are saved already.'}</Notice>
          )}
        </div>
      ) : null}

      {step === 'saving' && result ? (
        <Flow stage="saving" title={`Saving ${sent} of ${total}`} detail="Into your account, for the app and the web" done={sent} total={total} names={result.items.slice(Math.max(0, sent - 3), Math.max(3, sent)).map((product) => product.name)} />
      ) : null}

      {step === 'done' && result ? (
        <div className="grid gap-5">
          <Flow stage={result.synced ? 'done' : 'waiting'} done={result.synced ? total : 0} total={total} names={[]}
            title={result.added && result.updated ? `${result.added} added, ${result.updated} updated` : result.added ? `${count(result.added)} added` : `${count(result.updated)} updated`}
            detail={result.synced ? 'They are in your account now: you see the same products in the app and on the web.' : 'They are saved in this browser. They go to your account by themselves when you have internet.'} />
          <section>
            <h3 className="text-lg font-bold text-ink">Now only the photos</h3>
            <p className="mb-3 text-sm text-ink-soft">Choose one for each product. You can also do it later in the phone app.</p>
            <Photos ids={result.items.map((product) => product.id)} onFailed={() => dialog.toast('Could not send the photo. Check your internet and try again.', 'danger')} />
          </section>
        </div>
      ) : null}
    </Modal>
  );
}

function Part({ number, title, detail, children }: { number: number; title: string; detail: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <div className="flex gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ew-primary text-sm font-bold text-white">{number}</span>
        <div>
          <h3 className="font-bold text-ink">{title}</h3>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** The format as it looks in a spreadsheet: its real first rows. */
function FormatTable() {
  const [head = [], ...rows] = useMemo(() => csvCells(csvTemplate()).slice(0, 4), []);
  return (
    <div className="overflow-x-auto rounded-xl border border-ew-line">
      <table className="w-full text-xs">
        <thead className="bg-ew-primary text-left text-white"><tr>{head.map((name) => <th key={name} className="whitespace-nowrap px-3 py-2 font-semibold">{name}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index} className="border-t border-ew-line">{row.map((value, column) => <td key={column} className="whitespace-nowrap px-3 py-2 text-ink-soft">{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Tile({ value, label, className }: { value: number; label: string; className: string }) {
  return <div className={`rounded-2xl px-3 py-3 text-center ${className}`}><div className="text-2xl font-bold">{value}</div><div className="text-xs font-semibold">{label}</div></div>;
}

/** What was read, as it will be saved: the first ones, or all. */
function Preview({ products, moves }: { products: CsvProduct[]; moves: Map<string, number> }) {
  const [limit, setLimit] = useState(10);
  return (
    <div className="overflow-x-auto rounded-2xl border border-ew-line">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-ew-bg text-left text-ink-soft"><tr>{['Product', 'SKU', 'HSN', 'GST', 'Rate', 'Stock'].map((name, index) => <th key={name} className={`px-3 py-2.5 font-semibold ${index > 2 ? 'text-right' : ''}`}>{name}</th>)}</tr></thead>
        <tbody>
          {products.slice(0, limit).map((product) => {
            const variants = product.variants ?? [];
            const service = isServiceProduct(product);
            // As in the file: what is in hand, with the bills made from it.
            const inHand = (stock = 0, at = product.id) => stock + (moves.get(at) ?? 0);
            return (
              <tr key={product.id} className="border-t border-ew-line align-top">
                <td className="px-3 py-2.5 font-medium text-ink">{product.name}{variants.length ? <span className="block text-xs font-normal text-ink-soft">{count(variants.length, 'variant')}: {variants.map((variant) => variant.name).join(', ')}</span> : null}</td>
                <td className="px-3 py-2.5 text-ink-soft">{product.itemCode || (variants.some((variant) => variant.itemCode) ? 'For each variant' : '—')}</td>
                <td className="px-3 py-2.5 text-ink-soft">{product.hsn}</td>
                <td className="px-3 py-2.5 text-right">{product.taxRate}%</td>
                <td className="px-3 py-2.5 text-right">{rateText(product)}<span className="block text-[11px] text-ink-faint">per {product.unit}{product.rateIncludesTax ? ', incl. GST' : ''}</span></td>
                <td className="px-3 py-2.5 text-right">{service ? '—' : (variants.length ? variants.reduce((sum, variant) => sum + inHand(variant.stock, `${product.id}:${variant.id}`), 0) : inHand(product.stock)).toLocaleString('en-IN')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {products.length > limit ? <button type="button" onClick={() => setLimit(limit + 50)} className="w-full border-t border-ew-line py-3 text-sm font-semibold text-ew-primary hover:bg-ew-mint">Show more ({products.length - limit} left)</button> : null}
    </div>
  );
}

/** A product's rate, or the lowest and highest of its variants. */
export function rateText(product: { unitPricePaise: number; variants?: { unitPricePaise?: number }[] }) {
  const rates = (product.variants?.length ? product.variants.map((variant) => variant.unitPricePaise ?? 0) : [product.unitPricePaise]).filter((paise) => paise > 0);
  if (!rates.length) return '—';
  const [low, high] = [Math.min(...rates), Math.max(...rates)];
  return low === high ? formatInr(low) : `${formatInr(low)}–${formatInr(high)}`;
}

/** Products on their way: from the file to this computer, and from there to the account (which the phone app shows too). */
function Flow({ stage, title, detail, done, total, names }: { stage: Stage; title: string; detail: string; done: number; total: number; names: string[] }) {
  return (
    <div className="grid gap-4 rounded-2xl bg-gradient-to-br from-ew-primary to-[#0a3d30] p-5 text-white">
      <div className="flex items-start" aria-hidden>
        <Node icon="file" label="CSV file" state="done" />
        <Leg moving={stage === 'reading'} through={stage !== 'reading'} />
        <Node icon="layers" label="This computer" state={stage === 'reading' ? 'busy' : 'done'} />
        <Leg moving={stage === 'saving'} through={stage === 'done'} />
        <Node icon="cloud" label="Your account" state={stage === 'done' ? 'done' : stage === 'saving' ? 'busy' : 'idle'} />
      </div>
      <div aria-live="polite">
        <p className="text-lg font-bold">{title}</p>
        <p className="text-sm text-white/75">{detail}</p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={title}>
        <div className="h-full rounded-full bg-ew-gold transition-[width] duration-300" style={{ width: `${total ? Math.min(100, (done / total) * 100) : 0}%` }} />
      </div>
      {names.length ? <ul className="grid min-h-[72px] content-start gap-1.5 text-sm">{names.map((name, index) => <li key={`${done}-${name}-${index}`} className="ee-fill flex items-center gap-2"><Icon name="check" className="h-3.5 w-3.5 shrink-0 text-ew-gold" /><span className="truncate">{name}</span></li>)}</ul> : null}
    </div>
  );
}

function Node({ icon, label, state }: { icon: IconName; label: string; state: 'idle' | 'busy' | 'done' }) {
  return (
    <div className="flex w-24 shrink-0 flex-col items-center gap-1.5">
      <span className={`relative grid h-12 w-12 place-items-center rounded-full ${state === 'idle' ? 'bg-white/15 text-white/70' : 'bg-ew-gold text-ink'} ${state === 'busy' ? 'flow-busy' : ''}`}>
        <Icon name={icon} />
        {state === 'done' ? <span className="flow-pop absolute -right-1.5 -top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-ew-primary bg-white text-ew-primary"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span> : null}
      </span>
      <span className={`text-center text-xs font-semibold ${state === 'idle' ? 'text-white/70' : ''}`}>{label}</span>
    </div>
  );
}

function Leg({ moving, through }: { moving: boolean; through: boolean }) {
  return (
    <span className="relative mt-[22px] h-1 flex-1">
      <span className={`absolute inset-0 rounded-full ${through ? 'bg-ew-gold' : 'bg-white/20'}`} />
      {moving ? [0, 1, 2].map((dot) => <span key={dot} className="flow-dot absolute -top-0.5 h-2 w-2 rounded-full bg-ew-gold" style={{ animationDelay: `${dot * -0.37}s` }} />) : null}
    </span>
  );
}

/** The products just added, each with its photo to choose: a photo goes to the account at once. */
function Photos({ ids, onFailed }: { ids: string[]; onFailed: () => void }) {
  const store = useStore();
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [limit, setLimit] = useState(20);
  const products = useMemo(() => {
    const byId = new Map((store.products as AppProduct[]).map((product) => [product.id, product]));
    return ids.map((id) => byId.get(id)).filter((product): product is AppProduct => Boolean(product));
  }, [store.products, ids]);
  const ready = products.filter((product) => product.photoAt).length;
  const add = async (id: string, chosen: File | undefined) => {
    if (!chosen || busy) return;
    setBusy(id);
    const uri = await smallPhoto(chosen);
    if (uri && (await store.saveProductPhoto(id, uri))) setPhotos((current) => ({ ...current, [id]: uri }));
    else onFailed();
    setBusy('');
  };
  if (!products.length) return null;
  return (
    <div className="grid gap-3">
      <p className="text-sm font-semibold text-ink-soft">{ready} of {products.length} photos added</p>
      <div className="h-1.5 overflow-hidden rounded-full bg-ew-line"><div className="h-full rounded-full bg-ew-gold transition-[width]" style={{ width: `${(ready / products.length) * 100}%` }} /></div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {products.slice(0, limit).map((product) => (
          <li key={product.id} className="flex items-center gap-3 rounded-2xl border border-ew-line p-2.5">
            <span className={`grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border bg-ew-bg text-ink-faint ${photos[product.id] ? 'border-ew-gold' : 'border-ew-line'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photos[product.id] ? <img src={photos[product.id]} alt="" className="h-full w-full object-cover" /> : busy === product.id ? <Spinner className="h-4 w-4" /> : <Icon name={product.photoAt ? 'checkCircle' : 'box'} className="h-5 w-5" />}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{product.name}</span>
            <label className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold focus-within:ring-2 focus-within:ring-ew-secondary/40 ${product.photoAt ? 'bg-ew-bg text-ink-soft' : 'bg-ew-mint text-ew-primary hover:bg-ew-mint-strong'}`}>
              {product.photoAt ? 'Change' : 'Add photo'}
              <input type="file" accept="image/*" className="sr-only" disabled={Boolean(busy)} aria-label={`Photo of ${product.name}`} onChange={(event) => { const chosen = event.target.files?.[0]; event.target.value = ''; void add(product.id, chosen); }} />
            </label>
          </li>
        ))}
      </ul>
      {products.length > limit ? <button type="button" onClick={() => setLimit(limit + 40)} className="rounded-xl py-2 text-sm font-semibold text-ew-primary hover:bg-ew-mint">Show more ({products.length - limit} left)</button> : null}
    </div>
  );
}
