'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon, Spinner } from '../ui';

/**
 * Web version of the app's components/Dialog.tsx: confirm, alert, a list of choices and toasts,
 * each one awaited like the app's dialog.confirm / dialog.prompt / dialog.toast.
 */
type Tone = 'default' | 'danger' | 'warning' | 'success';
type ConfirmOptions = { title: string; message?: ReactNode; confirmLabel?: string; cancelLabel?: string; tone?: Tone };
type ChooseOptions = { title: string; message?: ReactNode; choices: string[]; cancelLabel?: string };
type Toast = { id: number; text: string; tone: 'success' | 'danger' | 'warning' | 'info' };
type Request =
  | { kind: 'confirm'; options: ConfirmOptions; resolve: (value: boolean) => void }
  | { kind: 'alert'; options: ConfirmOptions; resolve: (value: boolean) => void }
  | { kind: 'choose'; options: ChooseOptions; resolve: (value: string | null) => void };

type DialogApi = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  alert: (options: ConfirmOptions) => Promise<boolean>;
  choose: (options: ChooseOptions) => Promise<string | null>;
  toast: (text: string, tone?: Toast['tone']) => void;
};

const DialogContext = createContext<DialogApi | null>(null);

export function DialogProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => setRequest({ kind: 'confirm', options, resolve })), []);
  const alert = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => setRequest({ kind: 'alert', options, resolve })), []);
  const choose = useCallback((options: ChooseOptions) => new Promise<string | null>((resolve) => setRequest({ kind: 'choose', options, resolve })), []);
  const toast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = next.current++;
    setToasts((current) => [...current.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 4500);
  }, []);
  const value = useMemo(() => ({ confirm, alert, choose, toast }), [confirm, alert, choose, toast]);

  const close = (result: boolean | string | null) => {
    if (!request) return;
    (request.resolve as (value: boolean | string | null) => void)(result);
    setRequest(null);
  };

  return (
    <DialogContext.Provider value={value}>
      {children}
      {request ? (
        <Modal title={request.options.title} onClose={() => close(request.kind === 'choose' ? null : false)} size="sm">
          {request.options.message ? <div className="whitespace-pre-line text-sm text-ink-soft">{request.options.message}</div> : null}
          {request.kind === 'choose' ? (
            <div className="mt-4 grid gap-2">
              {request.options.choices.map((choice) => (
                <button key={choice} type="button" onClick={() => close(choice)} className="rounded-xl border border-ew-line bg-white px-4 py-3 text-left text-sm font-semibold text-ink hover:border-ew-secondary hover:bg-ew-mint">{choice}</button>
              ))}
              <button type="button" onClick={() => close(null)} className="mt-1 rounded-xl px-4 py-2 text-sm font-semibold text-ink-soft hover:text-ink">{request.options.cancelLabel ?? 'Cancel'}</button>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {request.kind === 'confirm' ? <button type="button" onClick={() => close(false)} className="rounded-xl border border-ew-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-ew-secondary">{request.options.cancelLabel ?? 'Cancel'}</button> : null}
              <button type="button" autoFocus onClick={() => close(true)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white ${request.options.tone === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-ew-primary hover:bg-ew-secondary'}`}>{request.options.confirmLabel ?? 'OK'}</button>
            </div>
          )}
        </Modal>
      ) : null}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className={`keep-light pointer-events-auto flex max-w-md items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${item.tone === 'danger' ? 'bg-red-600 text-white' : item.tone === 'warning' ? 'bg-amber-300 text-ink' : item.tone === 'success' ? 'bg-ew-primary text-white' : 'bg-ink text-white'}`}>
            <Icon name={item.tone === 'success' ? 'checkCircle' : item.tone === 'info' ? 'bell' : 'alert'} className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const value = useContext(DialogContext);
  if (!value) throw new Error('useDialog must be used inside DialogProvider.');
  return value;
}

/** A centred dialog over the page (full-height sheet on phones). Escape and the backdrop close it. */
export function Modal({ title, subtitle, onClose, children, footer, size = 'md', busy = false }: { title: ReactNode; subtitle?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'; busy?: boolean }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose(); };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, busy]);
  const width = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' }[size];
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }} role="presentation">
      <div role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} className={`flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl ${width}`}>
        <div className="flex items-start gap-3 border-b border-ew-line px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p> : null}
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="rounded-lg p-1.5 text-ink-faint hover:bg-ew-bg hover:text-ink disabled:opacity-40" aria-label="Close">{busy ? <Spinner className="h-5 w-5" /> : <Icon name="x" className="h-5 w-5" />}</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-ew-line px-5 py-3">{footer}</div> : null}
      </div>
    </div>
  );
}
