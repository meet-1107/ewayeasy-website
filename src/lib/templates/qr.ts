// QR code drawing shared by the HTML preview, the PDF and the thermal receipt. It pulls in the QR library, so the
// browser loads this file only when a document really prints a code: `await import('@/lib/templates/qr')`.
import qrcode from 'qrcode-generator';

/** Empty border every scanner needs, in modules. */
export const QUIET_ZONE = 4;

export interface QrShape {
  /** Side of the drawing in modules, quiet zone included. */
  size: number;
  /** One SVG path of all dark modules, in module units: works in SVG, react-pdf and the receipt alike. */
  d: string;
}

/** Dark (true) and light modules, row by row, without the quiet zone. */
export function qrMatrix(text: string): boolean[][] {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => qr.isDark(row, col)));
}

/** The code as one path. Dark modules next to each other are joined into one bar, so no hairlines show in print. */
export function qrShape(text: string): QrShape {
  const m = qrMatrix(text);
  let d = '';
  m.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (!line[col]) continue;
      const from = col;
      while (line[col + 1]) col++;
      const w = col - from + 1;
      d += `M${from + QUIET_ZONE} ${row + QUIET_ZONE}h${w}v1h-${w}z`;
    }
  });
  return { size: m.length + QUIET_ZONE * 2, d };
}
