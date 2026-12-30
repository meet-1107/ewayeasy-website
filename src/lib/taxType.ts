// IGST or CGST + SGST/UTGST for a supply of GOODS. Pure function: no I/O, no dates, easy to test.
// Encodes sections 7, 8 and 10(1) of the IGST Act, 2017 and the UTGST Act's list of Union territories,
// as printed on the CBIC tax information portal (checked 20 Dec 2026). Services follow section 12
// and are deliberately not covered.
// Clause (ca) of section 10(1), for buyers who are not registered, is in force since 1 October 2023
// (Notification 02/2023-Integrated Tax; explained in CBIC Circular 209/3/2024-GST). The footnote "yet to be
// notified" in the CBIC portal's copy of the Act is out of date (checked 30 Dec 2026).

import { calculateGst, type Paise } from './money';
import { GST_STATES } from '@/components/tools/invoice/states';

export const TAX_TYPE_LAST_VERIFIED = '20 Dec 2026';

/**
 * Union territories without their own legislature, where UTGST replaces SGST: section 2(8) of the
 * UTGST Act, 2017 as amended by the Finance Act, 2020. Delhi, Puducherry and Jammu and Kashmir
 * have legislatures, so they charge SGST.
 */
export const UTGST_CODES = new Set(['35', '31', '26', '38', '04', '97']);

export type BuyerType = 'registered' | 'unregistered' | 'sez' | 'export';
export type DeliveryCase = 'movement' | 'bill-to-ship-to' | 'no-movement' | 'address-on-invoice' | 'no-address' | 'installation';
export type TaxHead = 'igst' | 'cgst-sgst' | 'cgst-utgst';

export interface TaxTypeInput {
  /** GST state code of the registration (GSTIN) that issues the invoice. */
  supplierState: string;
  buyerType: BuyerType;
  deliveryCase: DeliveryCase;
  /** Where the movement ends, where the goods are at delivery, the buyer's address on the invoice, or the installation site. */
  deliveryState: string;
  /** Bill-to-ship-to only: the principal place of business of the party that directed the delivery. */
  billToState: string;
  /** Optional, for the amount split. */
  taxablePaise?: Paise | null;
  rateBp?: number | null;
}

export interface TaxTypeResult {
  head: TaxHead;
  label: string;
  placeOfSupply: string;
  reasons: string[];
  law: string;
  notes: string[];
  zeroRated: boolean;
  split: { cgst: Paise; sgst: Paise; igst: Paise; tax: Paise; total: Paise } | null;
}

export const HEAD_LABEL: Record<TaxHead, string> = {
  igst: 'IGST',
  'cgst-sgst': 'CGST + SGST',
  'cgst-utgst': 'CGST + UTGST',
};

export const BUYER_LABEL: Record<BuyerType, string> = {
  registered: 'Registered buyer in India',
  unregistered: 'Unregistered buyer in India',
  sez: 'SEZ unit or SEZ developer',
  export: 'Buyer outside India (export)',
};

export const DELIVERY_LABEL: Record<DeliveryCase, string> = {
  movement: 'Goods move to the buyer (by you, the buyer or a transporter)',
  'bill-to-ship-to': 'Goods go to another party on the buyer’s instructions (bill-to-ship-to)',
  'no-movement': 'No movement: goods are handed over where they are',
  'address-on-invoice': 'The invoice shows the buyer’s address, or at least the state',
  'no-address': 'The invoice shows no address or state for the buyer (for example, a counter sale)',
  installation: 'Goods are assembled or installed at the buyer’s site',
};

/**
 * The cases each buyer in India can have. Clause (ca) replaces clauses (a) and (c) for a buyer who is not
 * registered, so only the address on the invoice matters there; installation, clause (d), stays the same.
 */
export const DELIVERY_CASES: Record<'registered' | 'unregistered', DeliveryCase[]> = {
  registered: ['movement', 'bill-to-ship-to', 'no-movement', 'installation'],
  unregistered: ['address-on-invoice', 'no-address', 'installation'],
};

/** The chosen case if this buyer can have it, otherwise the buyer's first case. */
export function deliveryCaseFor(buyerType: BuyerType, deliveryCase: DeliveryCase): DeliveryCase {
  const cases = DELIVERY_CASES[buyerType === 'unregistered' ? 'unregistered' : 'registered'];
  return cases.includes(deliveryCase) ? deliveryCase : cases[0];
}

/** States and UTs a supplier can be registered in (Other Territory is kept, Centre Jurisdiction is not listed). */
export const STATE_OPTIONS = GST_STATES;

export function stateLabel(code: string): string {
  return GST_STATES.find((s) => s.code === code)?.name ?? '';
}

const UNREGISTERED_NOTE =
  'This rule applies since 1 October 2023. Writing only the state’s name on the invoice counts as recording the buyer’s address.';

const DELIVERY_ADDRESS_NOTE =
  'If the billing and delivery addresses differ, as in many online orders, record the delivery address on the invoice. CBIC Circular 209/3/2024-GST treats it as the place of supply.';

const NO_ADDRESS_NOTE =
  'From a taxable value of ₹50,000, the invoice must show an unregistered buyer’s name, address and delivery address with the state (rule 46 of the CGST Rules). So a sale without an address fits smaller bills only.';

const BILL_TO_SHIP_TO_NOTE =
  'On the e-way bill, choose the transaction type “Bill To – Ship To” and enter both the bill-to party and the ship-to address in Part A.';

const MOVEMENT_NOTE =
  'Movement by the buyer counts too: section 10(1)(a) applies whether the supplier, the recipient or anyone else moves the goods. What decides is where the movement ends for delivery to the buyer.';

