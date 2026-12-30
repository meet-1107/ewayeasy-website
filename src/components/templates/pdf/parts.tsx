/** @jsxRuntime automatic */
// react-pdf pieces shared by the PDF layouts (PdfDocument and RuledPdf). The HTML twins are in ../previewParts.tsx.
import { Path, Rect, Svg, Text, View } from '@react-pdf/renderer';
import type { ReactNode } from 'react';
import type { DocumentView, TableView, UpiView } from '@/lib/templates/render';
import { qrShape } from '@/lib/templates/qr';

export const INK = '#1d2622';
export const SOFT = '#55625c';
export const FAINT = '#8a958f';
export const RULE = '#d9dfdc';
const mm = (v: number) => (v * 72) / 25.4;

export function Caption({ children, color = FAINT, size }: { children: ReactNode; color?: string; size: number }) {
  return <Text style={{ fontSize: size * 0.8, fontWeight: 700, letterSpacing: 0.5, color, marginBottom: 2, textTransform: 'uppercase' }} minPresenceAhead={24}>{children}</Text>;
}

export function SmallTable({ t, accent, title, size, boldLast, first }: { t: TableView; accent: string; title: string; size: number; boldLast?: boolean; first?: boolean }) {
  const ws = t.widths ?? t.headers.map(() => 1);
  const sum = ws.reduce((a, b) => a + b, 0);
  const w = (i: number) => `${(ws[i] / sum) * 100}%`;
  return (
    <View style={{ marginTop: first ? 0 : 7 }} wrap={false}>
      <Caption color={accent} size={size}>{title}</Caption>
      <View style={{ flexDirection: 'row', borderBottomWidth: 0.75, borderBottomColor: RULE }}>
        {t.headers.map((h, i) => <Text key={i} style={{ width: w(i), padding: 2, color: SOFT, fontWeight: 700, textAlign: t.align[i] ?? 'left' }}>{h}</Text>)}
      </View>
      {t.rows.map((r, ri) => (
        <View key={ri} style={{ flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: RULE }}>
          {r.map((c, i) => <Text key={i} style={{ width: w(i), padding: 2, textAlign: t.align[i] ?? 'left', fontWeight: boldLast && ri === t.rows.length - 1 ? 700 : 400 }}>{c}</Text>)}
        </View>
      ))}
    </View>
  );
}

/** UPI payment code as vector shapes, with the ID and amount under it. */
export function UpiCode({ upi, size }: { upi: UpiView; size: number }) {
  const qr = qrShape(upi.link);
  const side = mm(upi.mm);
  const text = { fontSize: size * 0.86, fontWeight: 700 as const, textAlign: 'center' as const };
  return (
    <View style={{ width: mm(upi.mm + 7), alignItems: 'center' }}>
      <Text style={text}>{upi.title}</Text>
      <Svg viewBox={`0 0 ${qr.size} ${qr.size}`} style={{ width: side, height: side }}>
        <Rect x={0} y={0} width={qr.size} height={qr.size} fill="#ffffff" />
        <Path d={qr.d} fill="#000000" />
      </Svg>
      {upi.idLines.map((l, i) => <Text key={i} style={text}>{l}</Text>)}
      {upi.amount ? <Text style={text}>{upi.amount}</Text> : null}
    </View>
  );
}

/** Bank details with the UPI code beside them. */
export function BankBlock({ v, first }: { v: DocumentView; first?: boolean }) {
  if (!v.bankRows.length && !v.upi) return null;
  return (
    <View wrap={false} style={{ marginTop: first ? 0 : 7, ...(v.upi ? { flexDirection: 'row', justifyContent: 'space-between', gap: 8 } : {}) }}>
      {v.bankRows.length > 0 && (
        <View style={v.upi ? { flex: 1 } : {}}>
          <Caption color={v.accent} size={v.size}>Bank details</Caption>
          {v.bankRows.map(([k, val], i) => <Text key={i}><Text style={{ color: SOFT }}>{k}: </Text><Text style={{ fontWeight: 700 }}>{val}</Text></Text>)}
        </View>
      )}
      {v.upi && <UpiCode upi={v.upi} size={v.size} />}
    </View>
  );
}

/** Declaration and "prepared / approved by" lines. */
export function Declaration({ v }: { v: DocumentView }) {
  return (
    <>
      {v.declaration && (
        <>
          <Caption color={v.accent} size={v.size}>{v.declaration.title}</Caption>
          <Text style={{ color: SOFT }}>{v.declaration.body}</Text>
        </>
      )}
      {v.approval && (
        <View style={{ flexDirection: 'row', gap: 14, marginTop: v.declaration ? 8 : 0 }}>
          {([['Prepared by', v.approval.prepared], ['Approved by', v.approval.approved]] as const).map(([k, val]) => (
            <View key={k} style={{ flex: 1, marginTop: 26, borderTopWidth: 0.75, borderTopColor: SOFT, paddingTop: 2 }}>
              <Text style={{ color: SOFT }}>{k}{val ? `: ${val}` : ''}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

export function Signature({ s }: { s: NonNullable<DocumentView['signature']> }) {
  return (
    <>
      <Text style={{ fontWeight: 700, textAlign: 'right' }}>For {s.forName}</Text>
      <View style={{ height: 24 }} />
      <View style={{ borderTopWidth: 0.75, borderTopColor: SOFT, paddingTop: 2, width: '100%', alignItems: 'flex-end' }}>
        {s.name ? <Text style={{ fontWeight: 700 }}>{s.name}</Text> : null}
        <Text style={{ color: SOFT }}>{s.title}</Text>
      </View>
    </>
  );
}
