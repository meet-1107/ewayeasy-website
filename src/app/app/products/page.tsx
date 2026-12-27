'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/webapp/store';
import { formatInr, GST_RATES, isServiceProduct, paiseToInput, parseRupees, rateWithoutTax, rateWithTax, toUqc, UNIT_OPTIONS, type Product } from '@/webapp/shared/domain';
import { usePlan } from '@/webapp/usePlan';
import PageHeader from '@/webapp/components/PageHeader';
import ProductImport, { rateText } from '@/webapp/components/ProductImport';
import { Modal, useDialog } from '@/webapp/components/Dialog';
import { FormInput, FormSelect } from '@/webapp/components/FormInput';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Icon, Segmented } from '@/webapp/ui';

type Draft = Omit<Product, 'id' | 'updatedAt'> & { id?: string };
const EMPTY: Draft = { name: '', hsn: '', unit: 'NOS', taxRate: 18, unitPricePaise: 0 };
type Side = 'goods' | 'service';
/** Variants are made in the phone app or read from a CSV file; each has its own rate. */
const variantsOf = (product: Product) => (product as { variants?: { unitPricePaise?: number }[] }).variants ?? [];
const blank = (side: Side): Draft => ({ ...EMPTY, kind: side, unit: side === 'service' ? 'OTH' : 'NOS' });

