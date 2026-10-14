import { useEffect, useCallback, useRef } from 'react';
import { screenProgress } from '../utils/scroll';
import { useScrollRaf } from './useScrollRaf';

export function useScrollReveal(currentView: string) {
  const aboutDone = useRef(false);

  const revealCheck = useCallback(() => {
    const wh = window.innerHeight;
    document.querySelectorAll('.rfade:not(.in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < wh * 0.9) {
        (el as HTMLElement).style.transitionDelay =
          (parseInt(el.getAttribute('data-delay') || '0', 10)) + 'ms';
        el.classList.add('in');
      }
    });
  }, []);

  const scrollFx = useCallback(() => {
    const vh = window.innerHeight;
    const y = window.scrollY;
    const menuBar = document.getElementById('menuBar');
    const capBlock = document.getElementById('capBlock');
    const capList = document.getElementById('capList');
    const aboutColor = document.getElementById('aboutColor');
    const aboutWrap = document.getElementById('aboutWrap');
    const heroImg = document.getElementById('heroImg');
    const imgHolder = document.getElementById('imgHolder');
    const heroSec = document.querySelector('.heroimg-sec') as HTMLElement | null;

    if (menuBar) {
      if (y > 20) menuBar.classList.add('stuck');
      else menuBar.classList.remove('stuck');
      if (y > vh * 0.2) menuBar.classList.add('filled');
      else menuBar.classList.remove('filled');
    }

    if (currentView === 'home' && heroSec && heroImg && imgHolder) {
      const r = heroSec.getBoundingClientRect();
      const p = screenProgress(r.top, r.height, vh);
      heroImg.style.transform = `translateY(${p * 7}%)`;
      imgHolder.style.transform = `translateY(${p * 3}%)`;
    }

    if (currentView === 'home' && capBlock && capList) {
      const cr = capBlock.getBoundingClientRect();
      const cp = screenProgress(cr.top, cr.height, vh);
      capList.style.transform = `translateY(${-58 * cp}%)`;
    }

    if (currentView === 'home' && !aboutDone.current && aboutWrap && aboutColor) {
      const ar = aboutWrap.getBoundingClientRect();
      if (ar.top < vh * 0.8) {
        aboutDone.current = true;
        aboutColor.classList.add('grow');
        setTimeout(() => aboutColor.classList.add('shrink'), 850);
      }
    }
  }, [currentView]);

  useScrollRaf(() => {
    revealCheck();
    scrollFx();
  });

  useEffect(() => {
    revealCheck();
  }, [currentView, revealCheck]);

  return { revealCheck };
}
