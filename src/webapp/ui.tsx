'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  House,
  Truck,
  FileText,
  FilePlus,
  ClipboardList,
  Users,
  Package,
  Wallet,
  Settings,
  Headset,
  Bell,
  Menu,
  X,
  Plus,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  KeyRound,
  Check,
  CircleCheck,
  TriangleExclamationPoint,
  Mail,
  Smartphone,
  LogOut,
  Eye,
  EyeOff,
  Zap,
  RefreshCw,
  Lock,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ExternalLink,
  Clock,
  RotateCcw,
  Search,
  Upload,
  Building,
  MapPin,
  IndianRupee,
  CalendarDays,
  ShieldCheck,
  CloudUpload,
  MessageCircle,
  Gift,
  Receipt,
  ChartColumn,
  User,
  Download,
  Printer,
  Trash2,
  Pencil,
  Copy,
  Save,
  Send,
  ArrowLeft,
  Info,
  BookmarkPlus,
  QrCode,
  Ban,
  Route,
  Layers,
  ListChecks,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { WalletPricing } from './api';

/** Lucide icons by short name (one place to swap or add icons). */
const ICONS = {
  home: House,
  truck: Truck,
  file: FileText,
  filePlus: FilePlus,
  list: ClipboardList,
  users: Users,
  box: Package,
  wallet: Wallet,
  settings: Settings,
  help: Headset,
  bell: Bell,
  menu: Menu,
  x: X,
  plus: Plus,
  chevronDown: ChevronDown,
  chevronRight: ChevronRight,
  arrowRight: ArrowRight,
  key: KeyRound,
  check: Check,
  checkCircle: CircleCheck,
  alert: TriangleExclamationPoint,
  mail: Mail,
  phone: Smartphone,
  logout: LogOut,
  eye: Eye,
  eyeOff: EyeOff,
  zap: Zap,
  refresh: RefreshCw,
  lock: Lock,
  play: Play,
  pause: Pause,
  skipBack: SkipBack,
  skipForward: SkipForward,
  volume: Volume2,
  volumeOff: VolumeX,
  external: ExternalLink,
  clock: Clock,
  history: RotateCcw,
  search: Search,
  upload: Upload,
  building: Building,
  mapPin: MapPin,
  rupee: IndianRupee,
  calendar: CalendarDays,
  shield: ShieldCheck,
  cloud: CloudUpload,
  chat: MessageCircle,
  gift: Gift,
  receipt: Receipt,
  chart: ChartColumn,
  user: User,
  download: Download,
  printer: Printer,
  trash: Trash2,
  pencil: Pencil,
  copy: Copy,
  save: Save,
  send: Send,
  arrowLeft: ArrowLeft,
  info: Info,
  bookmarkPlus: BookmarkPlus,
  qr: QrCode,
  ban: Ban,
  route: Route,
  layers: Layers,
  listChecks: ListChecks,
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, className = 'h-5 w-5', strokeWidth = 2 }: { name: IconName; className?: string; strokeWidth?: number }) {
  const Component = ICONS[name];
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden />;
}

export function GoogleIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} role="status" aria-label="Loading" />;
}

export function Panel({ title, action, children, className = '' }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-brand-900/10 bg-white p-4 shadow-card sm:p-5 ${className}`}>
      {title || action ? (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title ? <h2 className="font-display text-base font-bold text-ink">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-ink-soft">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

/** Choices side by side on a grey track, the chosen one white (the app's Segmented). */
export function Segmented<T extends string>({ options, value, onChange, label, className = '' }: { options: { value: T; label: ReactNode }[]; value: T; onChange: (value: T) => void; label: string; className?: string }) {
  return (
    <div className={`grid gap-1 rounded-xl bg-ew-bg p-1 ${className}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" role="radio" aria-checked={value === option.value} onClick={() => onChange(option.value)} className={`rounded-lg px-3 py-2 text-sm font-semibold ${value === option.value ? 'bg-white text-ew-primary shadow-sm' : 'text-ink-soft hover:text-ink'}`}>{option.label}</button>
      ))}
    </div>
  );
}

export function Pill({ tone = 'neutral', children }: { tone?: 'green' | 'amber' | 'red' | 'neutral'; children: ReactNode }) {
  const cls = {
    green: 'bg-brand-50 text-brand-700',
    amber: 'bg-amber-300/30 text-amber-600',
    red: 'bg-red-50 text-red-700',
    neutral: 'bg-ink/5 text-ink-soft',
  }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

export function Empty({ icon, title, body, action }: { icon: IconName; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-brand-900/15 bg-white/60 px-6 py-10 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon name={icon} /></span>
      <p className="font-semibold text-ink">{title}</p>
      {body ? <p className="max-w-md text-sm text-ink-soft">{body}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Notice({ tone = 'info', title, children, action }: { tone?: 'info' | 'warning' | 'danger' | 'success'; title: string; children?: ReactNode; action?: ReactNode }) {
  const cls = {
    info: 'border-brand-200 bg-brand-50',
    warning: 'border-amber-300 bg-amber-300/15',
    danger: 'border-red-200 bg-red-50',
    success: 'border-brand-300 bg-brand-50',
  }[tone];
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-2xl border p-4 ${cls}`}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{title}</p>
        {children ? <div className="mt-0.5 text-sm text-ink-soft">{children}</div> : null}
      </div>
      {action}
    </div>
  );
}

export function TextField({ label, error, hint, right, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: ReactNode; right?: ReactNode }) {
  const id = props.id ?? props.name ?? label.toLowerCase().replace(/\W+/g, '-');
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}{props.required ? <span className="text-red-600"> *</span> : null}</label>
      <div className="relative">
        <input id={id} {...props} className={`input ${right ? 'pr-12' : ''} ${error ? 'input-error' : ''} ${props.className ?? ''}`} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-help` : undefined} />
        {right ? <div className="absolute inset-y-0 right-1.5 flex items-center">{right}</div> : null}
      </div>
      {error ? <p id={`${id}-help`} className="mt-1 text-sm text-red-600">{error}</p> : hint ? <p id={`${id}-help`} className="mt-1 text-xs text-ink-faint">{hint}</p> : null}
    </div>
  );
}

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} className="rounded-lg p-2 text-ink-faint hover:text-ink" aria-label={shown ? 'Hide password' : 'Show password'}>
      <Icon name={shown ? 'eyeOff' : 'eye'} className="h-5 w-5" />
    </button>
  );
}

export function ActionLink({ href, icon, children, variant = 'primary' }: { href: string; icon?: IconName; children: ReactNode; variant?: 'primary' | 'amber' | 'ghost' }) {
  return (
    <Link href={href} className={`${variant === 'primary' ? 'btn-primary' : variant === 'amber' ? 'btn-amber' : 'btn-ghost'} rounded-xl px-4 py-2.5`}>
      {icon ? <Icon name={icon} className="h-4 w-4" /> : null}
      {children}
    </Link>
  );
}

/**
 * Rupees for a number of credits: credits × creditPricePaise, exactly as the Android app's wallet
 * screen computes and labels it (₹ + en-IN grouping). Null without server pricing: never guessed.
 */
export function creditsToRupees(credits: number, pricing: WalletPricing | undefined | null) {
  if (!pricing) return null;
  return `₹${((credits * pricing.creditPricePaise) / 100).toLocaleString('en-IN')}`;
}

export const plural = (n: number, word: string) => `${n.toLocaleString('en-IN')} ${word}${n === 1 ? '' : 's'}`;
