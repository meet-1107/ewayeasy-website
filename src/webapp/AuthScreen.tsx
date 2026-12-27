'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LogoMark } from '@/components/Logo';
import { ApiError } from './api';
import { useAuth } from './auth';
import { authErrorMessage } from './shared/auth-types';
import { PENDING_CONSENT_KEY, PRIVACY_URL, TERMS_URL, pendingConsent } from './shared/legal';
import { PrimaryButton, SecondaryButton } from './components/Buttons';
import { FormCheckbox, FormInput } from './components/FormInput';
import { GoogleIcon, Icon, PasswordToggle, Spinner } from './ui';
import { rememberSrc, trackSignInStart, trackSignInSuccess } from '@/lib/signin';
import { OFFER_TEXT } from '@/lib/offer';
import { withImport } from '@/lib/invoice-handoff';

export type AuthMode = 'sign-in' | 'register' | 'forgot';
/** choice: Google + the e-mail options; otp: passwordless e-mail code; password: e-mail + password. */
type Method = 'choice' | 'otp' | 'password';

const CODE_PATTERN = /^\d{6}$/;
const REMEMBER_KEY = 'ewayeasy-web:remember';
/** Someone agreed to the terms and signed in here before: /login does not ask again (as in the app). */
const AGREED_KEY = 'ewayeasy-web:agreed';
/** The passwordless sign-in route answered 404 (not deployed yet): the e-mail-code option is hidden. */
const OTP_OFF_KEY = 'ewayeasy-web:otp-off';

/** Only our own app pages are allowed as the place to go after signing in (no open redirects). */
export function safeNext(raw: string | null) {
  return raw && /^\/app(\/|\?|$)/.test(raw) && !raw.startsWith('//') ? raw : '/app/dashboard';
}

const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } };

/**
 * The form card of /login, /register and /forgot-password. Google is the main option; then a
 * passwordless e-mail code (same e-mail = same account), and "Sign in with password" for
 * existing password accounts. Registering with a password keeps the app's flow (6-digit code
 * from our server, then the Firebase account). "Remember this device" picks local or session persistence.
 * As on the app's first screen, nothing works before the Terms and Privacy Policy box is ticked: every way in here
 * makes an account for a new e-mail.
 */
