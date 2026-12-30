// E-way bill mistake checker (on /eway-bill-correction): what to do about a wrong e-way bill. Pure function, easy to test.
// It encodes only what the correction guide says: an e-way bill cannot be edited; Part B, the transporter and the validity
// can be changed while it is valid; anything else means cancelling within 24 hours, if no officer has verified it.

export type Mistake = 'vehicle' | 'breakdown' | 'transporter' | 'gstin' | 'document' | 'goods' | 'address' | 'expiry' | 'order-cancelled';
export type Movement = 'not-left' | 'on-the-way' | 'delivered';
export type BillAge = 'under-24' | 'over-24';

export const MISTAKE_LABEL: Record<Mistake, string> = {
  vehicle: 'Vehicle number is wrong',
  breakdown: 'Vehicle broke down or changed',
  transporter: 'Transporter is wrong or changed',
  gstin: 'Buyer or supplier GSTIN is wrong',
  document: 'Invoice number or date is wrong',
  goods: 'HSN, quantity, value or tax is wrong',
  address: 'Delivery address or PIN code is wrong',
  expiry: 'E-way bill is about to expire, or has expired',
  'order-cancelled': 'Order cancelled, goods will not go',
};

export const MOVEMENT_LABEL: Record<Movement, string> = {
  'not-left': 'Goods have not left yet',
  'on-the-way': 'Goods are on the way',
  delivered: 'Goods are delivered',
};

export const AGE_LABEL: Record<BillAge, string> = {
  'under-24': 'Less than 24 hours ago',
  'over-24': 'More than 24 hours ago',
};

/** Part A mistakes: the only correction is a new bill. */
const PART_A: Mistake[] = ['gstin', 'document', 'goods', 'address'];
export const isPartA = (mistake: Mistake) => PART_A.includes(mistake);

/** Whether an officer checked the bill on the road changes the answer only when it would be cancelled. */
export const asksVerified = (mistake: Mistake, movement: Movement, age: BillAge) =>
  movement === 'on-the-way' && age === 'under-24' && (isPartA(mistake) || mistake === 'order-cancelled');

export interface FixInput { mistake: Mistake; movement: Movement; age: BillAge; verified: boolean }

export interface FixResult {
  /** fix: change it on the same bill · cancel: cancel and make a new one · advice: the portal has no fix · none: nothing to change */
  kind: 'fix' | 'cancel' | 'advice' | 'none';
  action: string;
  why: string;
  steps: string[];
  who: string;
  links: { href: string; label: string }[];
}

const GENERATOR = 'The person who generated the bill, usually the supplier.';
const PART_B_WHO = 'The supplier who generated the bill, or the transporter it is assigned to.';
const L = {
  partB: { href: '#how-to-update-part-b-on-the-portal', label: 'Steps to update Part B' },
  cancel: { href: '/eway-bill-cancellation', label: 'How to cancel an e-way bill' },
  after24: { href: '#what-if-the-mistake-is-found-after-24-hours', label: 'After 24 hours: your options' },
  invoice: { href: '#correcting-the-invoice-vs-correcting-the-e-way-bill', label: 'Is the invoice wrong too?' },
  validity: { href: '/eway-bill-validity', label: 'Validity and extension' },
  transporter: { href: '#changing-the-transporter', label: 'Changing the transporter' },
};

