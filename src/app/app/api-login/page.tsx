'use client';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, type EwbCredential } from '@/webapp/api';
import { useStore } from '@/webapp/store';
import { firmFor, formatDate, gstinProblem } from '@/webapp/shared/domain';

/** HD guide frames: 1440 × 1800 (4:5). */
const FRAME_W = 1440;
const FRAME_H = 1800;
import { caMessage, credentialError, looksLikeApiUsername, passwordHint, saveEwbLogin, usernameHint, usernameProblem } from '@/webapp/shared/ewb-credential';
import PageHeader from '@/webapp/components/PageHeader';
import { FormInput, FormSelect } from '@/webapp/components/FormInput';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { Icon, Notice, PasswordToggle, Pill } from '@/webapp/ui';

/** Same as the app (components/EwbLoginGuide.tsx, lib/ewb-guide.ts). */
const EWB_PORTAL_URL = 'https://ewaybillgst.gov.in/Login.aspx';
const GSP_NAME = 'Chartered Information Systems Private Limited';
const FRAMES = Array.from({ length: 8 }, (_, index) => `/app-assets/ewb-guide/frame-${index}.png`);
const FRAME_MS = (index: number) => (index === 0 || index === FRAMES.length - 1 ? 3000 : 2000);
/** The Hindi voice for each frame, the same clips as the app (ElevenLabs). */
const VOICE = Array.from({ length: 8 }, (_, index) => `/app-assets/ewb-guide/voice/frame-${index}.mp3`);
/** With the voice on, the next frame comes this long after a clip ends. */
const VOICE_GAP_MS = 700;
/** The same steps as the frames (step i = frame i + 1), from the app's components/ApiLoginIntro.tsx. */
const WORKFLOW: { title: string; text: string }[] = [
  { title: 'Log in to the e-way bill portal', text: 'ewaybillgst.gov.in → your normal e-way bill username, password and captcha → Login.' },
  { title: 'Open Registration → For GSP', text: 'Left menu → Registration → For GSP.' },
  { title: 'Verify with OTP', text: 'Send OTP → enter the OTP sent to your registered mobile.' },
  { title: 'Choose our GSP', text: `Add/New → GSP → GSP Name: ${GSP_NAME}.` },
  { title: 'Create API username & password', text: 'Type 3 letters after the grey part (both boxes). New password, up to 15 characters (both boxes): write it down exactly.' },
  { title: 'Tap Add', text: 'The portal confirms the GSP. Note down the API username and password.' },
  { title: 'Enter it in E-Way Easy', text: 'Come back here, enter the API username and password, tap Save. We verify it with the portal.' },
];

