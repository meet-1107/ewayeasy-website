export type Theme = 'light' | 'dark' | 'system';
/** Also read by the app's screens in the frame: keep it as in state/theme.ts of the app. */
export const THEME_KEY = 'ewayeasy-web:theme';

/** The dark colours are in globals.css, under this attribute. */
export function applyTheme(dark: boolean) {
  if (dark) document.documentElement.dataset.appTheme = 'dark';
  else delete document.documentElement.dataset.appTheme;
}

/** In the page before anything is drawn, so a dark page does not start with a white flash. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.appTheme='dark'}catch(e){}`;
