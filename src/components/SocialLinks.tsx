// Round icon links to social profiles (footer: the brand; About page: the founder).
type Profile = { readonly network: string; readonly label: string; readonly href: string };

const ICONS: Record<string, string> = {
  facebook: 'M14 8h3V4h-3c-2.8 0-4 1.7-4 4.2V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z',
  youtube:
    'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.4 3.1-5.4 3.1z',
  x: 'M17.8 3h3.3l-7.2 8.2L22.3 21h-6.6l-5.2-6.8L4.6 21H1.3l7.7-8.8L1 3h6.8l4.7 6.2L17.8 3zm-1.2 16.1h1.8L7.5 4.8H5.5l11.1 14.3z',
};

export default function SocialLinks({ links, owner, className = '' }: { links: readonly Profile[]; owner: string; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`}>
      {links.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${owner} on ${l.label}`}
            title={`${owner} on ${l.label}`}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-amber-400 hover:text-brand-950"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d={ICONS[l.network]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
