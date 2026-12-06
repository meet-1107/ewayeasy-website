'use client';
import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, Spinner, type IconName } from '../ui';

type Common = { icon?: IconName; iconRight?: IconName; loading?: boolean; children: ReactNode; className?: string; size?: 'md' | 'lg' };
type AsLink = Common & { href: string; external?: boolean };
type AsButton = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & { href?: undefined };

const BASE = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ew-secondary/40';
const SIZE = { md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-[15px]' };

function render(variantClass: string, props: AsLink | AsButton) {
  const { icon, iconRight, loading, children, className = '', size = 'md' } = props;
  const cls = `${BASE} ${SIZE[size]} ${variantClass} ${className}`;
  const inner = (
    <>
      {loading ? <Spinner className="h-4 w-4" /> : icon ? <Icon name={icon} className="h-[18px] w-[18px]" /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} className="h-4 w-4" /> : null}
    </>
  );
  if (props.href !== undefined) {
    const { href, external } = props as AsLink;
    return external ? <a href={href} target="_blank" rel="noopener" className={cls}>{inner}</a> : <Link href={href} className={cls}>{inner}</Link>;
  }
  const { icon: _i, iconRight: _r, loading: _l, children: _c, className: _cn, size: _s, ...rest } = props as AsButton;
  return <button type="button" {...rest} disabled={rest.disabled || loading} className={cls}>{inner}</button>;
}

/** Dark green: the main action of a card or form. */
export function PrimaryButton(props: AsLink | AsButton) {
  return render('bg-ew-primary text-white shadow-sm hover:bg-ew-secondary', props);
}

/** White with a border: second actions. */
export function SecondaryButton(props: AsLink | AsButton) {
  return render('border border-ew-line bg-white text-ink hover:border-ew-secondary hover:text-ew-primary', props);
}

/** Golden: only for the key action of a screen (e.g. Generate). */
export function GoldButton(props: AsLink | AsButton) {
  return render('bg-ew-gold text-ink shadow-sm hover:bg-ew-gold-dark', props);
}