function GuidePlayer({ frame, setFrame, playing, setPlaying, voice, setVoice }: { frame: number; setFrame: (next: number) => void; playing: boolean; setPlaying: (next: boolean) => void; voice: boolean; setVoice: (next: boolean) => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  // Browsers play sound only after a click: a frame whose clip was refused (`silentAt`) keeps the fixed
  // timing, and every click on the player tries the voice again.
  const [silentAt, setSilentAt] = useState(-1);
  const speaking = voice && silentAt !== frame;
  /** The frame whose clip played to its end. */
  const [endedAt, setEndedAt] = useState(-1);
  const last = FRAMES.length - 1;
  // Without the voice: each frame for a fixed time.
  useEffect(() => {
    if (!playing || speaking) return;
    const timer = setTimeout(() => setFrame((frame + 1) % FRAMES.length), FRAME_MS(frame));
    return () => clearTimeout(timer);
  }, [playing, speaking, frame, setFrame]);
  // With the voice: this frame's clip, from the start on a new frame, else on from where it paused.
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    if (!speaking || !playing) {
      element.pause();
      return;
    }
    const src = VOICE[frame]!;
    if (!element.src.endsWith(src)) {
      element.src = src;
      setEndedAt(-1);
    } else if (element.ended) element.currentTime = 0;
    element.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'NotAllowedError') setSilentAt(frame);
    });
  }, [speaking, playing, frame]);
  // After the clip: the next frame a moment later; after the last one, stop.
  useEffect(() => {
    if (endedAt !== frame || !speaking || !playing) return;
    if (frame === last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setFrame(frame + 1), VOICE_GAP_MS);
    return () => clearTimeout(timer);
  }, [endedAt, frame, speaking, playing, last, setFrame, setPlaying]);
  /** Play/pause; play again after the voiced end starts from the beginning. */
  const toggle = () => {
    setSilentAt(-1);
    if (!playing && voice && frame === last && endedAt === last) setFrame(0);
    setPlaying(!playing);
  };
  // Load every frame once so stepping through never flashes.
  useEffect(() => {
    FRAMES.forEach((src) => { const image = new Image(); image.src = src; });
  }, []);
  const go = (next: number) => {
    setSilentAt(-1);
    setFrame(Math.max(0, Math.min(last, next)));
  };
  const label = frame === 0 ? 'Intro' : frame === last ? 'Done' : `Step ${frame} of ${FRAMES.length - 2}`;
  return (
    <div className="rounded-xl border border-ew-line bg-white">
      <audio ref={audio} preload="none" onEnded={() => setEndedAt(frame)} />
      <button type="button" onClick={toggle} className="relative block w-full" aria-label={`${label}. ${playing ? 'Pause' : 'Play'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FRAMES[frame]} alt={`API login guide: ${label}`} width={FRAME_W} height={FRAME_H} className="mx-auto block aspect-[4/5] h-auto max-h-[calc(100vh-330px)] min-h-[320px] w-full rounded-t-xl object-contain" />
        {!playing ? <span className="absolute left-1/2 top-12 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-white"><Icon name="pause" className="h-3.5 w-3.5" />Paused · click to play</span> : null}
      </button>
      <div className="flex gap-1 px-3 pt-3">
        {FRAMES.map((_, index) => (
          <button key={index} type="button" onClick={() => go(index)} className={`h-1.5 flex-1 rounded-full ${index <= frame ? 'bg-ew-primary' : 'bg-ew-line'}`} aria-label={index === 0 ? 'Go to intro' : index === last ? 'Go to the end' : `Go to step ${index}`} />
        ))}
      </div>
      <div className="flex items-center gap-3 p-3">
        <button type="button" onClick={() => go(frame - 1)} disabled={frame === 0} className="grid h-10 w-10 place-items-center rounded-full border border-ew-line disabled:opacity-40" aria-label="Previous step"><Icon name="skipBack" className="h-4 w-4" /></button>
        <button type="button" onClick={toggle} className="grid h-12 w-12 place-items-center rounded-full bg-ew-primary text-white" aria-label={playing ? 'Pause' : 'Play'}><Icon name={playing ? 'pause' : 'play'} className="h-5 w-5" /></button>
        <button type="button" onClick={() => go(frame + 1)} disabled={frame === last} className="grid h-10 w-10 place-items-center rounded-full border border-ew-line disabled:opacity-40" aria-label="Next step"><Icon name="skipForward" className="h-4 w-4" /></button>
        <span className="ml-1 flex-1 text-sm font-semibold text-ink-soft">{label}</span>
        <button type="button" onClick={() => { setSilentAt(-1); setVoice(!voice); if (!voice) setPlaying(true); }} className={`flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold ${voice ? 'border-ew-primary text-ew-primary' : 'border-ew-gold bg-ew-gold/20 text-ink'}`} aria-label={voice ? 'Turn off the Hindi voice' : 'Play with the Hindi voice'} aria-pressed={voice}><Icon name={voice ? 'volume' : 'volumeOff'} className="h-4 w-4" />{voice ? 'Voice on' : 'Hindi voice'}</button>
      </div>
    </div>
  );
}

export default function ApiLoginPage() {
  const store = useStore();
  const params = useSearchParams();
  const first = params.get('first') === '1';
  const [saved, setSaved] = useState<EwbCredential[]>([]);
  const [meta, setMeta] = useState<{ required: boolean; canStore: boolean; provider?: 'live' | 'test' | 'none' } | null>(null);
  const [loadError, setLoadError] = useState('');
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  // The Hindi voice starts only when asked for (a show-me button or the voice button), not on every visit.
  const [voice, setVoice] = useState(false);
  /** Bumped when the portal refuses the login: the guide scrolls into view and glows. */
  const [attention, setAttention] = useState(0);
  const guideRef = useRef<HTMLElement>(null);
  const [gstin, setGstin] = useState('');
  const [newGstin, setNewGstin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: 'success' | 'warning' | 'danger'; title: string; text: string; stop?: boolean } | null>(null);
  /** "Yes, I have a username with _API_": the form is shown. Asked first, because most failed logins were a normal portal login. */
  const [haveLogin, setHaveLogin] = useState(false);

  const gstins = useMemo(() => {
    const list = new Set<string>();
    if (store.business?.gstin) list.add(store.business.gstin);
    for (const registration of store.business?.gstRegistrations ?? []) list.add(registration.gstin);
    for (const credential of saved) list.add(credential.gstin);
    return [...list];
  }, [saved, store.business]);

  const load = useCallback(async () => {
    if (!store.workspaceId) return;
    try {
      const response = await api.ewbCredentials();
      setSaved(response.credentials);
      setMeta({ required: response.required, canStore: response.canStore, provider: response.provider });
      setLoadError('');
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : 'Could not load saved logins.');
    }
  }, [store.workspaceId]);
  useEffect(() => { void load(); }, [load]);

  // Start with the selected GSTIN (or the first one without a login).
  useEffect(() => {
    if (gstin || !gstins.length) return;
    const preferred = params.get('gstin')?.toUpperCase();
    setGstin(preferred && gstins.includes(preferred) ? preferred : gstins.find((item) => item.toUpperCase() === store.activeGstin.toUpperCase()) ?? gstins.find((item) => !saved.some((s) => s.gstin === item)) ?? gstins[0]!);
  }, [gstins, gstin, params, saved, store.activeGstin]);
  useEffect(() => {
    setUsername(saved.find((item) => item.gstin === gstin)?.username ?? '');
    setPassword('');
  }, [gstin, saved]);

  /** The guide at a step (frame), scrolled into view and glowing. */
  const showGuide = (target: number) => {
    setFrame(target);
    setPlaying(target === 1);
    setVoice(true);
    setAttention((value) => value + 1);
    requestAnimationFrame(() => guideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  /** The steps for the CA or accountant: the device's share sheet, or WhatsApp. */
  const shareSteps = () => {
    const target = gstin === 'new' ? newGstin.trim().toUpperCase() : gstin;
    const text = caMessage(target, store.business && target && !gstinProblem(target) ? firmFor(store.business, target).name : store.business?.name);
    if (typeof navigator.share === 'function') void navigator.share({ text }).catch(() => undefined);
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const target = gstin === 'new' ? newGstin.trim().toUpperCase() : gstin;
    setResult(null);
    if (gstinProblem(target)) return setResult({ tone: 'danger', title: 'Check the GSTIN', text: gstinProblem(target)! });
    if (!username.trim() || !password) return setResult({ tone: 'danger', title: 'Missing details', text: 'Enter the API username and password.' });
    // Only 3 portal checks every 15 minutes: never spend one on a username that cannot work, ask about a likely mistake.
    const problem = usernameProblem(username);
    if (problem?.stop) return setResult({ tone: 'danger', title: problem.title, text: problem.text, stop: true });
    if (problem && !window.confirm(`${problem.title}\n\n${problem.text}\n\nOK = check it anyway · Cancel = fix username`)) return;
    setBusy(true);
    try {
      const response = await saveEwbLogin(target, username.trim(), password);
      if (response.welcomeCredits) {
        store.setWalletBalance(response.balance);
        void store.refreshWallet();
        setResult({ tone: 'success', title: `${response.welcomeCredits} free credits added`, text: 'Your portal login is saved. Use the free credits to generate your first e-way bills and see how E-Way Easy works.' });
      } else if (response.checked) {
        setResult({ tone: 'success', title: 'Login verified', text: 'Credentials verified successfully. You can now generate e-way bills.' });
      } else {
        setResult({ tone: 'warning', title: response.rateLimited ? 'Saved, not verified yet' : 'Saved, not checked yet', text: response.message || 'Your login is saved and will be checked on your first e-way bill.' });
      }
      setPassword('');
      setNewGstin('');
      if (gstin === 'new') setGstin(target);
      await load();
      void store.refreshCredentials();
    } catch (error) {
      setResult({ tone: 'danger', title: error instanceof ApiError && error.code === 'credentials_invalid' ? 'Login not accepted' : 'Could not verify', text: credentialError(error) });
      if (error instanceof ApiError && error.code === 'credentials_invalid') {
        const hints = Array.isArray(error.body['hints']) ? (error.body['hints'] as { field: string }[]) : [];
        const name = username.trim();
        // Username looks wrong (no _API_, a GSTIN, an e-mail) → step 5 "Create API username & password"; GSP hint → step 4; else from step 1.
        const usernameWrong = !looksLikeApiUsername(name) || !gstinProblem(name.toUpperCase()) || /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(name) || hints.some((hint) => hint.field === 'username');
        showGuide(usernameWrong ? 5 : hints.some((hint) => hint.field === 'gsp') ? 4 : 1);
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (target: string) => {
    if (!window.confirm(`Remove the login for ${target}?\n\nE-way bills for this GSTIN cannot be generated until you add it again.`)) return;
    try {
      await api.deleteEwbCredential(target);
      setResult({ tone: 'success', title: 'Removed', text: `Login for ${target} removed.` });
      await load();
      void store.refreshCredentials();
    } catch (error) {
      setResult({ tone: 'danger', title: 'Not removed', text: error instanceof ApiError ? error.message : 'Could not remove the login. Check your connection and try again.' });
    }
  };

  const options = [...gstins.map((item) => ({ value: item, label: store.business ? `${item} · ${firmFor(store.business, item).name}` : item })), { value: 'new', label: 'Another GSTIN…' }];
  const current = saved.find((item) => item.gstin === gstin);
  const ask = !haveLogin && !current;

  return (
    <div>
      <PageHeader icon="key" title="E-way bill API login" subtitle="To generate e-way bills, this one-time setup is required" actions={first || !saved.length ? <SecondaryButton href="/app/dashboard" iconRight="arrowRight">Skip for now</SecondaryButton> : undefined} />
      {first || !saved.length ? <p className="-mt-3 mb-4 text-sm text-ink-soft">You can skip this and make invoices now. E-way bills need this login: add it any time from the dashboard checklist or Settings.</p> : null}
      <div className="grid gap-3">
        {meta?.provider === 'none' ? <Notice tone="warning" title="E-way bill generation is not switched on yet">The server has no e-way bill provider connected. Your saved login is kept and is checked automatically once it is switched on.</Notice> : null}
        {meta && meta.provider !== 'none' && !meta.required ? <Notice title="Not needed right now">The server is using the sandbox provider, which does not need a portal login.</Notice> : null}
        {meta?.provider === 'test' && meta.required ? <Notice tone="warning" title="Test mode">Bills are checked but not filed with NIC.</Notice> : null}
        {meta && !meta.canStore ? <Notice tone="warning" title="Server setup needed">The server cannot store passwords securely yet.</Notice> : null}
        {loadError ? <Notice tone="danger" title="Could not load saved logins">{loadError}</Notice> : null}
      </div>

      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-5">
          <form onSubmit={save} className="grid gap-4 rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-6" noValidate>
            {ask ? (
              <div className="grid gap-3 rounded-xl bg-ew-mint p-4">
                <p className="text-lg font-bold text-ink">Have you already created the API login?</p>
                <p className="text-sm text-ink-soft">It is a new username with _API_ in it, made on the e-way bill portal under Registration → For GSP. Your normal portal login is not the API login.</p>
                <div className="flex flex-wrap gap-3">
                  <PrimaryButton type="button" icon="play" onClick={() => showGuide(1)}>No, show me how</PrimaryButton>
                  <SecondaryButton type="button" icon="key" onClick={() => setHaveLogin(true)}>Yes, I have a username with _API_</SecondaryButton>
                </div>
                <button type="button" onClick={shareSteps} className="justify-self-start text-sm font-semibold text-ew-secondary hover:underline">My CA will make it — send the steps →</button>
              </div>
            ) : (
              <div className="rounded-xl bg-ew-mint p-4">
                <p className="font-bold text-ink">To generate e-way bills, this one-time setup is required</p>
                <p className="mt-1 text-sm text-ink-soft">Enter the API username and password you created on the e-way bill portal under Registration → For GSP. Not your normal portal login.</p>
                <button type="button" onClick={shareSteps} className="mt-2 text-sm font-semibold text-ew-secondary hover:underline">My CA will make it — send the steps →</button>
              </div>
            )}
            <FormSelect label="GSTIN" name="gstin" value={gstin} onChange={(event) => { setGstin(event.target.value); setResult(null); }} options={options} required />
            {gstin === 'new' ? <FormInput label="New GSTIN" name="newGstin" required value={newGstin} onChange={(event) => setNewGstin(event.target.value.toUpperCase().replace(/\s/g, ''))} maxLength={15} placeholder="15-character GSTIN" /> : null}
            {current ? <p className="-mt-2 text-xs text-ink-soft">Saved login: {current.username} · {current.status === 'verified' ? `verified ${formatDate(current.verifiedAt ?? current.updatedAt)}` : current.status === 'refused' ? 'refused by the portal (error 108)' : current.status === 'unchecked' ? 'saved, not verified yet' : `saved ${formatDate(current.updatedAt)}`}</p> : null}
            {ask ? null : <>
            <div className={frame === FRAMES.length - 1 && !busy ? 'field-glow grid gap-4' : 'grid gap-4'}>
            <FormInput label="API username" name="username" required autoComplete="off" autoCapitalize="none" spellCheck={false} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. ABC@2020_API_XYZ" hint={usernameHint(username)} />
            <FormInput label="API password" name="password" required type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} hint={passwordHint(password)} right={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} />} />
            </div>
            {busy ? <p className="rounded-xl bg-ew-bg px-4 py-3 text-sm text-ink-soft">Checking with the e-way bill portal… this can take up to a minute.</p> : null}
            {result ? (
              <div className={`rounded-xl border p-4 ${result.tone === 'success' ? 'border-ew-mint-strong bg-ew-mint' : result.tone === 'warning' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`} role="alert">
                <p className="font-semibold text-ink">{result.title}</p>
                <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{result.text}</p>
                {result.tone === 'success' && first ? <div className="mt-3"><PrimaryButton href="/app/dashboard" iconRight="arrowRight">Go to dashboard</PrimaryButton></div> : null}
                {result.stop ? (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <PrimaryButton type="button" icon="play" onClick={() => showGuide(1)}>See how to create it</PrimaryButton>
                    <SecondaryButton type="button" icon="send" onClick={shareSteps}>Send the steps to my CA</SecondaryButton>
                  </div>
                ) : null}
              </div>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <GoldButton type="submit" size="lg" icon="lock" loading={busy}>Save and verify</GoldButton>
              {first || !saved.length ? <SecondaryButton href="/app/dashboard" size="lg">Skip for now</SecondaryButton> : null}
            </div>
            <p className="text-xs text-ink-faint">Your API password goes only to our server, is stored encrypted and is used only to file the e-way bills you ask for.</p>
            </>}
          </form>

          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-3 text-base font-bold text-ink">Saved logins</h2>
            {gstins.length ? (
              <ul className="divide-y divide-ew-line">
                {gstins.map((item) => {
                  const credential = saved.find((s) => s.gstin === item);
                  const tone = !credential || credential.status === 'unchecked' ? 'amber' : credential.status === 'refused' ? 'red' : 'green';
                  const label = !credential ? 'Missing' : credential.status === 'refused' ? 'Fix login' : credential.status === 'unchecked' ? 'Not verified' : credential.status === 'verified' ? 'Verified' : 'Saved';
                  return (
                    <li key={item} className="flex flex-wrap items-center gap-3 py-3">
                      <Icon name="key" className="h-5 w-5 text-ew-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium tracking-wide text-ink">{item}</span>
                        <span className="block text-xs text-ink-soft">{credential ? credential.username : 'No login saved'}</span>
                      </span>
                      <Pill tone={tone}>{label}</Pill>
                      <button type="button" onClick={() => { setGstin(item); setResult(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-sm font-semibold text-ew-secondary hover:underline">{credential ? 'Update' : 'Add'}</button>
                      {credential ? <button type="button" onClick={() => void remove(item)} className="text-sm font-semibold text-red-700 hover:underline">Remove</button> : null}
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-sm text-ink-soft">Add your GSTIN in Settings first.</p>}
          </section>
        </div>
        <section ref={guideRef} key={`guide-${attention}`} className={`grid scroll-mt-28 content-start xl:sticky xl:top-24 gap-4 rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${attention ? 'guide-attention border-ew-gold' : 'border-ew-line'}`}>
          {attention ? <p className="flex items-center gap-2 rounded-xl bg-ew-gold/20 px-4 py-3 text-sm font-semibold text-ink" role="status"><Icon name="alert" className="h-5 w-5 shrink-0 text-ew-gold-dark" />Follow this workflow guide to create the correct API login</p> : null}
          <div>
            <h2 className="text-lg font-bold text-ink">How to create the API login</h2>
            <p className="mt-1 text-sm text-ink-soft">One-time setup for each GSTIN, about 5 minutes. The API login is different from your normal portal login.</p>
          </div>
          <GuidePlayer frame={frame} setFrame={setFrame} playing={playing} setPlaying={setPlaying} voice={voice} setVoice={setVoice} />
          <div key={`caption-${frame}`} className="guide-caption rounded-xl border border-ew-mint-strong bg-ew-mint p-4" aria-live="polite">
            {frame === 0 ? (
              <><p className="text-xs font-bold uppercase tracking-wide text-ew-secondary">Watch · 7 simple steps</p><p className="mt-1 text-base font-bold text-ink">Create a special API login on the e-way bill portal, then paste it here</p></>
            ) : frame === FRAMES.length - 1 ? (
              <><p className="text-xs font-bold uppercase tracking-wide text-ew-gold-dark">Last step</p><p className="mt-1 text-base font-bold text-ink">Enter the API username &amp; password in the form and click Save and verify</p></>
            ) : (
              <><p className="text-xs font-bold uppercase tracking-wide text-ew-secondary">Step {frame} of {WORKFLOW.length}</p><p className="mt-1 text-base font-bold text-ink">{WORKFLOW[frame - 1]!.title}</p><p className="mt-0.5 text-sm text-ink-soft">{WORKFLOW[frame - 1]!.text}</p></>
            )}
          </div>
          <ol className="grid gap-1">
            {WORKFLOW.map((step, index) => (
              <li key={step.title}>
                <button type="button" onClick={() => setFrame(Math.min(index + 1, FRAMES.length - 1))} className={`flex w-full gap-3 rounded-xl p-2 text-left hover:bg-ew-bg ${frame === index + 1 ? 'bg-ew-mint' : ''}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${index === WORKFLOW.length - 1 ? 'bg-ew-gold-dark' : 'bg-ew-primary'}`}>{index + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{step.title}</span>
                    <span className="block text-xs text-ink-soft">{step.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <SecondaryButton href={EWB_PORTAL_URL} external icon="external">Open e-way bill portal</SecondaryButton>
        </section>

      </div>
    </div>
  );
}
