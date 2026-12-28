'use client';
import { useCallback, useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { applyTheme, THEME_KEY, type Theme } from './theme-script';

const EVENT = 'ew-theme';
let memory: Theme | null = null;

const read = (): Theme => {
  if (memory) return memory;
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === 'dark' || stored === 'system' ? stored : 'light';
  } catch {
    return 'light';
  }
};
const subscribe = (listener: () => void) => {
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  system.addEventListener('change', listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', listener);
    system.removeEventListener('change', listener);
  };
};
const isDark = () => { const theme = read(); return theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches); };

/** Light, dark or as the computer is, for the web app's pages; kept in this browser. The app's screens in the frame follow it (state/theme.ts there). */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => 'light' as Theme);
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const setTheme = useCallback((next: Theme) => {
    // Without storage it still changes, until the page is closed.
    try { localStorage.setItem(THEME_KEY, next); memory = null; } catch { memory = next; }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { theme, dark, setTheme };
}

/** Puts the choice on the page while one of the web app's pages is open; the public pages stay light. */
export function AppTheme() {
  const { dark } = useTheme();
  useLayoutEffect(() => applyTheme(dark), [dark]);
  useEffect(() => () => applyTheme(false), []);
  return null;
}
