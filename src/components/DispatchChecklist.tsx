'use client';

/** What to check before the truck leaves. On the generator page and the correction guide; prints on one page. */
const GROUPS: { title: string; items: string[] }[] = [
  {
    title: 'Invoice or challan',
    items: ['Number and date are the same on the document and the e-way bill', 'Goods, quantity and HSN code match what is loaded', 'Taxable value and GST match, to the rupee'],
  },
  {
    title: 'Buyer and place',
    items: ['Buyer’s GSTIN checked, or URP for an unregistered buyer', 'Delivery address and PIN code are where the goods really go', 'Dispatch PIN code is where the goods really leave from'],
  },
  {
    title: 'Vehicle',
    items: ['Vehicle number in Part B read from the number plate', 'Transporter ID, if a transporter carries the goods', 'Valid-until time is enough for the journey'],
  },
  {
    title: 'Papers with the driver',
    items: ['The e-way bill number is on the bill, not only a Part A slip', 'Invoice or challan copy given to the driver', 'Driver has a phone number to call if the vehicle changes'],
  },
];

export default function DispatchChecklist({ headingLevel: H = 'h2', className = '' }: { headingLevel?: 'h2' | 'h3'; className?: string }) {
  // Prints this list alone: `print-checklist` on <html> hides the rest of the page (globals.css).
  const print = () => {
    const root = document.documentElement;
    root.classList.add('print-checklist');
    window.addEventListener('afterprint', () => root.classList.remove('print-checklist'), { once: true });
    window.print();
  };
  return (
    <section id="dispatch-checklist" aria-labelledby="checklist-h" className={`dispatch-checklist scroll-mt-24 rounded-3xl border border-brand-900/10 bg-white p-5 md:p-7 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <H id="checklist-h" className="font-display text-2xl font-bold text-ink">Checklist before the goods leave</H>
          <p className="mt-1.5 text-ink-soft">Twelve points, two minutes. Print it and keep it at the loading point.</p>
        </div>
        <button type="button" onClick={print} className="btn-ghost no-print px-4 py-2.5 text-sm">Print the checklist</button>
      </div>
      <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="font-semibold text-ink">{g.title}</p>
            <ul className="mt-2.5 space-y-2.5">
              {g.items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-6 text-ink-soft">
                  <span aria-hidden className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded border-2 border-brand-700" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
