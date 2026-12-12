import type { Config } from 'tailwindcss';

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
