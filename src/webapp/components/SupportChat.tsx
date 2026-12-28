'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, type SupportChat as Chat, type SupportTopic } from '../api';
import { useStore } from '../store';
import { Icon, Spinner } from '../ui';
import { isAppScreenPage } from './AppScreens';

const HIDDEN_KEY = 'ew_chat_hidden';
const time = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/**
 * Support chat on every signed-in page (same thread as the app's support chat: GET /support,
 * POST /support/messages). The assistant answers common questions at once; the EwayEasy team
 * replies from the admin panel and the reply shows here (and under the bell).
 */
export default function SupportChat() {
  const store = useStore();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem(HIDDEN_KEY) === '1'; } catch { return false; } });
  const [chat, setChat] = useState<Chat | null>(null);
  const [text, setText] = useState('');
  const [topic, setTopic] = useState<SupportTopic | ''>('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (seen: boolean) => {
    try { setChat(await api.supportChat(seen)); } catch { /* offline: keep what we have */ }
  }, []);

  // Closed: check for a team reply every 2 minutes (badge). Open: every 15 seconds, marked as seen.
  useEffect(() => {
    if (!store.workspaceId || hidden) return;
    void load(open);
    const timer = window.setInterval(() => void load(open), open ? 15_000 : 120_000);
    return () => window.clearInterval(timer);
  }, [store.workspaceId, open, hidden, load]);

  useEffect(() => {
    if (open) listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [open, chat?.messages.length]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const message = text.trim();
    if (!message || sending) return;
    setSending(true);
    setError('');
    try {
      setChat(await api.sendSupportMessage(message, chat?.messages.length ? undefined : topic || undefined));
      setText('');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not send. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const hide = () => {
    try { sessionStorage.setItem(HIDDEN_KEY, '1'); } catch { /* ignore */ }
    setHidden(true);
    setOpen(false);
  };

  if (!store.workspaceId || hidden) return null;
  const unread = chat?.unread ?? 0;
  const lifted = pathname === '/app/eway-bill/bulk' || isAppScreenPage(pathname); // above those pages' action bars
  const messages = chat?.messages ?? [];

  return (
    <div className={`fixed right-4 z-40 sm:right-6 ${lifted ? 'bottom-24' : 'bottom-5'}`}>
      {open ? (
        <section className="mb-3 flex h-[min(560px,calc(100dvh-140px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-ew-line bg-white shadow-2xl" aria-label="Support chat">
          <header className="flex items-center gap-3 bg-ew-primary px-4 py-3 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><Icon name="chat" className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">EwayEasy support</span>
              <span className="block text-xs text-white/80">Instant answers · our team replies here</span>
            </span>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Close chat"><Icon name="x" className="h-4 w-4" /></button>
          </header>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-ew-bg p-3">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm text-ink shadow-sm">
              Namaste! Ask anything about e-way bills, the API login, your plan or payments. Common questions get an instant answer; for the rest our team replies here, usually the same day.
            </div>
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl p-3 text-sm shadow-sm ${message.from === 'user' ? 'rounded-tr-sm bg-ew-primary text-white' : message.from === 'admin' ? 'rounded-tl-sm keep-light border border-ew-gold/60 bg-[#FFF8E6] text-ink' : 'rounded-tl-sm bg-white text-ink'}`}>
                  {message.from === 'admin' ? <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-ew-secondary">EwayEasy team</span> : null}
                  {message.text}
                  {message.guide === 'ewb_login' ? <Link href="/app/api-login" onClick={() => setOpen(false)} className="mt-2 flex items-center gap-1.5 font-semibold text-ew-primary underline"><Icon name="key" className="h-4 w-4" />Open the API login guide</Link> : null}
                  <span className={`mt-1 block text-[10px] ${message.from === 'user' ? 'text-white/70' : 'text-ink-faint'}`}>{time(message.at)}</span>
                </div>
              </div>
            ))}
            {chat?.status === 'open' && messages.length ? <p className="text-center text-xs text-ink-faint">Sent to the EwayEasy team. You&apos;ll see the reply here and under the bell.</p> : null}
          </div>
          <form onSubmit={send} className="border-t border-ew-line bg-white p-3">
            {!messages.length && chat?.topics?.length ? (
              <div className="mb-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Topic">
                {chat.topics.map((item) => (
                  <button type="button" key={item.value} role="radio" aria-checked={topic === item.value} onClick={() => setTopic(item.value)} className={`rounded-full border px-2.5 py-1 text-xs font-medium ${topic === item.value ? 'border-ew-primary bg-ew-primary text-white' : 'border-ew-line text-ink-soft hover:border-ew-secondary'}`}>{item.label}</button>
                ))}
              </div>
            ) : null}
            {error ? <p className="mb-2 text-xs text-red-600" role="alert">{error}</p> : null}
            <div className="flex items-end gap-2">
              <textarea value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(event); } }} rows={2} maxLength={2000} placeholder="Type your question…" aria-label="Your message" className="min-h-[44px] flex-1 resize-none rounded-xl border border-ew-line bg-white px-3 py-2 text-sm focus:border-ew-secondary focus:outline-none focus:ring-2 focus:ring-ew-secondary/20" />
              <button type="submit" disabled={!text.trim() || sending} className="grid h-11 w-11 place-items-center rounded-xl bg-ew-primary text-white hover:bg-ew-secondary disabled:opacity-50" aria-label="Send">{sending ? <Spinner className="h-4 w-4" /> : <Icon name="send" className="h-4 w-4" />}</button>
            </div>
            <p className="mt-1.5 text-[11px] text-ink-faint">Never share your API password or OTP in chat.</p>
          </form>
        </section>
      ) : null}
      <div className="flex items-center justify-end gap-2">
        {!open ? <button onClick={hide} className="rounded-full bg-white/90 px-2 py-1 text-[11px] text-ink-soft shadow hover:text-ink" aria-label="Hide chat for this session">Hide</button> : null}
        <button onClick={() => setOpen(!open)} className="relative flex h-14 items-center gap-2 rounded-full bg-ew-primary px-5 font-semibold text-white shadow-xl hover:bg-ew-secondary" aria-label={open ? 'Close support chat' : 'Open support chat'} aria-expanded={open}>
          <Icon name={open ? 'x' : 'chat'} className="h-5 w-5" />
          <span className="hidden sm:inline">{open ? 'Close' : 'Help'}</span>
          {unread && !open ? <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold">{unread}</span> : null}
        </button>
      </div>
    </div>
  );
}