const ZERO_RATED_NOTE =
  'Exports, and supplies to an SEZ unit or developer for authorised operations, are zero-rated under section 16 of the IGST Act. The usual route is to supply under a Letter of Undertaking (LUT) or bond without paying IGST and claim a refund of unused input tax credit. Paying IGST and claiming it back is open only to the classes of persons or goods the Government notifies, so check before choosing that route.';

export function checkTaxType(input: TaxTypeInput): TaxTypeResult | null {
  const sup = input.supplierState;
  if (!stateLabel(sup)) return null;

  const notes: string[] = [];
  const reasons: string[] = [];
  let pos: string; // state code, or '' for outside India
  let head: TaxHead;
  let law: string;
  let zeroRated = false;

  if (input.buyerType === 'export') {
    pos = '';
    head = 'igst';
    zeroRated = true;
    reasons.push('You are located in India and the place of supply is outside India, so the supply is treated as inter-state.');
    law = 'Section 7(5)(a) and section 16 of the IGST Act';
    notes.push(ZERO_RATED_NOTE);
  } else if (input.buyerType === 'sez') {
    pos = input.deliveryState || sup;
    head = 'igst';
    zeroRated = true;
    reasons.push('A supply to an SEZ unit or developer is treated as inter-state, even when the SEZ is in your own state.');
    law = 'Section 7(5)(b), the proviso to section 8(1) and section 16 of the IGST Act';
    notes.push(ZERO_RATED_NOTE);
  } else {
    const deliveryCase = deliveryCaseFor(input.buyerType, input.deliveryCase);
    if (deliveryCase === 'no-address') {
      pos = sup;
      reasons.push(`The buyer is not registered and the invoice shows no address or state, so the place of supply is your own location: ${stateLabel(pos)}.`);
      law = 'Section 10(1)(ca) of the IGST Act';
      notes.push(UNREGISTERED_NOTE, NO_ADDRESS_NOTE);
    } else if (deliveryCase === 'bill-to-ship-to') {
      if (!stateLabel(input.billToState)) return null;
      pos = input.billToState;
      reasons.push(
        `The goods are delivered on the buyer’s instructions, so the buyer is treated as having received them. The place of supply is the buyer’s principal place of business: ${stateLabel(pos)}. Where the truck goes does not change this.`,
      );
      law = 'Section 10(1)(b) of the IGST Act';
      notes.push(BILL_TO_SHIP_TO_NOTE);
    } else {
      if (!stateLabel(input.deliveryState)) return null;
      pos = input.deliveryState;
      if (deliveryCase === 'address-on-invoice') {
        reasons.push(`The buyer is not registered, so the place of supply is the buyer’s address recorded on the invoice: ${stateLabel(pos)}.`);
        law = 'Section 10(1)(ca) of the IGST Act';
        notes.push(UNREGISTERED_NOTE, DELIVERY_ADDRESS_NOTE);
      } else if (deliveryCase === 'movement') {
        reasons.push(`The goods move, so the place of supply is where the movement ends for delivery to the buyer: ${stateLabel(pos)}.`);
        law = 'Section 10(1)(a) of the IGST Act';
        notes.push(MOVEMENT_NOTE);
      } else if (deliveryCase === 'no-movement') {
        reasons.push(`The goods do not move, so the place of supply is where they are when they are delivered: ${stateLabel(pos)}.`);
        law = 'Section 10(1)(c) of the IGST Act';
      } else {
        reasons.push(`The goods are assembled or installed at site, so the place of supply is the place of installation: ${stateLabel(pos)}.`);
        law = 'Section 10(1)(d) of the IGST Act';
      }
    }
    if (pos === sup) {
      head = UTGST_CODES.has(sup) ? 'cgst-utgst' : 'cgst-sgst';
      reasons.push(`Your registration and the place of supply are both in ${stateLabel(sup)}, so this is an intra-state supply.`);
      law += ' and section 8(1)';
      if (head === 'cgst-utgst') {
        notes.push(`${stateLabel(sup)} is a Union territory without its own legislature, so UTGST is charged instead of SGST.`);
      }
    } else {
      head = 'igst';
      reasons.push(`Your registration is in ${stateLabel(sup)} and the place of supply is in ${stateLabel(pos)}, so this is an inter-state supply.`);
      law += ' and section 7(1)';
    }
  }

  let split: TaxTypeResult['split'] = null;
  if (typeof input.taxablePaise === 'number' && input.taxablePaise > 0 && typeof input.rateBp === 'number') {
    const r = calculateGst(input.taxablePaise, input.rateBp, 'exclusive', head === 'igst' ? 'inter' : 'intra');
    split = { cgst: r.cgst, sgst: r.sgst, igst: r.igst, tax: r.gst, total: r.total };
  }

  return {
    head,
    label: HEAD_LABEL[head],
    placeOfSupply: pos ? stateLabel(pos) : 'Outside India',
    reasons,
    law,
    notes,
    zeroRated,
    split,
  };
}

export const TAX_TYPE_LINKS = [
  { title: 'IGST Act, 2017: sections 7, 8 and 10 (CBIC)', url: 'https://taxinformation.cbic.gov.in/' },
  { title: 'CBIC Circular 209/3/2024-GST: goods sold to unregistered persons (PDF)', url: 'https://gstcouncil.gov.in/sites/default/files/2024-09/circular-no-209-03-2024.pdf' },
  { title: 'CBIC flier on IGST (PDF)', url: 'https://cbic-gst.gov.in/hindi/pdf/e-version-igst-fliers/eflier-IGST-23062017.pdf' },
  { title: 'GST portal', url: 'https://www.gst.gov.in/' },
];
