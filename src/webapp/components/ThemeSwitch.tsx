'use client';
import { useTheme } from '../theme';
import type { Theme } from '../theme-script';
import { Icon, Segmented, type IconName } from '../ui';

const CHOICES: { value: Theme; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'monitor' },
];

/** The header's sun / moon: from light to dark and back. */
export function ThemeButton({ className = '' }: { className?: string }) {
  const { dark, setTheme } = useTheme();
  const label = dark ? 'Light theme' : 'Dark theme';
  return (
    <button type="button" onClick={() => setTheme(dark ? 'light' : 'dark')} className={`h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-ew-bg ${className}`} aria-label={label} title={label}>
      <Icon name={dark ? 'sun' : 'moon'} className="h-[22px] w-[22px]" />
    </button>
  );
}

/** Light, dark or as the computer is. */
export function ThemeChoice({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <Segmented
      label="Theme"
      className={className}
      value={theme}
      onChange={setTheme}
      options={CHOICES.map((choice) => ({ value: choice.value, label: <span className="inline-flex items-center justify-center gap-1.5"><Icon name={choice.icon} className="h-4 w-4" />{choice.label}</span> }))}
    />
  );
}
