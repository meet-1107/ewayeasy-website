// Copied from ewb-vendor-app/components/UpiPaySheet.tsx (the pure helpers; keep in sync; do not edit logic here).
import qrcode from 'qrcode-generator';
import { ApiError } from '../api';

/** Rupees with 2 decimals, as UPI apps expect in the `am` field. */
function upiAmount(paise: number) {
  return (paise / 100).toFixed(2);
}

/** The UPI payment link (upi://pay…) that UPI apps open and that the QR code holds. */
export function upiLink(payee: { id: string; name: string }, credits: number, amountPaise: number) {
  const params = [
    ['pa', payee.id],
    ['pn', payee.name],
    ['am', upiAmount(amountPaise)],
    ['cu', 'INR'],
    ['tn', `E-Way Easy ${credits} credits`],
  ];
  return `upi://pay?${params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')}`;
}

/** Plain words for what went wrong when sending the UTR. */
export function claimError(error: unknown) {
  if (!(error instanceof ApiError)) return 'Could not send the payment details. Please try again.';
  if (error.offline) return 'You appear to be offline. Connect to the internet and tap Submit again.';
  if (error.code === 'bad_utr') return 'That does not look like a UTR. Enter the 12-digit UPI Ref No. from the payment details in your UPI app.';
  if (error.code === 'utr_used') return 'This UTR was already submitted. If you paid again, enter the new payment’s UTR.';
  if (error.code === 'upi_off') return 'UPI payment is not available right now. Please try again later.';
  return error.message;
}

/** The QR code as one SVG path with a 4-module white quiet zone (same drawing as the app's QrCode). */
export function upiQr(value: string) {
  const code = qrcode(0, 'M');
  code.addData(value);
  code.make();
  const count = code.getModuleCount();
  let d = '';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) if (code.isDark(row, col)) d += `M${col + 4} ${row + 4}h1v1h-1z`;
  }
  return { total: count + 8, d };
}
