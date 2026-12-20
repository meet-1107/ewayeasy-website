'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { OFFER_TEXT, OFFER_TEXT_HI, SOCIAL_PROOF, SOCIAL_PROOF_HI } from '@/lib/offer';
import { isSignedInHint, signInHref, trackSignInCta, type SignInMode } from '@/lib/signin';

/**
 * The website's one sign-in call to action. Every placement passes a `placement` name, which is
 * sent as the sign_in_cta_click event and carried to /register or /login as ?src= so the sign-in
 * events can be attributed. Signed-in visitors see "Open your dashboard" instead.
 *
 * variant:
 *  - button: just the button (+ optional friction line)
 *  - card:   light card with a title, a line of text and the button
 *  - tool:   "Next step" card shown under a free tool's result
 *  - banner: dark full-width block (end of articles, solutions, pricing)
 */
export type SignInCTAProps = {
  placement: string;
  variant?: 'button' | 'card' | 'tool' | 'banner';
  title?: ReactNode;
  text?: ReactNode;
  label?: string;
  mode?: SignInMode;
  /** Page inside /app to open after signing in. */
  next?: string;
  /** Hide the friction-killer line (e.g. when the surrounding block already states it). */
  hideFriction?: boolean;
  /** Show the social-proof line from offer.ts when one is set (default: on for card, tool and banner; off for button). */
  proof?: boolean;
  /** Secondary link shown beside the button. */
  secondary?: { href: string; label: string };
  className?: string;
  tone?: 'light' | 'dark';
  /** 'hi' on the /hi/ pages: the fixed wording around the button is shown in Hindi. */
  lang?: 'en' | 'hi';
};

export function GoogleG({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5Z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44Z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5Z" />
    </svg>
  );
}

function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(isSignedInHint()), []);
  return signedIn;
}

export function SignInButton({
  placement, label, mode = 'register', next, className = '', size = 'md', lang = 'en',
}: { placement: string; label?: string; mode?: SignInMode; next?: string; className?: string; size?: 'md' | 'lg'; lang?: 'en' | 'hi' }) {
  const hi = lang === 'hi';
  const signedIn = useSignedIn();
  const pad = size === 'lg' ? 'px-5 py-3.5 text-base' : 'px-4 py-3 text-[15px]';
  if (signedIn) {
    return (
      <Link href={next ?? '/app/dashboard'} className={`btn-amber ${pad} ${className}`}>
        {hi ? 'अपना डैशबोर्ड खोलें' : 'Open your dashboard'} <span aria-hidden>→</span>
      </Link>
    );
  }
  return (
    <Link href={signInHref(placement, { mode, next })} onClick={() => trackSignInCta(placement)} className={`btn-amber ${pad} ${className}`} rel="nofollow">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white"><GoogleG /></span>
      {label ?? (hi ? 'मुफ़्त शुरू करें — Google से जारी रखें' : 'Start free — Continue with Google')}
    </Link>
  );
}

export default function SignInCTA({
  placement, variant = 'card', title, text, label, mode, next, hideFriction, proof, secondary, className = '', tone, lang = 'en',
}: SignInCTAProps) {
  const hi = lang === 'hi';
  const showProof = Boolean(SOCIAL_PROOF) && (proof ?? variant !== 'button');
  const friction = hideFriction ? null : hi ? OFFER_TEXT_HI.friction : OFFER_TEXT.friction;
  const proofLine = showProof ? <span className="font-semibold">{hi ? SOCIAL_PROOF_HI : SOCIAL_PROOF}</span> : null;
  const button = <SignInButton placement={placement} label={label} mode={mode} next={next} lang={lang} />;
  const second = secondary ? (
    <Link href={secondary.href} className={variant === 'banner' || tone === 'dark' ? 'btn-ghost-dark' : 'btn-ghost'}>{secondary.label}</Link>
  ) : null;

  if (variant === 'button') {
    return (
      <div className={`no-print ${className}`}>
        <div className="flex flex-wrap items-center gap-3">{button}{second}</div>
        {friction || proofLine ? <p className={`mt-2.5 text-xs ${tone === 'dark' ? 'text-brand-100/80' : 'text-ink-faint'}`}>{proofLine}{proofLine && friction ? ' · ' : null}{friction}</p> : null}
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <section className={`no-print relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-800 to-brand-950 p-7 text-white shadow-lift md:p-10 ${className}`}>
        <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-50" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">{hi ? 'E-Way Easy · वेब और Android' : 'E-Way Easy · web & Android'}</p>
          <h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">{title ?? 'Create the invoice and generate the e-way bill in one place'}</h2>
          <p className="mt-3 text-brand-100/90">{text ?? 'Sign in on your desktop or phone. GST sales invoices are free; an e-way bill uses credits only when it is generated.'}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">{button}{second}</div>
          {friction || proofLine ? <p className="mt-3 text-xs text-brand-100/75">{proofLine}{proofLine && friction ? ' · ' : null}{friction}</p> : null}
        </div>
      </section>
    );
  }

  const isTool = variant === 'tool';
  return (
    <aside className={`no-print rounded-3xl border ${isTool ? 'border-amber-300 bg-amber-50/70' : 'border-brand-900/10 bg-white'} p-5 shadow-card md:p-6 ${className}`} aria-label="Start with E-Way Easy">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          {isTool ? <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700">Next step</p> : null}
          <p className={`${isTool ? 'mt-1' : ''} font-display text-lg font-bold text-ink`}>{title ?? 'Make the invoice and e-way bill in one flow'}</p>
          {text ? <p className="mt-1 text-[15px] leading-6 text-ink-soft">{text}</p> : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">{button}{second}</div>
      </div>
      {friction || proofLine ? <p className="mt-3 text-xs text-ink-faint">{proofLine}{proofLine && friction ? ' · ' : null}{friction}</p> : null}
    </aside>
  );
}
