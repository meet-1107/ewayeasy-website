// IGST or CGST + SGST/UTGST for a supply of GOODS. Pure function: no I/O, no dates, easy to test.
// Encodes sections 7, 8 and 10(1) of the IGST Act, 2017 and the UTGST Act's list of Union territories,
// as printed on the CBIC tax information portal (checked 20 Dec 2026). Services follow section 12
// and are deliberately not covered.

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
export type DeliveryCase = 'movement' | 'bill-to-ship-to' | 'no-movement' | 'installation';
export type TaxHead = 'igst' | 'cgst-sgst' | 'cgst-utgst';

export interface TaxTypeInput {
  /** GST state code of the registration (GSTIN) that issues the invoice. */
  supplierState: string;
  buyerType: BuyerType;
  deliveryCase: DeliveryCase;
  /** Where the movement ends, where the goods are at delivery, or the installation site. */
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
  installation: 'Goods are assembled or installed at the buyer’s site',
};

/** States and UTs a supplier can be registered in (Other Territory is kept, Centre Jurisdiction is not listed). */
export const STATE_OPTIONS = GST_STATES;

export function stateLabel(code: string): string {
  return GST_STATES.find((s) => s.code === code)?.name ?? '';
}

const UNREGISTERED_NOTE =
  'A 2023 amendment inserts clause (ca) in section 10(1): for a buyer who is not registered, the place of supply would be the address recorded on the invoice (or your own location if no address is recorded). The CBIC copy of the Act shows this clause as not yet brought into force, so the rule above still decides. Check its status before relying on this.';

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
    if (input.deliveryCase === 'bill-to-ship-to') {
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
      if (input.deliveryCase === 'movement') {
        reasons.push(`The goods move, so the place of supply is where the movement ends for delivery to the buyer: ${stateLabel(pos)}.`);
        law = 'Section 10(1)(a) of the IGST Act';
        notes.push(MOVEMENT_NOTE);
      } else if (input.deliveryCase === 'no-movement') {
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
    if (input.buyerType === 'unregistered') notes.push(UNREGISTERED_NOTE);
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
  { title: 'CBIC flier on IGST (PDF)', url: 'https://cbic-gst.gov.in/hindi/pdf/e-version-igst-fliers/eflier-IGST-23062017.pdf' },
  { title: 'GST portal', url: 'https://www.gst.gov.in/' },
];
