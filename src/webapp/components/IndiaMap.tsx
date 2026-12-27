'use client';
import { useEffect, useState } from 'react';
import { INDIA_CITIES, INDIA_HEIGHT, INDIA_ISLANDS, INDIA_LAND, INDIA_WIDTH } from '../shared/india-outline';
import { Icon, type IconName } from '../ui';

/** Who works with the app, each at a place on the map (the app's components/IndiaMap.tsx). */
const PEOPLE: { who: string; makes: string; icon: IconName; color: string; at: readonly [number, number] }[] = [
  { who: 'Trader', makes: 'GST invoice', icon: 'store', color: '#005837', at: INDIA_CITIES.mumbai },
  { who: 'Transporter', makes: 'E-way bill', icon: 'truck', color: '#c96f00', at: INDIA_CITIES.kolkata },
  { who: 'GST owner', makes: 'Sales reports', icon: 'file', color: '#0c1533', at: INDIA_CITIES.delhi },
];
/** The round trip of the goods, a little curved from city to city. */
const STOPS = [INDIA_CITIES.mumbai, INDIA_CITIES.delhi, INDIA_CITIES.kolkata, INDIA_CITIES.chennai, INDIA_CITIES.mumbai];
const ROUTE = STOPS.slice(1).map((to, index) => {
  const from = STOPS[index]!;
  const bend = [(from[0] + to[0]) / 2 + (to[1] - from[1]) * 0.18, (from[1] + to[1]) / 2 - (to[0] - from[0]) * 0.18];
  return `${index ? '' : `M${from[0]} ${from[1]}`}Q${bend[0]!.toFixed(1)} ${bend[1]!.toFixed(1)} ${to[0]} ${to[1]}`;
}).join('');
const NEXT_MS = 2600;
/** After a click the map waits this long before it goes on by itself. */
const REST_MS = 9000;

/**
 * The map of India beside the sign-in card: a truck goes round between a trader, a transporter and a GST owner, and
 * what each of them makes with the app is said beside the pin whose turn it is. A click picks one. The outline is the
 * official one (shared/india-outline.ts). Nothing moves when the computer asks for less motion.
 */
export default function IndiaMap() {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(0);
  const [still, setStill] = useState(true);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  // The next one's turn. `picked` counts clicks: each one starts the wait anew.
  useEffect(() => {
    if (still) return;
    const timer = setTimeout(() => { setPicked(0); setActive((now) => (now + 1) % PEOPLE.length); }, picked ? REST_MS : NEXT_MS);
    return () => clearTimeout(timer);
  }, [active, picked, still]);

  return (
    <div className="relative mx-auto w-full max-w-[440px]" style={{ aspectRatio: `${INDIA_WIDTH} / ${INDIA_HEIGHT}` }}>
      <svg viewBox={`0 0 ${INDIA_WIDTH} ${INDIA_HEIGHT}`} className="h-full w-full" role="img" aria-label="Map of India with a truck going between Mumbai, Delhi, Kolkata and Chennai">
        <defs><linearGradient id="india" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#dcf1e5" /><stop offset="1" stopColor="#a3d5b9" /></linearGradient></defs>
        <path d={INDIA_LAND + INDIA_ISLANDS} fill="url(#india)" stroke="#4fa57c" strokeWidth=".9" strokeLinejoin="round" />
        <path d={ROUTE} fill="none" stroke="#005837" strokeOpacity=".5" strokeWidth="1.1" strokeDasharray="3 3" strokeLinecap="round" />
        {still ? null : (
          <g>
            <circle r="4.6" fill="#fff" stroke="#f0b25e" strokeWidth=".6" />
            <g transform="translate(-2.7 -2.7) scale(.225)" fill="none" stroke="#c96f00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" />
            </g>
            <animateMotion dur="11s" repeatCount="indefinite" path={ROUTE} />
          </g>
        )}
      </svg>
      {PEOPLE.map(({ who, makes, icon, color, at }, index) => {
        const on = index === active;
        return (
          <button key={who} type="button" onClick={() => { setActive(index); setPicked((count) => count + 1); }} aria-pressed={on} aria-label={`${who}: ${makes}`}
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center ${on ? 'z-10' : ''}`} style={{ left: `${(at[0] / INDIA_WIDTH) * 100}%`, top: `${(at[1] / INDIA_HEIGHT) * 100}%` }}>
            {on && !still ? <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ backgroundColor: color }} aria-hidden /> : null}
            <span className={`relative grid h-9 w-9 place-items-center rounded-full border-2 border-white text-white shadow-md transition-transform ${on ? 'scale-110' : ''}`} style={{ backgroundColor: color }}><Icon name={icon} className="h-4 w-4" /></span>
            <span className={`pointer-events-none absolute left-full top-1/2 ml-2.5 -translate-y-1/2 whitespace-nowrap rounded-xl border bg-white px-3 py-1.5 text-left shadow-md transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'}`} style={{ borderColor: color }} aria-hidden>
              <span className="block text-xs font-bold" style={{ color }}>{who}</span>
              <span className="block text-xs text-ink-soft">{makes}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
