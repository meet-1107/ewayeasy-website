import type { Config } from 'tailwindcss';

/**
 * A colour the web app's dark theme changes: its variable is set only there (globals.css, "Dark theme"), so every other
 * page has the value given here.
 */
const themed = (name: string, rgb: string) => `rgb(var(--${name}, ${rgb}) / <alpha-value>)`;
/** Writing and lines in the same colours. */
const strokes = {
  ew: { primary: themed('green', '7 83 63'), secondary: themed('green', '14 118 85') },
  ink: { DEFAULT: themed('ink', '22 33 28'), soft: themed('ink-soft', '74 90 82'), faint: themed('ink-faint', '122 138 130') },
};

const config: Config = {
  content: { relative: true, files: ['./src/**/*.{ts,tsx}'] },
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', md: '1.5rem' }, screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        brand: {
          // Brand greens (Dec 2026): 700 = #07533F (primary), 600 = #0E7655 (secondary), shared with the web app (ew.*).
          50: '#EEF6F1', 100: '#D6EADF', 200: '#AED5C0', 300: '#7DB99A', 400: '#3F9873',
          500: '#1F8462', 600: '#0E7655', 700: '#07533F', 800: '#064534', 900: '#053527', 950: '#03221A',
        },
        amber: { 300: '#F6C873', 400: '#F0B550', 500: '#E5A243', 600: '#C9852A' },
        cream: '#F6F5F0',
        // Warm brand surface (Dec 2026 palette: #07533F, #0E7655, #F5EBDD, white).
        sand: '#F5EBDD',
        // E-Way Easy web app (/login, /register, /forgot-password, /app/*).
        ew: { primary: '#07533F', secondary: '#0E7655', gold: '#F5B51B', 'gold-dark': '#E0A10C', bg: '#F7F9F7', mint: '#E7F5EE', 'mint-strong': '#D3EDDF', line: '#E3EAE6' },
        ink: { DEFAULT: '#16211C', soft: '#4A5A52', faint: '#7A8A82' },
      },
      backgroundColor: {
        white: themed('surface', '255 255 255'),
        ew: { primary: themed('fill', '7 83 63'), secondary: themed('fill-soft', '14 118 85'), bg: themed('page', '247 249 247'), mint: themed('mint', '231 245 238'), 'mint-strong': themed('mint-strong', '211 237 223'), line: themed('line', '227 234 230') },
        ink: { DEFAULT: themed('ink', '22 33 28') },
        brand: { 50: themed('mint', '238 246 241') },
        amber: { 50: themed('warning', '255 251 235') },
        red: { 50: themed('danger', '254 242 242') },
      },
      textColor: {
        ...strokes,
        brand: { 700: themed('green', '7 83 63') },
        amber: { 600: themed('warning-text', '201 133 42'), 700: themed('warning-text', '180 83 9'), 900: themed('warning-text', '120 53 15') },
        red: { 600: themed('danger-text', '220 38 38'), 700: themed('danger-text', '185 28 28') },
      },
      borderColor: {
        ink: strokes.ink,
        ew: { ...strokes.ew, line: themed('line', '227 234 230'), 'mint-strong': themed('mint-line', '211 237 223') },
        brand: { 200: themed('mint-line', '174 213 192'), 300: themed('mint-line', '125 185 154'), 900: themed('ink', '5 53 39') },
        amber: { 200: themed('warning-line', '253 230 138'), 300: themed('warning-line', '246 200 115'), 400: themed('warning-line', '240 181 80') },
        red: { 200: themed('danger-line', '254 202 202') },
      },
      ringColor: { ink: strokes.ink, ew: { line: themed('line', '227 234 230') }, amber: { 200: themed('warning-line', '253 230 138') } },
      fontFamily: {
        app: ['var(--font-app)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(12,45,33,.06), 0 8px 24px -12px rgba(12,45,33,.18)',
        lift: '0 24px 60px -20px rgba(12,45,33,.35)',
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
};
export default config;
