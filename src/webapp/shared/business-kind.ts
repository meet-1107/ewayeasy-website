// Copied from ewb-vendor-app/lib/domain.ts (keep in sync; do not edit logic here)
import type { Business } from './domain';

/** What a business is and what it sells, chosen in the business details (the app keeps them in the same record). */
export type BusinessKind = { businessType?: string; businessCategory?: string };
/** The business record as the app saves it. */
export type BusinessRecord = Business & BusinessKind;

export const BUSINESS_TYPES: readonly string[] = ['Retail', 'Wholesale', 'Manufacturing', 'Trading', 'Distribution', 'Service', 'Construction', 'E-commerce', 'Agriculture', 'Food & Hospitality'];
export const OTHER_BUSINESS_TYPE = 'Other';
export const BUSINESS_CATEGORIES: readonly string[] = [
  'Textile & Garments', 'Hardware & Plumbing', 'Electrical & Electronics', 'Automobile & Spare Parts', 'Medical & Pharmacy', 'Furniture & Interior', 'Jewellery', 'FMCG',
  'Packaging & Printing', 'Chemical & Industrial Supplies', 'Transport & Logistics', 'Professional Services',
];
export const OTHER_BUSINESS_CATEGORY = 'Other Business';
/** Longest type or category a user can write. */
export const MAX_BUSINESS_KIND = 40;

/** A type or category as it is saved: one from the list when the words match it, else the user's own. */
export function cleanBusinessKind(value: string | undefined, list: readonly string[]): string {
  const words = (value ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_BUSINESS_KIND).trim();
  return list.find((item) => item.toLowerCase() === words.toLowerCase()) ?? words;
}
