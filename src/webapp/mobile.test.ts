import { describe, expect, it } from 'vitest';
import { validMobile } from './shared/domain';

describe('validMobile', () => {
  it('accepts a 10-digit Indian mobile number, with or without +91, 0 or spaces', () => {
    for (const phone of ['9876543210', '98765 43210', '+91 98765 43210', '098765-43210', '6012345678', '7012345678', '8012345678']) {
      expect(validMobile(phone), phone).toBe(true);
    }
  });

  it('refuses numbers that are not mobile numbers, and empty ones', () => {
    for (const phone of ['1234567890', '5987654321', '98765', '', '   ', undefined, null]) {
      expect(validMobile(phone), String(phone)).toBe(false);
    }
  });
});
