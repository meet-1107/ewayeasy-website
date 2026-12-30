'use client';
/** @jsxRuntime automatic */
// The strip of ready-made invoice designs above the form. The pictures are the first page of the real PDF.
import { memo, useEffect, useRef } from 'react';
import { formText } from '@/lib/formText';
import type { Branding } from '@/lib/templates/model';
import { DESIGN_IMAGE_SIZE, designImage, designOf, INVOICE_DESIGNS, type InvoiceDesign } from '@/lib/templates/designs';

function DesignGallery({ layout, accent, font, gst, onChoose }: Pick<Branding, 'layout' | 'accent' | 'font'> & { gst: boolean; onChoose: (d: InvoiceDesign) => void }) {
  const current = designOf({ layout, accent, font });
  const strip = useRef<HTMLFieldSetElement>(null);
  // A tap before the page has started marks the picture but reaches no code: take that choice over once.
  useEffect(() => {
    const early = strip.current?.querySelector<HTMLInputElement>('input:checked')?.value;
    const d = early && early !== current ? INVOICE_DESIGNS.find((x) => x.id === early) : undefined;
    if (d) onChoose(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the strip appears
  }, []);
  return (
    <fieldset ref={strip} className="no-print min-w-0">
      <legend className="mb-2 text-sm font-semibold text-ink">Choose a design. You can change it any time, and nothing you typed is lost.</legend>
      <div className="-mx-4 flex snap-x gap-2.5 overflow-x-auto scroll-px-4 px-4 pb-1.5 pt-1 lg:mx-0 lg:grid lg:grid-cols-8 lg:gap-3 lg:overflow-visible lg:px-0">
        {INVOICE_DESIGNS.map((d, i) => (
          <label key={d.id} className="relative w-[112px] shrink-0 cursor-pointer snap-start lg:w-auto" title={d.hint}>
            <input type="radio" name="invoice-design" autoComplete="off" value={d.id} checked={current === d.id} onChange={() => onChoose(d)} className="peer sr-only" />
            <span className="block overflow-hidden rounded-xl border-2 border-brand-900/10 bg-white transition hover:border-brand-600 peer-checked:border-brand-700 peer-checked:ring-2 peer-checked:ring-brand-700/25 peer-focus-visible:ring-2 peer-focus-visible:ring-amber-500 peer-focus-visible:ring-offset-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={designImage(d.id, gst)} alt="" width={DESIGN_IMAGE_SIZE.width} height={DESIGN_IMAGE_SIZE.height} loading={i < 3 ? 'eager' : 'lazy'} decoding="async"
                className="block aspect-[4/5] w-full object-cover object-top" />
            </span>
            <span className="mt-1 block text-center text-[13px] font-semibold text-ink-soft peer-checked:text-brand-700">
              {formText(d.label)}
              <span className="sr-only"> · {d.hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export default memo(DesignGallery);
