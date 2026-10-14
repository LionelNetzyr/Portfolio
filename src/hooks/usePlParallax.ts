import { useEffect } from 'react';
import { prefersReducedMotion, screenProgress } from '../utils/scroll';
import { useScrollRaf } from './useScrollRaf';

function updateParallax() {
  const vh = window.innerHeight;

  // Parallax for project rows (.pl-row)
  document.querySelectorAll('.pl-row').forEach((row) => {
    const r = row.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const p = screenProgress(r.top, r.height, vh);
    const c = p - 0.5;
    const img = row.querySelector('.pl-row-media img') as HTMLElement | null;
    if (img) img.style.setProperty('--plpx', `${Math.round(c * r.height * 0.14)}px`);
    const cap = row.querySelector('.pl-row-cap') as HTMLElement | null;
    if (cap) cap.style.setProperty('--plcx', `${Math.round(-c * 36)}px`);
  });

  // Parallax for video players (.player / .cp-player)
  document.querySelectorAll<HTMLElement>('.player, .cp-player').forEach((player) => {
    if (player.classList.contains('is-fs')) return;
    const r = player.getBoundingClientRect();
    if (r.bottom < -150 || r.top > vh + 150) return;
    const p = screenProgress(r.top, r.height, vh);
    const c = p - 0.5;
    const yOffset = Math.round(-c * 28);
    player.style.setProperty('--pl-y', `${yOffset}px`);
  });
}

export function usePlParallax(currentView: string) {
  useScrollRaf(() => {
    if (!prefersReducedMotion()) updateParallax();
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    updateParallax();
    const t = setTimeout(updateParallax, 300);
    return () => clearTimeout(t);
  }, [currentView]);
}
