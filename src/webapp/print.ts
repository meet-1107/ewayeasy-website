'use client';
/**
 * Prints one of the app's HTML documents (invoiceHtml / ewbHtml / reportHtml from ./shared) from
 * a hidden frame, so no pop-up is needed. "Download PDF" uses the same dialog: the browser's
 * "Save as PDF" printer, with the document's title as the suggested file name.
 */
export function printDocument(html: string, fileLabel: string) {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    throw new Error('Could not open the print dialog in this browser.');
  }
  doc.open();
  doc.write(html);
  doc.close();
  doc.title = fileLabel;
  const previousTitle = document.title;
  // Some browsers name the PDF after the top page's title.
  document.title = fileLabel;
  const cleanup = () => {
    document.title = previousTitle;
    setTimeout(() => frame.remove(), 1000);
  };
  win.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(() => {
    win.focus();
    win.print();
    // Browsers without afterprint in frames: restore after the (blocking) dialog.
    setTimeout(cleanup, 60_000);
  }, 250);
}

/** Saves text as a file (CSV reports). */
export function downloadText(text: string, fileName: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([`﻿${text}`], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
