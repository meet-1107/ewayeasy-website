'use client';

// A YouTube Short from our own channel, shown as a thumbnail until tapped so the page stays fast.
// The player loads from youtube-nocookie.com (allowed in the CSP's frame-src; thumbnails from i.ytimg.com).
import { useState } from 'react';
import type { DocVideo } from '@/lib/content';

export default function VideoEmbed({ video }: { video: DocVideo }) {
  const [play, setPlay] = useState(false);
  return (
    <figure className="mb-10 flex flex-col items-center gap-5 rounded-3xl border border-brand-900/10 bg-white p-5 sm:flex-row sm:items-center">
      <div className="relative aspect-[9/16] w-full max-w-[240px] shrink-0 overflow-hidden rounded-2xl bg-brand-950">
        {play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 h-full w-full" aria-label={`Play video: ${video.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt=""
              width={480}
              height={360}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 grid place-items-center bg-black/15 transition group-hover:bg-black/5">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-amber-400 text-brand-950 shadow-lift">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="text-ink-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">Watch · {video.caption}</p>
        <p className="mt-2 font-display text-xl font-bold text-ink">{video.title}</p>
        <p className="mt-2 leading-7">{video.description}</p>
        <a
          href={`https://www.youtube.com/shorts/${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm font-semibold text-brand-700 underline underline-offset-2"
        >
          Watch on YouTube
        </a>
      </figcaption>
    </figure>
  );
}
