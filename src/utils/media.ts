export type MediaOrientation = 'portrait' | 'landscape' | 'square';

export function isLocalVideo(src: string): boolean {
  return /\.(mp4|webm|mov|ogg)$/i.test(src) || src.includes('/videos/');
}

export interface KickerWork {
  campaign?: string;
  category: string;
  jenis?: string;
  performa?: string;
  date?: string;
  year?: string;
}

/** "campaign · jenis · performa · date" line shown under work titles. */
export function formatWorkKicker(work: KickerWork): string {
  return [work.campaign || work.category, work.jenis, work.performa, work.date || work.year]
    .filter(Boolean)
    .join(' · ');
}

export type ResolvedMedia = 'video' | 'iframe' | 'image' | 'none';

interface MediaSource {
  type?: string;
  src?: string;
  thumb?: string;
}

/** Decide how a work's media renders in feeds (mirrors FeedMedia branch order). */
export function resolveMediaMode(w: MediaSource): ResolvedMedia {
  if (w.type === 'video' && w.src && isLocalVideo(w.src)) return 'video';
  if (w.src && w.type !== 'image') return 'iframe';
  if (w.thumb) return 'image';
  return 'none';
}

export function getOrientation(w?: number, h?: number): MediaOrientation {
  if (!w || !h) return 'portrait';
  const r = w / h;
  if (r < 0.85) return 'portrait';
  if (r > 1.15) return 'landscape';
  return 'square';
}

export function isStandardRatio(w?: number, h?: number): boolean {
  if (!w || !h) return true;
  const r = w / h;
  const is916 = Math.abs(r - 9 / 16) < 0.05;
  const is169 = Math.abs(r - 16 / 9) < 0.05;
  return is916 || is169;
}

export function fmtViews(v?: number): string {
  if (!v || v <= 0) return '';
  if (v >= 1_000_000) return `${parseFloat((v / 1_000_000).toFixed(1))}M`;
  if (v >= 1_000) return `${parseFloat((v / 1_000).toFixed(1))}K`;
  return `${v}`;
}
