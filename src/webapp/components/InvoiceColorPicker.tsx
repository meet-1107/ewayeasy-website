'use client';
import { INVOICE_COLORS, PLAIN_INVOICE } from '../shared/domain';
import { Icon } from '../ui';

/** Invoice colour swatches, as in the app. The first one ('') is the layout's own colour. */
export function InvoiceColorPicker({ label, value, layoutColor, onChange }: { label: string; value: string; layoutColor: string; onChange: (hex: string) => void }) {
  const choices = [{ hex: '', name: 'Layout colour' }, ...INVOICE_COLORS];
  const selected = choices.find((choice) => choice.hex.toLowerCase() === value.toLowerCase()) ?? choices[0];
  return (
    <fieldset>
      <legend className="mb-1.5 block text-sm font-medium text-ink">{label}: <span className="font-normal text-ink-soft">{selected.name}</span></legend>
      <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={label}>
        {choices.map((choice) => {
          const active = choice === selected;
          return (
            <button
              key={choice.name}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={choice.name}
              title={choice.name}
              onClick={() => onChange(choice.hex)}
              className={`grid h-8 w-8 place-items-center rounded-full ring-offset-2 transition ${choice.hex === PLAIN_INVOICE ? 'border border-ink-faint' : ''} ${active ? 'ring-2 ring-ink' : 'hover:ring-2 hover:ring-ew-line'}`}
              style={{ backgroundColor: choice.hex || layoutColor }}
            >
              {active ? <Icon name="check" className={`h-4 w-4 ${choice.hex === PLAIN_INVOICE ? 'text-ink' : 'text-white'}`} /> : !choice.hex ? <span className="text-[10px] font-bold text-white">A</span> : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