export function findFix({ mistake, movement, age, verified }: FixInput): FixResult {
  if (mistake === 'vehicle' || mistake === 'breakdown') {
    if (movement === 'delivered') {
      return {
        kind: 'none',
        action: 'Nothing to change on the bill now',
        why: 'Part B says which vehicle carries the goods. The journey is over, so there is no movement left to cover.',
        steps: ['Keep the transporter’s receipt that shows the vehicle that really carried the goods.', 'Note the mismatch with the invoice, in case an officer asks later.'],
        who: GENERATOR,
        links: [L.invoice],
      };
    }
    return {
      kind: 'fix',
      action: 'Update Part B with the right vehicle number',
      why: 'The vehicle is a Part B detail. You can change it any number of times while the e-way bill is valid, also after 24 hours. The bill number stays the same.',
      steps: [
        movement === 'on-the-way' ? 'Do not send the goods further until the new number is on the bill.' : 'Do this before the vehicle leaves.',
        'Open Update Vehicle No. on the portal, or Update Part-B in EwayEasy.',
        mistake === 'breakdown' ? 'Enter the new vehicle number, the place where the goods were moved to it, and the reason.' : 'Enter the correct vehicle number, the place and the reason.',
        'Check that the bill shows the new number, then send it to the driver.',
      ],
      who: PART_B_WHO,
      links: [L.partB],
    };
  }

  if (mistake === 'transporter') {
    if (movement === 'delivered') {
      return {
        kind: 'none',
        action: 'Nothing to change on the bill now',
        why: 'The transporter details matter while the goods move. After delivery the bill stays as a record.',
        steps: ['Keep the transporter’s receipt with the invoice.'],
        who: GENERATOR,
        links: [L.transporter],
      };
    }
    return {
      kind: 'fix',
      action: 'Change the transporter on the same bill',
      why: 'The Transporter ID can be changed while the bill is valid. If the current transporter has already entered Part B, only they can pass the bill on.',
      steps: [
        'Get the new transporter’s 15-character ID.',
        'Use Update Transporter on the portal and enter the bill number and the new ID.',
        'If the portal refuses because Part B is already entered, ask the current transporter to reassign it or update the vehicle.',
      ],
      who: PART_B_WHO,
      links: [L.transporter],
    };
  }

  if (mistake === 'expiry') {
    if (movement === 'delivered') {
      return {
        kind: 'none',
        action: 'No extension needed',
        why: 'An e-way bill has to be valid while the goods move. Once they are delivered in time, it can expire.',
        steps: ['Keep the delivery receipt with its date and time.'],
        who: GENERATOR,
        links: [L.validity],
      };
    }
    return {
      kind: 'fix',
      action: 'Extend the validity in the 8-hour window',
      why: 'The portal accepts an extension from 8 hours before the bill expires until 8 hours after. Outside that window it refuses.',
      steps: [
        'Check the valid-until time printed on the bill.',
        'Inside the window, open Extend Validity and enter where the goods are now, the distance left and the reason.',
        'If the bill has no vehicle in Part B, update Part B first.',
        movement === 'on-the-way' ? 'Window closed? Do not drive on with an expired bill. Take advice on what to do for this consignment.' : 'Window closed and the goods never left? Do not use the expired bill.',
      ],
      who: PART_B_WHO,
      links: [L.validity],
    };
  }

  // Everything below can only be fixed by cancelling the bill.
  const order = mistake === 'order-cancelled';
  if (movement === 'delivered') {
    return order
      ? {
          kind: 'advice',
          action: 'Treat it as a return, not a cancelled bill',
          why: 'The goods reached the buyer, so the first bill did its job. Goods that come back are a new movement.',
          steps: ['Agree the return with the buyer in writing.', 'Send the goods back on their own document and, where needed, a new e-way bill.', 'Issue a credit note if the sale is reversed.'],
          who: 'The buyer sends the goods back; you correct the sale in your books.',
          links: [L.invoice],
        }
      : {
          kind: 'advice',
          action: 'Correct the invoice, not the e-way bill',
          why: 'The goods have arrived. The e-way bill stays as a record of the movement and cannot be changed.',
          steps: [
            'Compare the invoice with what was really sent.',
            'If the invoice is wrong, correct it with a credit note or debit note, as your accountant advises.',
            'Keep a short note that explains the difference between the two.',
          ],
          who: 'The supplier, with their accountant.',
          links: [L.invoice],
        };
  }

  if (age === 'over-24' || verified) {
    const steps = [
      verified
        ? 'Follow what the officer’s notice or order asks for, and keep the invoice ready.'
        : movement === 'on-the-way'
          ? 'Tell the driver to wait at a safe place. A bill with wrong details can be treated like no bill at a check.'
          : 'Do not send the goods on this bill.',
      ...(mistake === 'gstin' ? ['Ask the wrong recipient to reject the bill on the portal: within 72 hours, or before delivery, whichever is earlier.'] : []),
      'Do not change the invoice number only to get past the portal’s check. That makes two bills for one consignment.',
      'Take advice from your CA or GST adviser on the invoice and a fresh bill.',
    ];
    return {
      kind: 'advice',
      action: verified ? 'You cannot cancel this bill any more' : 'The 24-hour window has closed, so take advice',
      why: verified
        ? 'Once an officer has verified the bill on the way, the portal does not allow it to be cancelled, even within 24 hours.'
        : 'An e-way bill can be cancelled only within 24 hours of being generated. Deleting the invoice in your software does not cancel the bill on the portal.',
      steps: order && !verified ? ['Do not send any goods on this bill.', 'Let it expire. Keep a note that the order was cancelled and the goods never left.', 'Cancel or credit the invoice in your books, as your accountant advises.'] : steps,
      who: 'The supplier, with a CA or GST adviser.',
      links: [L.after24],
    };
  }

  if (order) {
    return {
      kind: 'cancel',
      action: 'Cancel the e-way bill now',
      why: 'If the goods do not move, the bill can be cancelled within 24 hours of being generated.',
      steps: [
        ...(movement === 'on-the-way' ? ['Goods already on the road come back as a new movement. Agree with the transporter first where they go.'] : []),
        'Open Cancel on the portal or in EwayEasy and choose Order cancelled as the reason.',
        'Cancel or credit the invoice in your books.',
        'Tell the transporter not to use the old printout.',
      ],
      who: GENERATOR,
      links: [L.cancel],
    };
  }

  return {
    kind: 'cancel',
    action: 'Cancel the bill and generate a new one',
    why: 'This is a Part A detail. Part A cannot be edited after the bill is generated, so the correct bill has to be a new one.',
    steps: [
      ...(movement === 'on-the-way' ? ['Tell the driver to wait at a safe place until the new bill is ready.'] : []),
      mistake === 'gstin'
        ? 'Check the correct GSTIN with the buyer and on the GST portal.'
        : 'Check the invoice first. If the invoice is wrong too, correct it before anything else.',
      'Cancel the wrong bill with the reason Data entry mistake.',
      'Generate a new e-way bill that matches the invoice.',
      'Send the new bill to the driver and the buyer, and take back the old printout.',
    ],
    who: GENERATOR,
    links: [L.cancel, L.invoice],
  };
}