export default function AuthScreen({ mode }: { mode: AuthMode }) {
  const auth = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  // ?import=draft (from the free invoice generator): the create page opens the saved draft after sign-in.
  const importingDraft = params.get('import') === 'draft';
  const next = withImport(safeNext(params.get('next')), importingDraft);
  const nextQuery = params.get('next') ? `?next=${encodeURIComponent(next)}` : '';
  const [method, setMethod] = useState<Method>(mode === 'forgot' ? 'password' : 'choice');
  const [otpAvailable, setOtpAvailable] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [agreedBefore, setAgreedBefore] = useState(false);
  /** Something was pressed before the box was ticked: it is marked. */
  const [askAgree, setAskAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'info' | 'warning' | 'success' } | null>(null);
  const submitting = useRef(false);
  const AGREE_FIRST = 'Tick the box to agree to the Terms & Conditions and Privacy Policy.';

  useEffect(() => {
    rememberSrc(params.get('src'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setRemember(read(REMEMBER_KEY) !== '0');
    setAgreedBefore(read(AGREED_KEY) === '1');
    if (sessionStorage.getItem(OTP_OFF_KEY) === '1') setOtpAvailable(false);
  }, []);
  // Applied when the box changes (not on click), so the Google window opens straight away.
  useEffect(() => {
    void auth.setRemember(remember).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remember]);

  const rememberConsent = (forEmail = '') => write(PENDING_CONSENT_KEY, pendingConsent(forEmail));

  useEffect(() => {
    if (!auth.isLoading && auth.signedIn) {
      write(AGREED_KEY, '1');
      trackSignInSuccess();
      router.replace(next);
    }
  }, [auth.isLoading, auth.signedIn, next, router]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => {
    setMessage(auth.sessionExpired ? { text: 'Your session ended (for example, the password was changed). Sign in again.', tone: 'warning' } : null);
    setCodeSent(false);
    setCode('');
    setMethod(mode === 'forgot' ? 'password' : 'choice');
  }, [mode, auth.sessionExpired]);

  const warn = (text: string) => setMessage({ text, tone: 'warning' });
  const validEmail = () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const needsConsent = mode === 'register' || (mode === 'sign-in' && !agreedBefore);
  /** True when the box is ticked, or need not be. */
  const hasAgreed = () => {
    if (!needsConsent || agreed) return true;
    setAskAgree(true);
    warn(AGREE_FIRST);
    return false;
  };

  const run = async (step: () => Promise<void>) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setMessage(null);
    try {
      await step();
    } catch (error) {
      warn(error instanceof ApiError ? error.message : authErrorMessage(error));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const continueWithGoogle = async () => {
    if (!hasAgreed()) return;
    if (needsConsent) rememberConsent();
    write(REMEMBER_KEY, remember ? '1' : '0');
    trackSignInStart('google');
    setGoogleBusy(true);
    setMessage(null);
    try {
      await auth.signInWithGoogle();
    } catch (error) {
      warn(authErrorMessage(error));
    } finally {
      setGoogleBusy(false);
    }
  };

  // Passwordless e-mail code.
  const sendLoginCode = (resend = false) => run(async () => {
    if (!hasAgreed()) return;
    if (!validEmail()) return warn('Enter a valid email address.');
    if (!resend) trackSignInStart('email_otp');
    try {
      const wait = await auth.sendLoginCode(email);
      setResendIn(wait || 60);
      setCodeSent(true);
      setMessage({ text: resend ? 'A new code is on its way.' : `We sent a 6-digit code to ${email.trim().toLowerCase()}. It is valid for 5 minutes.`, tone: 'info' });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        sessionStorage.setItem(OTP_OFF_KEY, '1');
        setOtpAvailable(false);
        setMethod('password');
        return warn('Sign-in with an e-mail code is not available yet. Use Google, or your password.');
      }
      throw error;
    }
  });
  const verifyLoginCode = () => run(async () => {
    if (!CODE_PATTERN.test(code.trim())) return warn('Enter the 6-digit code from the email.');
    if (needsConsent) rememberConsent(email);
    write(REMEMBER_KEY, remember ? '1' : '0');
    await auth.verifyLoginCode(email, code);
  });

  // Password registration (the app's flow): code to the e-mail, then the Firebase account.
  const sendRegistrationCode = (resend = false) => run(async () => {
    if (!hasAgreed()) return;
    if (!validEmail()) return warn('Enter a valid email address.');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return warn('Use at least 8 characters with letters and numbers.');
    if (!resend) trackSignInStart('password_register');
    const cooldown = await auth.sendRegistrationCode(email);
    setResendIn(cooldown);
    setCodeSent(true);
    setMessage({ text: resend ? 'A new code is on its way.' : `We sent a 6-digit code to ${email.trim().toLowerCase()}. It expires in 5 minutes.`, tone: 'info' });
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (method === 'otp') return codeSent ? verifyLoginCode() : sendLoginCode();
    if (mode === 'forgot') {
      return run(async () => {
        if (!validEmail()) return warn('Enter the email address for your account.');
        await auth.resetPassword(email);
        setMessage({ text: 'If an account exists for this email, a password reset link has been sent.', tone: 'info' });
      });
    }
    if (mode === 'sign-in') {
      return run(async () => {
        if (!hasAgreed()) return;
        if (!validEmail()) return warn('Enter the email address for your account.');
        if (!password) return warn('Enter your password.');
        if (needsConsent) rememberConsent(email);
        write(REMEMBER_KEY, remember ? '1' : '0');
        trackSignInStart('password');
        await auth.signIn(email, password, remember);
      });
    }
    if (!codeSent) return sendRegistrationCode();
    return run(async () => {
      if (!CODE_PATTERN.test(code.trim())) return warn('Enter the 6-digit code from the email.');
      await auth.completeRegistration(email, password, code);
      rememberConsent(email);
      setMessage({ text: 'Account created and email verified. Signing you in…', tone: 'success' });
      await auth.signIn(email, password, remember);
    });
  };

  const back = () => { setMethod('choice'); setCodeSent(false); setCode(''); setMessage(null); };
  const heading = mode === 'forgot' ? 'Reset your password' : mode === 'register' ? 'Create your account' : 'Sign in to continue';
  const codeHint = (onResend: () => void) => (
    <>{resendIn > 0 ? `Resend in ${resendIn}s` : <button type="button" className="font-semibold text-ew-secondary hover:underline" onClick={onResend}>Send a new code</button>} · <button type="button" className="font-semibold text-ew-secondary hover:underline" onClick={() => { setCodeSent(false); setCode(''); setMessage(null); }}>Change e-mail</button></>
  );

  const showForm = method !== 'choice';
  const submitLabel = method === 'otp' ? (codeSent ? 'Verify and continue' : 'Send code') : mode === 'forgot' ? 'Send reset link' : mode === 'sign-in' ? 'Login' : codeSent ? 'Verify and create account' : 'Send verification code';

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <span className="flex items-center gap-2.5">
          <LogoMark className="h-11 w-11" />
          <span className="text-2xl font-extrabold tracking-tight text-ew-primary">Eway<span className="text-ew-gold">Easy</span></span>
        </span>
        <p className="mt-3 text-[15px] text-ink-soft">{heading}</p>
        {mode !== 'forgot' ? <p className="mt-1.5 text-xs text-ink-faint">{OFFER_TEXT.trial} · {OFFER_TEXT.plansFrom} · {OFFER_TEXT.noCard}</p> : null}
      </div>
      {importingDraft && mode !== 'forgot' ? (
        <p role="status" className="mt-4 rounded-xl bg-ew-mint px-3.5 py-2.5 text-center text-sm text-ew-primary">
          Your invoice draft is saved in this browser. Sign in and it opens in the editor, ready for the e-way bill.
        </p>
      ) : null}

      {!auth.isLoading && auth.signedIn ? (
        <div className="flex items-center justify-center gap-3 py-10 text-ink-soft"><Spinner /> Opening your dashboard…</div>
      ) : (
        <div className="mt-6 grid gap-4">
          {needsConsent ? (
            <div className={`rounded-xl border p-3 transition ${askAgree && !agreed ? 'border-amber-400 bg-amber-50' : 'border-ew-line bg-ew-bg'}`}>
            <FormCheckbox checked={agreed} onChange={(next) => { setAgreed(next); setAskAgree(false); if (next) setMessage(null); }}>
              I agree to the <a href={TERMS_URL} target="_blank" rel="noopener" className="font-semibold text-ew-secondary hover:underline">Terms &amp; Conditions</a> and the <a href={PRIVACY_URL} target="_blank" rel="noopener" className="font-semibold text-ew-secondary hover:underline">Privacy Policy</a>.
            </FormCheckbox>
            </div>
          ) : null}

          {mode !== 'forgot' ? (
            <PrimaryButton size="lg" className="w-full" onClick={() => void continueWithGoogle()} loading={googleBusy}>
              {googleBusy ? null : <span className="grid h-6 w-6 place-items-center rounded-full bg-white"><GoogleIcon className="h-4 w-4" /></span>}Continue with Google
            </PrimaryButton>
          ) : null}

          {mode !== 'forgot' && !showForm ? (
            <>
              <div className="flex items-center gap-3 text-sm text-ink-faint"><span className="h-px flex-1 bg-ew-line" />or<span className="h-px flex-1 bg-ew-line" /></div>
              {otpAvailable ? <SecondaryButton size="lg" className="w-full" icon="mail" onClick={() => { setMethod('otp'); setMessage(null); }}>Continue with Email OTP</SecondaryButton> : null}
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-ew-secondary">
                <button type="button" onClick={() => { setMethod('password'); setMessage(null); }} className="hover:underline">
                  {mode === 'register' ? 'Create an account with a password' : 'Sign in with password'}
                </button>
                <Link href={`/forgot-password${nextQuery}`} className="hover:underline">Forgot password?</Link>
              </div>
            </>
          ) : null}

          {showForm ? (
            <form onSubmit={submit} className="grid gap-4" noValidate>
              {mode !== 'forgot' ? <div className="flex items-center gap-3 text-sm text-ink-faint"><span className="h-px flex-1 bg-ew-line" />{method === 'otp' ? 'e-mail code' : 'password'}<span className="h-px flex-1 bg-ew-line" /></div> : null}
              <FormInput label="Email" name="email" type="email" icon="user" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" disabled={codeSent} required />
              {method === 'password' && mode !== 'forgot' ? (
                <FormInput
                  label="Password"
                  name="password"
                  icon="lock"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 8 characters, letters and numbers' : 'Enter your password'}
                  disabled={codeSent}
                  required
                  right={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />}
                />
              ) : null}
              {codeSent ? (
                <FormInput label="6-digit code from the e-mail" name="code" icon="mail" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="123456" required autoFocus
                  hint={codeHint(() => void (method === 'otp' ? sendLoginCode(true) : sendRegistrationCode(true)))} />
              ) : null}
              {message ? <Message message={message} /> : null}
              <PrimaryButton type="submit" size="lg" className="w-full" iconRight={mode === 'sign-in' ? 'arrowRight' : undefined} loading={busy}>{submitLabel}</PrimaryButton>
              {mode === 'sign-in' && method === 'password' ? (
                <div className="text-right"><Link href={`/forgot-password${nextQuery}`} className="text-sm font-semibold text-ew-secondary hover:underline">Forgot password?</Link></div>
              ) : null}
              {mode !== 'forgot' ? <button type="button" onClick={back} className="flex items-center justify-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink"><Icon name="chevronRight" className="h-4 w-4 rotate-180" />Other ways to {mode === 'register' ? 'create an account' : 'sign in'}</button> : null}
            </form>
          ) : message ? <Message message={message} /> : null}

          {mode !== 'forgot' ? <FormCheckbox checked={remember} onChange={setRemember}>Remember this device</FormCheckbox> : null}

          <p className="text-center text-sm text-ink-soft">
            {mode === 'sign-in' ? <>Don&apos;t have an account? <Link href={`/register${nextQuery}`} className="font-semibold text-ew-secondary hover:underline">Register</Link></> : null}
            {mode === 'register' ? <>Already have an account? <Link href={`/login${nextQuery}`} className="font-semibold text-ew-secondary hover:underline">Sign in</Link></> : null}
            {mode === 'forgot' ? <Link href={`/login${nextQuery}`} className="font-semibold text-ew-secondary hover:underline">Back to sign in</Link> : null}
          </p>
          <p className="text-center text-xs text-ink-faint">The same account works in the EwayEasy Android app.</p>
        </div>
      )}
    </div>
  );
}

function Message({ message }: { message: { text: string; tone: 'info' | 'warning' | 'success' } }) {
  return <p role="status" className={`rounded-xl px-3.5 py-2.5 text-sm ${message.tone === 'warning' ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200' : message.tone === 'success' ? 'bg-ew-mint text-ew-primary' : 'bg-ew-bg text-ink-soft'}`}>{message.text}</p>;
}
