'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/webapp/store';
import { formatInr } from '@/webapp/shared/domain';
import PageHeader from '@/webapp/components/PageHeader';
import { Empty, Icon } from '@/webapp/ui';

/** Saved products (name, HSN, unit, GST rate, price), synced with the app. */
export default function ProductsPage() {
  const store = useStore();
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...store.products]
      .filter((product) => !q || [product.name, product.hsn].some((value) => value.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [store.products, query]);
  return (
    <div>
      <PageHeader icon="box" title="Products" subtitle={`${store.products.length} saved · used to fill invoice lines`} />
      <div className="relative mb-4 w-full sm:w-80">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name="search" className="h-4 w-4" /></span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Product name or HSN" aria-label="Search products" className="h-10 w-full rounded-xl border border-ew-line bg-white pl-9 pr-3 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
      </div>
      {shown.length ? (
        <div className="overflow-x-auto rounded-2xl border border-ew-line bg-white shadow-sm">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-ew-bg text-left text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">HSN</th>
                <th className="px-4 py-3 font-semibold">Unit</th>
                <th className="px-4 py-3 text-right font-semibold">GST</th>
                <th className="px-4 py-3 text-right font-semibold">Rate</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="box" title={store.products.length ? 'No products match' : 'No saved products yet'} body={store.products.length ? 'Try another search.' : 'Products you save while making invoices (here or in the app) appear here.'} />
      )}
    </div>
  );
}
