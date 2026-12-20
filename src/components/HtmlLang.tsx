'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Pages under /hi/ are in Hindi. The export already sets lang="hi-IN" on them (scripts/postbuild.mjs);
 * this keeps <html lang> right when the visitor moves between English and Hindi pages without a reload. */
export const isHindiPath = (p: string) => p === '/hi' || p.startsWith('/hi/');

export default function HtmlLang() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.lang = isHindiPath(pathname) ? 'hi-IN' : 'en-IN';
  }, [pathname]);
  return null;
}
