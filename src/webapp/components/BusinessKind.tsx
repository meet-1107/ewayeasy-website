'use client';
import { useState } from 'react';
import { BUSINESS_CATEGORIES, BUSINESS_TYPES, MAX_BUSINESS_KIND, OTHER_BUSINESS_CATEGORY, OTHER_BUSINESS_TYPE, type BusinessKind } from '../shared/business-kind';
import { FormInput, FormSelect } from './FormInput';

const optionsOf = (list: readonly string[], other: string) => [...list, other].map((value) => ({ value, label: value }));
const typeOptions = optionsOf(BUSINESS_TYPES, OTHER_BUSINESS_TYPE);
const categoryOptions = optionsOf(BUSINESS_CATEGORIES, OTHER_BUSINESS_CATEGORY);

/** Business type, then business category: picked from a list, or written by the user after "Other" (the app's BusinessKindFields). */
export function BusinessKindFields({ value, onChange }: { value: BusinessKind; onChange: (change: BusinessKind) => void }) {
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <KindField id="business-type" label="Business type" placeholder="Choose business type" ownLabel="Write your business type" ownPlaceholder="For example: Import and export" options={typeOptions} other={OTHER_BUSINESS_TYPE} value={value.businessType ?? ''} onChange={(businessType) => onChange({ businessType })} />
      <KindField id="business-category" label="Business category" placeholder="Choose business category" ownLabel="Write your business category" ownPlaceholder="For example: Toys and gifts" options={categoryOptions} other={OTHER_BUSINESS_CATEGORY} value={value.businessCategory ?? ''} onChange={(businessCategory) => onChange({ businessCategory })} />
    </div>
  );
}

function KindField({ id, label, placeholder, ownLabel, ownPlaceholder, options, other, value, onChange }: { id: string; label: string; placeholder: string; ownLabel: string; ownPlaceholder: string; options: { value: string; label: string }[]; other: string; value: string; onChange: (value: string) => void }) {
  // Kept apart from the value: words typed so far may match one of the list ("Retail" on the way to "Retail and repair").
  const [writing, setWriting] = useState(value === other || (value !== '' && !options.some((option) => option.value === value)));
  return (
    <div className="grid gap-4">
      <FormSelect id={id} label={label} value={writing ? other : value} placeholder={placeholder} options={options} onChange={(event) => { const next = event.target.value; setWriting(next === other); if (next !== other || !writing) onChange(next); }} />
      {/* Left empty, it is saved as plain "Other". */}
      {writing ? <FormInput id={`${id}-own`} label={ownLabel} value={value === other ? '' : value} onChange={(event) => onChange(event.target.value.trim() ? event.target.value : other)} placeholder={ownPlaceholder} maxLength={MAX_BUSINESS_KIND} /> : null}
    </div>
  );
}
