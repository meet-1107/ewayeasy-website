/** @jsxRuntime automatic */
// "Ruled" layout as a PDF: one boxed grid with column rules from the item heading down to the totals.
// Same view model and the same boxes as ../RuledPreview.tsx.
import { Image, Text, View } from '@react-pdf/renderer';
import type { Style } from '@react-pdf/types';
import { pairRows, ruleColour, tint, type DocumentView, type PartyView } from '@/lib/templates/render';
import { BankBlock, Caption, Declaration, FAINT, INK, Signature, SmallTable, SOFT } from './parts';

export default function RuledPdf({ v }: { v: DocumentView }) {
  const { accent, size } = v;
  const colour = ruleColour(accent);
  const top: Style = { borderTopWidth: 0.75, borderTopColor: colour, borderTopStyle: 'solid' };
  const leftRule = (on: boolean): Style => (on ? { borderLeftWidth: 0.75, borderLeftColor: colour, borderLeftStyle: 'solid' } : {});
  const total = v.columns.reduce((a, c) => a + c.width, 0) || 1;
  const width = (w: number) => `${(w / total) * 100}%`;
  const pairs = [...v.metaRows, ...v.infoRows, ...v.shippingRows, ...v.transportRows];
  const parties = [v.buyer, v.shipTo, v.notify].filter((p): p is PartyView => !!p);
  const left = v.words || v.breakdown || v.bankRows.length || v.upi;
  const pad = { paddingVertical: 3, paddingHorizontal: 4 };
  return (
    <View style={{ borderWidth: 0.75, borderColor: colour, borderStyle: 'solid' }}>
      <View wrap={false} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7, paddingHorizontal: 8, backgroundColor: tint(accent, 0.94) }}>
        {v.logo ? <Image src={v.logo} style={{ width: v.logoWidth * 0.75, maxWidth: '30%', maxHeight: 60, objectFit: 'contain' }} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: size * 2, fontWeight: 700, color: accent, textAlign: 'center' }}>{v.seller.name || 'Your business name'}</Text>
          {v.seller.lines.map((l, i) => <Text key={i} style={{ color: SOFT, textAlign: 'center' }}>{l}</Text>)}
        </View>
      </View>
      <View wrap={false} style={{ backgroundColor: accent, paddingVertical: 2.5, paddingHorizontal: 6 }}>
        <Text style={{ color: '#ffffff', textAlign: 'center', fontWeight: 700, fontSize: size * 1.2, letterSpacing: 1 }}>{v.title}</Text>
      </View>

      {pairRows(pairs, 2).map((row, i) => (
        <View key={i} wrap={false} style={{ flexDirection: 'row', ...(i ? top : {}) }}>
          {row.map(([k, val], j) => (
            <View key={j} style={{ flex: 1, flexDirection: 'row', paddingVertical: 2, paddingHorizontal: 6, ...leftRule(j > 0) }}>
              <Text style={{ color: SOFT, maxWidth: '45%' }}>{k}: </Text>
              <Text style={{ fontWeight: 700, flex: 1 }}>{val}</Text>
            </View>
          ))}
        </View>
      ))}

      <View wrap={false} style={{ flexDirection: 'row', ...top }}>
        {parties.map((p, i) => (
          <View key={i} style={{ flex: 1, paddingVertical: 5, paddingHorizontal: 6, ...leftRule(i > 0) }}>
            <Caption color={accent} size={size}>{p.title}</Caption>
            <Text style={{ fontWeight: 700, fontSize: size * 1.08 }}>{p.name || '—'}</Text>
            {p.lines.map((l, k) => <Text key={k} style={{ color: SOFT }}>{l}</Text>)}
          </View>
        ))}
      </View>
      {v.taxNote && <View wrap={false} style={{ ...top, paddingVertical: 3, paddingHorizontal: 6 }}><Text style={{ fontWeight: 700, color: accent }}>{v.taxNote}</Text></View>}

      <View>
        <View fixed style={{ flexDirection: 'row', backgroundColor: tint(accent, 0.86), ...top, borderBottomWidth: 0.75, borderBottomColor: colour, borderBottomStyle: 'solid' }}>
          {v.columns.map((c, i) => (
            <View key={c.key} style={{ width: width(c.width), ...pad, ...leftRule(i > 0) }}>
              <Text style={{ color: INK, fontWeight: 700, fontSize: size * 0.88, textAlign: c.align }}>{c.label}</Text>
            </View>
          ))}
        </View>
        {v.rows.length === 0 && <Text style={{ padding: 14, textAlign: 'center', color: FAINT }}>{v.emptyMessage}</Text>}
        {v.rows.map((r, ri) => (
          <View key={r.id} wrap={false} style={{ flexDirection: 'row' }}>
            {v.columns.map((c, i) => (
              <View key={c.key} style={{ width: width(c.width), ...pad, ...leftRule(i > 0), ...(ri ? { borderTopWidth: 0.5, borderTopColor: tint(accent, 0.8), borderTopStyle: 'solid' } : {}) }}>
                <Text style={{ textAlign: c.align, fontWeight: c.key === 'amount' ? 700 : 400 }}>{r.cells[c.key] ?? ''}</Text>
                {c.key === 'description' && r.details ? <Text style={{ color: SOFT, fontSize: size * 0.88 }}>{r.details}</Text> : null}
              </View>
            ))}
          </View>
        ))}
        {v.filler > 0 && v.rows.length > 0 && (
          <View style={{ flexDirection: 'row', height: v.filler }}>
            {v.columns.map((c, i) => <View key={c.key} style={{ width: width(c.width), ...leftRule(i > 0) }} />)}
          </View>
        )}
      </View>

      {v.schedule && <View style={{ ...top, paddingVertical: 5, paddingHorizontal: 6 }}><SmallTable t={v.schedule} accent={accent} title="Delivery schedule" size={size} first /></View>}

      <View style={{ flexDirection: 'row', ...top }}>
        <View style={{ flex: 1, ...(left ? { paddingVertical: 5, paddingHorizontal: 6 } : {}) }}>
          {v.words && (
            <View wrap={false}>
              <Caption color={accent} size={size}>Amount in words</Caption>
              <Text style={{ fontWeight: 700 }}>{v.words}</Text>
            </View>
          )}
          {v.breakdown && <SmallTable t={v.breakdown} accent={accent} title="Tax summary" size={size} boldLast first={!v.words} />}
          <BankBlock v={v} first={!v.words && !v.breakdown} />
        </View>
        <View style={{ width: '42%', ...leftRule(true) }}>
          <View wrap={false}>
            {v.totalsRows.map((r, i) => (
              <View
                key={i}
                style={{
                  flexDirection: 'row', justifyContent: 'space-between', paddingVertical: r.strong ? 4 : 2, paddingHorizontal: 6,
                  borderBottomWidth: 0.75, borderBottomColor: colour, borderBottomStyle: 'solid', ...(r.strong ? { backgroundColor: tint(accent, 0.86) } : {}),
                }}
              >
                <Text style={{ color: r.strong ? INK : SOFT, fontWeight: r.strong ? 700 : 400, fontSize: r.strong ? size * 1.15 : size, flex: 1, paddingRight: 6 }}>{r.label}</Text>
                <Text style={{ fontWeight: r.strong ? 700 : 400, fontSize: r.strong ? size * 1.15 : size, color: INK }}>{r.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {v.textBlocks.map((b, i) => (
        <View key={i} style={{ ...top, paddingVertical: 4, paddingHorizontal: 6 }}>
          <Caption color={accent} size={size}>{b.title}</Caption>
          <Text style={{ color: SOFT }}>{b.body}</Text>
        </View>
      ))}

      {(v.declaration || v.signature || v.approval) && (
        <View wrap={false} style={{ flexDirection: 'row', ...top }}>
          <View style={{ flex: 1, paddingVertical: 5, paddingHorizontal: 6 }}><Declaration v={v} /></View>
          {v.signature && <View style={{ width: '42%', alignItems: 'flex-end', paddingVertical: 5, paddingHorizontal: 6, ...leftRule(true) }}><Signature s={v.signature} /></View>}
        </View>
      )}
    </View>
  );
}
