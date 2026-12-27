import { lineTax, lineTaxable, rateWithoutTax, roundPaise, type InvoiceLine, type Product, type ProductDiscount, type ProductVariant } from './shared/domain';

/**
 * An invoice line's amounts in the editor, worked out as the app's InvoiceProducts does. A line's rate is either
 * exclusive of GST (`unitPricePaise`) or inclusive (`rateWithTaxPaise`, with the rate without GST kept in
 * `unitPricePaise` for the printed invoice): quantity × an inclusive rate, less the discount, is what the buyer pays.
 */

/** The rate as entered: with GST included on an inclusive line. */
export const enteredRate = (line: InvoiceLine) => line.rateWithTaxPaise || line.unitPricePaise || 0;

/** The line's discount as entered: on an inclusive line, the amount off what the buyer pays (it is saved without GST). */
export function enteredDiscount(line: InvoiceLine) {
  if (!line.rateWithTaxPaise || !line.discountPaise) return line.discountPaise ?? 0;
  const gross = roundPaise((Number(line.quantity) || 0) * line.rateWithTaxPaise);
  return Math.max(0, gross - (line.taxablePaise + lineTax(line)));
}

export type LineChange = {
  quantity?: string;
  taxRate?: number;
  /** The rate typed, with GST included when `inclusive`. */
  ratePaise?: number;
  inclusive?: boolean;
};

/**
 * The line with a new quantity, GST rate or rate, and its taxable value worked out again. `discount` is the line's
 * discount as entered; the editor passes the one it opened with, as an empty quantity box leaves nothing to work it out from.
 */
export function changeLine(line: InvoiceLine, change: LineChange, discount = enteredDiscount(line)): InvoiceLine {
  const { rateWithTaxPaise, ...plain } = line;
  const quantity = change.quantity ?? line.quantity;
  const taxRate = change.taxRate ?? line.taxRate;
  const ratePaise = change.ratePaise ?? enteredRate(line);
  const inclusive = (change.inclusive ?? Boolean(rateWithTaxPaise)) && ratePaise > 0;
  if (inclusive) {
    // GST is inside the rate: take it out of what the buyer pays. The line keeps the rate without GST and a discount
    // that makes quantity × rate − discount come to the taxable value.
    const count = Number(quantity) || 0;
    const gross = roundPaise(count * ratePaise);
    const taxablePaise = Math.round((Math.max(0, gross - discount) * 100) / (100 + taxRate));
    const unitPricePaise = rateWithoutTax(ratePaise, taxRate, true);
    const plainDiscount = discount ? Math.max(0, roundPaise(count * unitPricePaise) - taxablePaise) : 0;
    return { ...plain, quantity, taxRate, unitPricePaise, discountPaise: plainDiscount || undefined, taxablePaise, rateWithTaxPaise: ratePaise };
  }
  // Without a change to the amount, a line read from a PDF keeps its printed taxable value.
  const sameAmount = change.quantity === undefined && change.ratePaise === undefined && !rateWithTaxPaise;
  if (sameAmount) return { ...plain, taxRate };
  return { ...plain, quantity, taxRate, unitPricePaise: ratePaise || undefined, discountPaise: discount || undefined, taxablePaise: lineTaxable(quantity, ratePaise, discount) };
}

/** A product's usual discount on this quantity and rate, as entered: a percent of the amount, or rupees off each unit. */
export function usualDiscount(discount: ProductDiscount | undefined, quantity: string, ratePaise: number) {
  if (!discount?.value) return 0;
  const gross = roundPaise((Number(quantity) || 0) * ratePaise);
  return Math.min(gross, roundPaise(discount.mode === 'percent' ? (gross * discount.value) / 100 : (Number(quantity) || 0) * discount.value));
}

/** What can be picked for a line: every product, or each of its variants when it has them. */
export type ProductChoice = { key: string; name: string; product: Product; variant?: ProductVariant };
export function productChoices(products: Product[]): ProductChoice[] {
  return [...products].sort((a, b) => a.name.localeCompare(b.name)).flatMap((product): ProductChoice[] => (product.variants?.length
    ? product.variants.map((variant) => ({ key: `${product.id}/${variant.id}`, name: `${product.name} - ${variant.name}`, product, variant }))
    : [{ key: product.id, name: product.name, product }]));
}
export const choiceRate = ({ product, variant }: Pick<ProductChoice, 'product' | 'variant'>) => variant?.unitPricePaise ?? product.unitPricePaise;

/**
 * A saved product (or one of its variants) put on the line, at its rate (exclusive or inclusive of GST) and with its
 * usual discount. The line remembers which product it is: the saved invoice moves its stock. A bill of supply passes `taxRate` 0.
 */
export function withProduct(line: InvoiceLine, product: Omit<Product, 'id' | 'updatedAt'> & { id?: string }, taxRate = product.taxRate, discount = enteredDiscount(line), variant?: ProductVariant): InvoiceLine {
  const { productId: _product, variantId: _variant, ...plain } = line;
  const quantity = line.quantity || '1';
  const ratePaise = variant?.unitPricePaise ?? product.unitPricePaise;
  return changeLine(
    {
      ...plain, description: variant ? `${product.name} - ${variant.name}` : product.name, hsn: product.hsn, unit: product.unit,
      ...(product.id ? { productId: product.id, ...(variant ? { variantId: variant.id } : {}) } : {}),
    },
    { quantity, taxRate, ratePaise, inclusive: Boolean(product.rateIncludesTax) },
    product.discount?.value ? usualDiscount(product.discount, quantity, ratePaise) : discount,
  );
}

/** The line as a product to save: an inclusive rate is saved as one. */
export function productFromLine(line: InvoiceLine): Omit<Product, 'id' | 'updatedAt'> {
  return {
    name: line.description.trim(), hsn: line.hsn.trim(), unit: line.unit, taxRate: line.taxRate,
    unitPricePaise: enteredRate(line), ...(line.rateWithTaxPaise ? { rateIncludesTax: true } : {}),
  };
}
