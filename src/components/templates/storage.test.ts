// Saved customers and the remembered design. Vitest runs without a browser, so localStorage is a small stand-in.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyPartyData } from '@/lib/templates/model';
import { PRESETS, SAMPLE_DATE } from '@/lib/templates/presets';
import { isUntouched, KEYS, LIST_LIMIT, loadCustomers, loadDesign, loadProducts, withCustomer, type Customer } from './storage';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k),
  };
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('window', { localStorage });
});
const party = (name: string, taxId = '', extra = {}) => ({ ...emptyPartyData(), name, taxId, ...extra });

describe('saved customers', () => {
  it('puts the newest first and replaces the same customer', () => {
    let list: Customer[] = [];
    list = withCustomer(list, party('Kaveri Agro', '', { phone: '1' }));
    list = withCustomer(list, party('Sample Traders'));
    list = withCustomer(list, party(' kaveri agro ', '27abcde1234f1z5', { phone: '2' }));
    expect(list.map((c) => c.name)).toEqual(['kaveri agro', 'Sample Traders']);
    expect(list[0]).toMatchObject({ phone: '2', taxId: '27ABCDE1234F1Z5' });
  });
  it('keeps two branches of one firm with different GSTINs', () => {
    const list = withCustomer(withCustomer([], party('Kaveri Agro', '27ABCDE1234F1Z5')), party('Kaveri Agro', '29ABCDE1234F1Z1'));
    expect(list).toHaveLength(2);
    expect(new Set(list.map((c) => c.id)).size).toBe(2);
  });
  it('has the same limit as the item list', () => {
    const full = Array.from({ length: LIST_LIMIT }, (_, i): Customer => ({ ...party(`Customer ${i}`), id: `c${i}` }));
    const list = withCustomer(full, party('One more'));
    expect(list).toHaveLength(LIST_LIMIT);
    expect(list[0].name).toBe('One more');
  });
  it('reads back what was stored, ignores junk and leaves the item list alone', () => {
    store.set(KEYS.products, JSON.stringify([{ id: 'p1', name: 'PVC pipe', price: '640' }]));
    store.set(KEYS.customers, JSON.stringify([{ ...party('Kaveri Agro', '', { stateCode: '27' }), id: 'c1' }, null, 7, { name: ' ' }, { name: 'Only a name', phone: 5 }]));
    const list = loadCustomers();
    expect(list.map((c) => c.name)).toEqual(['Kaveri Agro', 'Only a name']);
    expect(list[0]).toMatchObject({ id: 'c1', stateCode: '27' });
    expect(list[1].phone).toBe('');
    expect(loadProducts()).toHaveLength(1);
    store.set(KEYS.customers, '{"broken"');
    expect(loadCustomers()).toEqual([]);
  });
});

describe('remembered design', () => {
  it('is read back, and a damaged one is ignored', () => {
    expect(loadDesign()).toBeNull();
    store.set(KEYS.design, JSON.stringify({ layout: 'ruled', accent: '#1F3A5F', font: 'sans' }));
    expect(loadDesign()).toEqual({ layout: 'ruled', accent: '#1F3A5F', font: 'sans' });
    for (const bad of [{ layout: 'fancy', accent: '#1F3A5F' }, { layout: 'ruled', accent: 'red;}' }, 'x', 3]) {
      store.set(KEYS.design, JSON.stringify(bad));
      expect(loadDesign()).toBeNull();
    }
  });
  it('is used only for an invoice nobody has started', () => {
    const d = PRESETS['gst-tax-invoice'].empty(SAMPLE_DATE);
    expect(isUntouched(d)).toBe(true);
    expect(isUntouched({ ...d, buyer: { ...d.buyer, name: 'Kaveri' } })).toBe(false);
    expect(isUntouched(PRESETS['gst-tax-invoice'].sample(SAMPLE_DATE))).toBe(false);
  });
});
