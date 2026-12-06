'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/webapp/store';
import { formatInr, GST_RATES, paiseToInput, parseRupees, UNITS, type Product } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { Modal, useDialog } from '@/webapp/components/Dialog';
import { FormInput, FormSelect } from '@/webapp/components/FormInput';
import { PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Empty, Icon } from '@/webapp/ui';

type Draft = Omit<Product, 'id' | 'updatedAt'> & { id?: string };
const EMPTY: Draft = { name: '', hsn: '', unit: 'Nos', taxRate: 18, unitPricePaise: 0 };

/** Saved products (name, HSN, unit, GST rate, price): add, edit, delete and search, synced with the app. */
export default function ProductsPage() {
  const store = useStore();
  const dialog = useDialog();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Draft | null>(null);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...store.products]
      .filter((product) => !q || [product.name, product.hsn].some((value) => value.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [store.products, query]);

  const remove = async (product: Product) => {
    if (!(await dialog.confirm({ title: `Delete ${product.name}?`, message: 'It is removed from your product list on all devices. Invoices already made keep their lines.', confirmLabel: 'Delete', tone: 'danger' }))) return;
    await store.removeProduct(product.id);
    dialog.toast(`${product.name} deleted`);
  };

  return (
    <div>
      <PageHeader icon="box" title="Products" subtitle={`${store.products.length} saved · used to fill invoice lines`} actions={<PrimaryButton icon="plus" onClick={() => setEditing({ ...EMPTY })}>Add product</PrimaryButton>} />
      <div className="relative mb-4 w-full sm:w-80">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Product name or HSN" aria-label="Search products" className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
      </div>
      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl border border-ew-line bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-ew-bg text-left text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">HSN</th>
                <th className="px-4 py-3 font-semibold">Unit</th>
                <th className="px-4 py-3 text-right font-semibold">GST</th>
                <th className="px-4 py-3 text-right font-semibold">Rate</th>
                <th className="px-4 py-3 text-right font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((product) => (
                <tr key={product.id} className="border-t border-ew-line">
                  <td className="px-4 py-3 font-medium text-ink">{product.name}</td>
                  <td className="px-4 py-3 text-ink-soft">{product.hsn || '—'}</td>
                  <td className="px-4 py-3">{product.unit}</td>
                  <td className="px-4 py-3 text-right">{product.taxRate}%</td>
                  <td className="px-4 py-3 text-right font-medium">{product.unitPricePaise ? formatInr(product.unitPricePaise) : '—'}</td>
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
        <Empty icon="box" title={store.products.length ? 'No products match' : 'No saved products yet'} body={store.products.length ? 'Try another search.' : 'Add a product here, or save one from an invoice line.'} action={store.products.length ? undefined : <PrimaryButton icon="plus" onClick={() => setEditing({ ...EMPTY })}>Add product</PrimaryButton>} />
      )}
      {editing ? <ProductDialog initial={editing} onClose={() => setEditing(null)} /> : null}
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
  const save = async () => {
    const next: Record<string, string> = {};
    if (!draft.name.trim()) next.name = 'Name is required.';
    if (!/^\d{4}(\d{2})?(\d{2})?$/.test(draft.hsn.trim())) next.hsn = 'HSN/SAC must be 4, 6 or 8 digits.';
    setErrors(next);
    if (Object.keys(next).length) return;
    await store.saveProduct({ ...draft, name: draft.name.trim(), hsn: draft.hsn.trim(), unitPricePaise: parseRupees(rate) });
    dialog.toast(`${draft.name.trim()} saved`, 'success');
    onClose();
  };
  return (
    <Modal title={initial.id ? 'Edit product' : 'New product'} subtitle="Saved to your product list on all devices" onClose={onClose} footer={<><SecondaryButton onClick={onClose}>Cancel</SecondaryButton><PrimaryButton icon="check" onClick={() => void save()}>Save product</PrimaryButton></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormInput id="f-product-name" label="Product name" required className="sm:col-span-2" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} error={errors.name} />
        <FormInput id="f-product-hsn" label="HSN / SAC" required inputMode="numeric" value={draft.hsn} onChange={(event) => setDraft({ ...draft, hsn: event.target.value.replace(/\D/g, '').slice(0, 8) })} error={errors.hsn} />
        <FormSelect id="f-product-unit" label="Unit" value={draft.unit} options={[...new Set([...UNITS, draft.unit])].map((unit) => ({ value: unit, label: unit }))} onChange={(event) => setDraft({ ...draft, unit: event.target.value })} />
        <FormSelect id="f-product-gst" label="GST rate" value={String(draft.taxRate)} options={[...new Set([...GST_RATES, draft.taxRate])].map((value) => ({ value: String(value), label: `${value}%` }))} onChange={(event) => setDraft({ ...draft, taxRate: Number(event.target.value) })} />
        <FormInput id="f-product-rate" label="Rate (₹, before GST)" inputMode="decimal" value={rate} placeholder="0.00" onChange={(event) => setRate(event.target.value.replace(/[^0-9.,]/g, '').slice(0, 12))} hint="Optional. Filled in on invoice lines; you can change it there." />
      </div>
    </Modal>
  );
}
