/** @jsxRuntime automatic */
// Pieces shared by the HTML layouts (DocumentPreview and RuledPreview). Server-safe: no hooks, no browser APIs.
// `data-block` marks what the page counter measures (see PreviewPane): "keep" and "row" never split between two
// pages, "split" may, "head" is the table heading repeated on every page.
import type { CSSProperties, ReactNode } from 'react';
import type { DocumentView, Pair, TableView, UpiView } from '@/lib/templates/render';
import type { QrShape } from '@/lib/templates/qr';

export const INK = '#1d2622';
export const SOFT = '#55625c';
export const FAINT = '#8a958f';
export const RULE = '#d9dfdc';

export const wrap: CSSProperties = { overflowWrap: 'anywhere', wordBreak: 'break-word', whiteSpace: 'pre-line' };
export const avoid: CSSProperties = { breakInside: 'avoid', pageBreakInside: 'avoid' };
export const exact: CSSProperties = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' };

export function Caption({ children, color = FAINT }: { children: ReactNode; color?: string }) {
  return <div style={{ fontSize: '0.8em', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color, marginBottom: '2pt' }}>{children}</div>;
}

export function SmallTable({ t, accent, title, first }: { t: TableView; accent: string; title: string; first?: boolean }) {
  return (
    <div data-block="keep" style={{ marginTop: first ? 0 : '7pt', ...avoid }}>
      <Caption color={accent}>{title}</Caption>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: t.widths ? 'fixed' : 'auto' }}>
        {t.widths && (
          <colgroup>{t.widths.map((w, i) => <col key={i} style={{ width: `${(w / t.widths!.reduce((a, b) => a + b, 0)) * 100}%` }} />)}</colgroup>
        )}
        <thead>
          <tr>{t.headers.map((h, i) => <th key={i} style={{ textAlign: t.align[i] ?? 'left', padding: '2pt 4pt', borderBottom: `0.75pt solid ${RULE}`, color: SOFT, fontWeight: 600 }}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {t.rows.map((r, ri) => (
            <tr key={ri} style={avoid}>
              {r.map((c, i) => <td key={i} style={{ textAlign: t.align[i] ?? 'left', padding: '2pt 4pt', borderBottom: `0.5pt solid ${RULE}`, fontVariantNumeric: 'tabular-nums', fontWeight: ri === t.rows.length - 1 && t.headers[0] === 'GST rate' ? 700 : 400, ...wrap }}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** UPI payment code with the ID and amount under it. Without `qr` (still loading) its space stays empty. */
export function UpiCode({ upi, qr }: { upi: UpiView; qr?: QrShape | null }) {
  const side = `${upi.mm}mm`;
  return (
    <div style={{ width: `${upi.mm + 7}mm`, flex: '0 0 auto', textAlign: 'center', fontSize: '0.86em', lineHeight: 1.3 }}>
      <div style={{ fontWeight: 700 }}>{upi.title}</div>
      <div style={{ width: side, height: side, margin: '0 auto', background: '#fff' }}>
        {qr && (
          <svg viewBox={`0 0 ${qr.size} ${qr.size}`} width="100%" height="100%" role="img" aria-label="UPI QR code" shapeRendering="crispEdges" style={{ display: 'block' }}>
            <rect width={qr.size} height={qr.size} fill="#fff" />
            <path d={qr.d} fill="#000" data-qr="" />
          </svg>
        )}
      </div>
      {upi.idLines.map((l, i) => <div key={i} style={{ fontWeight: 600 }}>{l}</div>)}
      {upi.amount && <div style={{ fontWeight: 700 }}>{upi.amount}</div>}
    </div>
  );
}

/** Bank details with the UPI code beside them. */
export function BankBlock({ v, qr, first }: { v: DocumentView; qr?: QrShape | null; first?: boolean }) {
  if (!v.bankRows.length && !v.upi) return null;
  const rows: Pair[] = v.bankRows;
  return (
    <div data-block="keep" style={{ marginTop: first ? 0 : '7pt', ...avoid, ...(v.upi ? { display: 'flex', gap: '8pt', justifyContent: 'space-between' } : {}) }}>
      {rows.length > 0 && (
        <div style={{ minWidth: 0, ...(v.upi ? { flex: '1 1 0' } : {}) }}>
          <Caption color={v.accent}>Bank details</Caption>
          {rows.map(([k, val], i) => <div key={i} style={wrap}><span style={{ color: SOFT }}>{k}: </span><span style={{ fontWeight: 600 }}>{val}</span></div>)}
        </div>
      )}
      {v.upi && <UpiCode upi={v.upi} qr={qr} />}
    </div>
  );
}

/** Declaration, "prepared / approved by" lines and the signature. */
export function Declaration({ v }: { v: DocumentView }) {
  return (
    <>
      {v.declaration && (
        <>
          <Caption color={v.accent}>{v.declaration.title}</Caption>
          <div style={{ color: SOFT, ...wrap }}>{v.declaration.body}</div>
        </>
      )}
      {v.approval && (
        <div style={{ display: 'flex', gap: '14pt', marginTop: v.declaration ? '8pt' : 0 }}>
          {([['Prepared by', v.approval.prepared], ['Approved by', v.approval.approved]] as const).map(([k, val]) => (
            <div key={k} style={{ flex: '1 1 0' }}>
              <div style={{ height: '26pt' }} />
              <div style={{ borderTop: `0.75pt solid ${SOFT}`, paddingTop: '2pt', color: SOFT }}>{k}{val ? `: ${val}` : ''}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
export function Signature({ s }: { s: NonNullable<DocumentView['signature']> }) {
  return (
    <>
      <div style={{ fontWeight: 700, ...wrap }}>For {s.forName}</div>
      <div style={{ height: '28pt' }} />
      <div style={{ borderTop: `0.75pt solid ${SOFT}`, paddingTop: '2pt' }}>
        {s.name && <div style={{ fontWeight: 600, ...wrap }}>{s.name}</div>}
        <div style={{ color: SOFT }}>{s.title}</div>
      </div>
    </>
  );
}
