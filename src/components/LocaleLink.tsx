import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { HINDI, hasHindi } from '@/lib/locale';

/**
 * next/link for the Hindi build (scripts/build-hindi.mjs puts it in place of next/link). That build only knows the
 * pages that have a Hindi version, so a link to any other page is a plain link to the English one.
 */
export default function LocaleLink(props: ComponentProps<typeof NextLink>) {
  const { href, prefetch, replace, scroll, shallow, passHref, legacyBehavior, onNavigate, as, ...rest } = props;
  const url = typeof href === 'string' ? href : href.pathname ?? '';
  if (HINDI && url.startsWith('/') && !hasHindi(url)) return <a href={url} {...rest} />;
  return <NextLink {...props} />;
}
