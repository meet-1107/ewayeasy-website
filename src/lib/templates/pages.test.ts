import { describe, expect, it } from 'vitest';
import { countPages, pageInnerPx, pdfPageCount, type PageBlock } from './pages';
import { paperDims } from './render';

const rows = (n: number, h: number, from = 0, repeat = 20): PageBlock[] => Array.from({ length: n }, (_, i) => ({ top: from + i * h, bottom: from + (i + 1) * h, repeat }));

describe('page count', () => {
  it('knows the inner height of the paper', () => {
    const a4 = paperDims({ size: 'A4', orientation: 'portrait', customWmm: '', customHmm: '', margin: 'normal' });
    const narrow = paperDims({ size: 'A4', orientation: 'portrait', customWmm: '', customHmm: '', margin: 'narrow' });
    expect(Math.round(pageInnerPx(a4))).toBe(1024);
    expect(pageInnerPx(narrow)).toBeGreaterThan(pageInnerPx(a4));
  });
  it('one page when everything fits, a hair over included', () => {
    expect(countPages([], 1000)).toEqual({ pages: 1, breaks: [] });
    expect(countPages(rows(10, 100), 1000)).toEqual({ pages: 1, breaks: [] });
    expect(countPages([{ top: 0, bottom: 1002 }], 1000).pages).toBe(1);
  });
  it('moves a whole row to the next page and leaves room for the repeated heading', () => {
    expect(countPages(rows(15, 70), 1000)).toEqual({ pages: 2, breaks: [980] });
    expect(countPages(rows(30, 100), 1000)).toEqual({ pages: 4, breaks: [1000, 1900, 2800] });
  });
  it('splits long text and blocks taller than a page', () => {
    expect(countPages([{ top: 0, bottom: 900 }, { top: 900, bottom: 1200, splits: true }], 1000)).toEqual({ pages: 2, breaks: [1000] });
    expect(countPages([{ top: 0, bottom: 2500 }], 1000).pages).toBe(3);
  });
  it('does not loop on a sheet without height', () => {
    expect(countPages(rows(3, 100), 0).pages).toBe(1);
  });
  it('counts the pages of a PDF file', () => {
    expect(pdfPageCount('<< /Type /Pages /Count 2 >> << /Type /Page >> <</Type/Page/Parent 1 0 R>>')).toBe(2);
  });
});
