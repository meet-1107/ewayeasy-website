/** @jsxRuntime automatic */
// "Ruled" layout in HTML: one boxed grid with column rules from the item heading down to the totals, the way
// printed Indian trade invoices look. Its PDF twin is pdf/RuledPdf.tsx; both read the same view model.
import type { CSSProperties } from 'react';
import { pairRows, ruleColour, tint, type DocumentView, type PartyView } from '@/lib/templates/render';
import type { QrShape } from '@/lib/templates/qr';
import { avoid, BankBlock, Caption, Declaration, exact, FAINT, INK, Signature, SmallTable, SOFT, wrap } from './previewParts';

function RuledParty({ p, accent, line }: { p: PartyView; accent: string; line?: string }) {
  return (
    <div style={{ flex: '1 1 0', minWidth: 0, padding: '5pt 6pt', borderLeft: line }}>
      <Caption color={accent}>{p.title}</Caption>
      <div style={{ fontWeight: 700, fontSize: '1.08em', ...wrap }}>{p.name || '—'}</div>
      {p.lines.map((l, i) => <div key={i} style={{ color: SOFT, ...wrap }}>{l}</div>)}
    </div>
  );
}

export default function RuledPreview({ v, qr }: { v: DocumentView; qr?: QrShape | null }) {
  const { accent } = v;
  const line = `0.75pt solid ${ruleColour(accent)}`;
  const total = v.columns.reduce((a, c) => a + c.width, 0) || 1;
  const cell = (i: number): CSSProperties => ({ borderLeft: i ? line : undefined });
  const pairs = [...v.metaRows, ...v.infoRows, ...v.shippingRows, ...v.transportRows];
  const parties = [v.buyer, v.shipTo, v.notify].filter((p): p is PartyView => !!p);
  const left = v.words || v.breakdown || v.bankRows.length || v.upi;
  return (
    <div style={{ border: line }}>
      <div data-block="keep" style={{ display: 'flex', alignItems: 'center', gap: '10pt', padding: '7pt 8pt', background: tint(accent, 0.94), ...exact, ...avoid }}>
        {v.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.logo} alt="" style={{ width: `${v.logoWidth * 0.75}pt`, maxWidth: '30%', maxHeight: '60pt', objectFit: 'contain', display: 'block', flex: '0 0 auto' }} />
        )}
        <div style={{ flex: '1 1 auto', minWidth: 0, textAlign: 'center' }}>
          <div style={{ fontSize: '2em', lineHeight: 1.2, fontWeight: 800, color: accent, ...wrap }}>{v.seller.name || 'Your business name'}</div>
          {v.seller.lines.map((l, i) => <div key={i} style={{ color: SOFT, ...wrap }}>{l}</div>)}
        </div>
      </div>
      <div data-block="keep" style={{ background: accent, color: '#fff', textAlign: 'center', fontWeight: 800, fontSize: '1.2em', letterSpacing: '0.1em', padding: '2.5pt 6pt', ...exact, ...wrap }}>{v.title}</div>

      {pairRows(pairs, 2).map((row, i) => (
        <div key={i} data-block="keep" style={{ display: 'flex', borderTop: i ? line : undefined, ...avoid }}>
          {row.map(([k, val], j) => (
            <div key={j} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', gap: '4pt', padding: '2pt 6pt', borderLeft: j ? line : undefined }}>
              <span style={{ color: SOFT, flex: '0 0 auto', maxWidth: '45%' }}>{k}:</span>
              <span style={{ fontWeight: 600, minWidth: 0, ...wrap }}>{val}</span>
            </div>
          ))}
        </div>
      ))}

      <div data-block="keep" style={{ display: 'flex', borderTop: line, ...avoid }}>
        {parties.map((p, i) => <RuledParty key={i} p={p} accent={accent} line={i ? line : undefined} />)}
      </div>
      {v.taxNote && <div data-block="keep" style={{ borderTop: line, padding: '3pt 6pt', fontWeight: 700, color: accent, ...wrap }}>{v.taxNote}</div>}

      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <colgroup>{v.columns.map((c) => <col key={c.key} style={{ width: `${(c.width / total) * 100}%` }} />)}</colgroup>
        <thead data-block="head" style={{ display: 'table-header-group' }}>
          <tr>
            {v.columns.map((c, i) => (
              <th key={c.key} scope="col" style={{ ...cell(i), borderTop: line, borderBottom: line, background: tint(accent, 0.86), color: INK, textAlign: c.align, padding: '3pt 4pt', fontSize: '0.88em', fontWeight: 700, ...wrap, ...exact }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {v.rows.length === 0 && (
            <tr><td colSpan={v.columns.length} style={{ padding: '14pt 4pt', textAlign: 'center', color: FAINT }}>{v.emptyMessage}</td></tr>
          )}
          {v.rows.map((r, ri) => (
            <tr key={r.id} data-block="row" style={avoid}>
              {v.columns.map((c, i) => (
                <td key={c.key} style={{ ...cell(i), textAlign: c.align, padding: '3pt 4pt', verticalAlign: 'top', borderTop: ri ? `0.5pt solid ${tint(accent, 0.8)}` : undefined, fontVariantNumeric: 'tabular-nums', fontWeight: c.key === 'amount' ? 700 : 400, ...wrap }}>
                  {r.cells[c.key]}
                  {c.key === 'description' && r.details && <div style={{ color: SOFT, fontSize: '0.88em' }}>{r.details}</div>}
                </td>
              ))}
            </tr>
          ))}
          {v.filler > 0 && v.rows.length > 0 && (
            <tr data-block="split" aria-hidden>{v.columns.map((c, i) => <td key={c.key} style={{ ...cell(i), height: `${v.filler}pt`, padding: 0 }} />)}</tr>
          )}
        </tbody>
      </table>

      {v.schedule && <div style={{ borderTop: line, padding: '5pt 6pt' }}><SmallTable t={v.schedule} accent={accent} title="Delivery schedule" first /></div>}

      <div style={{ display: 'flex', borderTop: line }}>
        <div style={{ flex: '1 1 0', minWidth: 0, padding: left ? '5pt 6pt' : 0 }}>
          {v.words && (
            <div data-block="keep" style={avoid}>
              <Caption color={accent}>Amount in words</Caption>
              <div style={{ fontWeight: 700, ...wrap }}>{v.words}</div>
            </div>
          )}
          {v.breakdown && <SmallTable t={v.breakdown} accent={accent} title="Tax summary" first={!v.words} />}
          <BankBlock v={v} qr={qr} first={!v.words && !v.breakdown} />
        </div>
        <div data-block="keep" style={{ flex: '0 0 42%', borderLeft: line, display: 'flex', flexDirection: 'column', ...avoid }}>
          {v.totalsRows.map((r, i) => (
            <div
              key={i}
              style={{
                display: 'flex', justifyContent: 'space-between', gap: '8pt', padding: r.strong ? '4pt 6pt' : '2pt 6pt', borderBottom: line,
                fontVariantNumeric: 'tabular-nums', fontWeight: r.strong ? 800 : 400, fontSize: r.strong ? '1.15em' : undefined,
                ...(r.strong ? { background: tint(accent, 0.86), ...exact } : {}),
              }}
            >
              <span style={{ color: r.strong ? undefined : SOFT, ...wrap }}>{r.label}</span>
              <span style={{ whiteSpace: 'nowrap' }}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      {v.textBlocks.map((b, i) => (
        <div key={i} data-block="split" style={{ borderTop: line, padding: '4pt 6pt' }}>
          <Caption color={accent}>{b.title}</Caption>
          <div style={{ color: SOFT, ...wrap }}>{b.body}</div>
        </div>
      ))}

      {(v.declaration || v.signature || v.approval) && (
        <div data-block="keep" style={{ display: 'flex', borderTop: line, ...avoid }}>
          <div style={{ flex: '1 1 0', minWidth: 0, padding: '5pt 6pt' }}><Declaration v={v} /></div>
          {v.signature && <div style={{ flex: '0 0 42%', borderLeft: line, padding: '5pt 6pt', textAlign: 'right' }}><Signature s={v.signature} /></div>}
        </div>
      )}
    </div>
  );
}
