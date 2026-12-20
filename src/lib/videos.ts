import type { DocVideo } from '@/lib/content';
import { ORG_ID } from '@/lib/seo';

/** Shorts from the E-Way Easy YouTube channel, for pages outside content/ (guides and posts set `video:` in their frontmatter). */
export const API_LOGIN_VIDEO: DocVideo = {
  id: 'ISzOuGTqvdk',
  title: 'How to create the e-way bill API username and password',
  description:
    'A 2-minute Short in Hindi from the E-Way Easy YouTube channel: the portal screens for the API login, each step marked in red, for E-Way Easy users.',
  uploadDate: '2026-12-19T20:17:29-08:00',
  duration: 'PT2M3S',
  caption: '2 minutes · Hindi',
};

/** VideoObject structured data for a Short shown with VideoEmbed. */
export function videoLd(video: DocVideo) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`],
    uploadDate: video.uploadDate,
    duration: video.duration,
    embedUrl: `https://www.youtube.com/embed/${video.id}`,
    publisher: { '@id': ORG_ID },
  };
}
