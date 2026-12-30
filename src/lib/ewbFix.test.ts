import { describe, expect, it } from 'vitest';
import { asksVerified, findFix, MISTAKE_LABEL, MOVEMENT_LABEL, AGE_LABEL, isPartA, type BillAge, type Mistake, type Movement } from './ewbFix';

const MISTAKES = Object.keys(MISTAKE_LABEL) as Mistake[];
const MOVEMENTS = Object.keys(MOVEMENT_LABEL) as Movement[];
const AGES = Object.keys(AGE_LABEL) as BillAge[];

describe('e-way bill mistake checker', () => {
  it('has a full answer for every combination', () => {
    for (const mistake of MISTAKES) for (const movement of MOVEMENTS) for (const age of AGES) for (const verified of [true, false]) {
      const fix = findFix({ mistake, movement, age, verified });
      expect(fix.action).toBeTruthy();
      expect(fix.why).toBeTruthy();
      expect(fix.steps.length).toBeGreaterThan(0);
      expect(fix.links.length).toBeGreaterThan(0);
    }
  });

  it('never says to cancel after 24 hours, after an officer verified the bill, or after delivery', () => {
    for (const mistake of MISTAKES) for (const movement of MOVEMENTS) {
      expect(findFix({ mistake, movement, age: 'over-24', verified: false }).kind).not.toBe('cancel');
      expect(findFix({ mistake, movement, age: 'under-24', verified: true }).kind).not.toBe('cancel');
    }
    for (const mistake of MISTAKES) expect(findFix({ mistake, movement: 'delivered', age: 'under-24', verified: false }).kind).not.toBe('cancel');
  });

  it('fixes the vehicle on the same bill, before and after 24 hours', () => {
    for (const age of AGES) {
      const fix = findFix({ mistake: 'vehicle', movement: 'on-the-way', age, verified: false });
      expect(fix.kind).toBe('fix');
      expect(fix.action).toContain('Part B');
    }
  });

  it('cancels and makes a new bill for every Part A mistake inside 24 hours', () => {
    for (const mistake of MISTAKES.filter(isPartA)) for (const movement of ['not-left', 'on-the-way'] as const) {
      expect(findFix({ mistake, movement, age: 'under-24', verified: false }).kind).toBe('cancel');
    }
  });

  it('mentions rejection by the recipient only for a wrong GSTIN', () => {
    const text = (mistake: Mistake) => findFix({ mistake, movement: 'not-left', age: 'over-24', verified: false }).steps.join(' ');
    expect(text('gstin')).toContain('72 hours');
    expect(text('goods')).not.toContain('72 hours');
  });

  it('asks about an officer only when the answer depends on it', () => {
    expect(asksVerified('gstin', 'on-the-way', 'under-24')).toBe(true);
    expect(asksVerified('gstin', 'not-left', 'under-24')).toBe(false);
    expect(asksVerified('gstin', 'on-the-way', 'over-24')).toBe(false);
    expect(asksVerified('vehicle', 'on-the-way', 'under-24')).toBe(false);
  });
});