/** Saved products and services (name, HSN/SAC, unit, GST rate, price): add, edit, delete and search, synced with the app. */
export default function ProductsPage() {
  const store = useStore();
  const dialog = useDialog();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Draft | null>(null);
  const [importing, setImporting] = useState(false);
  const plan = usePlan();
  const add = async () => { if (await plan.allow('product')) setEditing(blank(side)); };
  // Services have a SAC code (99…) or were saved as one, as in the app.
  const [side, setSide] = useState<Side>('goods');
  const counts = useMemo(() => ({ service: store.products.filter(isServiceProduct).length, goods: store.products.filter((product) => !isServiceProduct(product)).length }), [store.products]);
  const word = side === 'service' ? 'service' : 'product';
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...store.products]
      .filter((product) => isServiceProduct(product) === (side === 'service'))
      .filter((product) => !q || [product.name, product.hsn].some((value) => value.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [store.products, query, side]);

  const remove = async (product: Product) => {
    if (!(await dialog.confirm({ title: `Delete ${product.name}?`, message: 'It is removed from your product list on all devices. Invoices already made keep their lines.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    await store.removeProduct(product.id);
    dialog.toast(`${product.name} deleted`);
  };

  return (
    <div>
      <PageHeader icon="box" title="Products" subtitle={`${store.products.length} saved · used to fill invoice lines`} actions={<><SecondaryButton icon="upload" onClick={() => setImporting(true)}>Import CSV</SecondaryButton><PrimaryButton icon="plus" onClick={() => void add()}>Add {word}</PrimaryButton></>} />
      <Segmented label="Products or services" className="mb-4 w-full sm:w-96" value={side} onChange={setSide} options={[{ value: 'goods', label: `Products · ${counts.goods}` }, { value: 'service', label: `Services · ${counts.service}` }]} />
      <div className="relative mb-4 w-full sm:w-80">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={side === 'service' ? 'Service name or SAC' : 'Product name or HSN'} aria-label={`Search ${word}s`} className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
      </div>
      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl border border-ew-line bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-ew-bg text-left text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-semibold">{side === 'service' ? 'Service' : 'Product'}</th>
                <th className="px-4 py-3 font-semibold">{side === 'service' ? 'SAC' : 'HSN'}</th>
                <th className="px-4 py-3 font-semibold">Unit</th>
                <th className="px-4 py-3 text-right font-semibold">GST</th>
                <th className="px-4 py-3 text-right font-semibold">Rate</th>
                <th className="px-4 py-3 text-right font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((product) => (
                <tr key={product.id} className="border-t border-ew-line">
                  <td className="px-4 py-3 font-medium text-ink">{product.name}{variantsOf(product).length ? <span className="block text-xs font-normal text-ink-faint">{variantsOf(product).length} variant{variantsOf(product).length === 1 ? '' : 's'}</span> : null}</td>
                  <td className="px-4 py-3 text-ink-soft">{product.hsn || '—'}</td>
                  <td className="px-4 py-3">{product.unit}</td>
                  <td className="px-4 py-3 text-right">{product.taxRate}%</td>
                  <td className="px-4 py-3 text-right font-medium">{product.unitPricePaise || variantsOf(product).length ? <>{rateText({ ...product, variants: variantsOf(product) })}<span className="block text-[11px] font-normal text-ink-faint">{product.rateIncludesTax ? 'Inclusive GST' : 'Exclusive GST'}</span></> : '—'}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-right">
                    <button type="button" onClick={() => setEditing({ ...product })} className="rounded-lg p-2 text-ew-primary hover:bg-ew-mint" aria-label={`Edit ${product.name}`}><Icon name="pencil" className="h-4 w-4" /></button>
                    <button type="button" onClick={() => void remove(product)} className="rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${product.name}`}><Icon name="trash" className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="box" title={counts[side] ? `No ${word}s match` : `No ${word}s yet`} body={counts[side] ? 'Try another search.' : side === 'service' ? 'Save services with their SAC code and GST rate to fill invoice lines in one click.' : 'Add a product here, import many from a CSV file, or save one from an invoice line.'} action={counts[side] ? undefined : <PrimaryButton icon="plus" onClick={() => void add()}>Add {word}</PrimaryButton>} />
      )}
      {editing ? <ProductDialog initial={editing} onClose={() => setEditing(null)} /> : null}
      {importing ? <ProductImport onClose={() => setImporting(false)} /> : null}
    </div>
  );
}

/** Add / edit form with the app's checks (name required, HSN/SAC 4, 6 or 8 digits). */
function ProductDialog({ initial, onClose }: { initial: Draft; onClose: () => void }) {
  const store = useStore();
  const dialog = useDialog();
  const [draft, setDraft] = useState<Draft>(initial);
  const [rate, setRate] = useState(paiseToInput(initial.unitPricePaise));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const service = isServiceProduct(draft);
  const ratePaise = parseRupees(rate);
  const gstHint = draft.rateIncludesTax ? `${formatInr(rateWithoutTax(ratePaise, draft.taxRate, true))} + GST ${draft.taxRate}%` : `${formatInr(rateWithTax(ratePaise, draft.taxRate))} incl. GST ${draft.taxRate}%`;
  const save = async () => {
    const next: Record<string, string> = {};
    if (!draft.name.trim()) next.name = 'Name is required.';
    if (!/^\d{4}(\d{2})?(\d{2})?$/.test(draft.hsn.trim())) next.hsn = 'HSN/SAC must be 4, 6 or 8 digits.';
    setErrors(next);
    if (Object.keys(next).length) return;
    // Only what this form shows is changed: the rest of the product (variants, discount, packs, stock…) stays as it is
    // now, also when the app changed it while the form was open.
    const current = store.products.find((product) => product.id === draft.id);
    const { kind, unit, taxRate, rateIncludesTax } = draft;
    await store.saveProduct({ ...(current ?? draft), kind, name: draft.name.trim(), hsn: draft.hsn.trim(), unit, taxRate, unitPricePaise: ratePaise, rateIncludesTax: rateIncludesTax || undefined });
    dialog.toast(`${draft.name.trim()} saved`, 'success');
    onClose();
  };
  return (
    <Modal title={`${initial.id ? 'Edit' : 'New'} ${service ? 'service' : 'product'}`} subtitle="Saved to your product list on all devices" onClose={onClose} footer={<><SecondaryButton onClick={onClose}>Cancel</SecondaryButton><PrimaryButton icon="check" onClick={() => void save()}>Save {service ? 'service' : 'product'}</PrimaryButton></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Product or service" className="sm:col-span-2" value={service ? 'service' : 'goods'} onChange={(kind) => setDraft({ ...draft, kind, ...(kind === 'service' && draft.unit === 'NOS' ? { unit: 'OTH' } : kind === 'goods' && draft.unit === 'OTH' ? { unit: 'NOS' } : {}) })} options={[{ value: 'goods', label: 'Product' }, { value: 'service', label: 'Service' }]} />
        <FormInput id="f-product-name" label={service ? 'Service name' : 'Product name'} required className="sm:col-span-2" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} error={errors.name} />
        <FormInput id="f-product-hsn" label={service ? 'SAC code' : 'HSN code'} required inputMode="numeric" value={draft.hsn} onChange={(event) => setDraft({ ...draft, hsn: event.target.value.replace(/\D/g, '').slice(0, 8) })} error={errors.hsn} />
        <FormSelect id="f-product-unit" label="Unit" value={toUqc(draft.unit)} options={UNIT_OPTIONS} onChange={(event) => setDraft({ ...draft, unit: event.target.value })} />
        <FormSelect id="f-product-gst" label="GST rate" value={String(draft.taxRate)} options={[...new Set([...GST_RATES, draft.taxRate])].map((value) => ({ value: String(value), label: `${value}%` }))} onChange={(event) => setDraft({ ...draft, taxRate: Number(event.target.value) })} />
        <FormInput id="f-product-rate" label={draft.rateIncludesTax ? 'Rate (₹, incl. GST)' : 'Rate (₹)'} inputMode="decimal" value={rate} placeholder="0.00" onChange={(event) => setRate(event.target.value.replace(/[^0-9.,]/g, '').slice(0, 12))} hint={ratePaise ? gstHint : 'Optional. Filled in on invoice lines; you can change it there.'} />
        <Segmented label="The rate is" className="sm:col-span-2" value={draft.rateIncludesTax ? 'inclusive' : 'exclusive'} onChange={(value) => setDraft({ ...draft, rateIncludesTax: value === 'inclusive' })} options={[{ value: 'exclusive', label: 'Exclusive GST' }, { value: 'inclusive', label: 'Inclusive GST' }]} />
      </div>
    </Modal>
  );
}
