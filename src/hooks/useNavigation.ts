import { useState, useCallback, useRef } from 'react';
import type { ViewName } from '../types';

export function useNavigation() {
  const [currentView, setCurrentView] = useState<ViewName>('home');
  const navBusy = useRef(false);
  const navGen = useRef(0);

  const transitionTo = useCallback((swapFn: () => void, opts: { title?: string } = {}) => {
    const gen = ++navGen.current;
    const isCurrent = () => gen === navGen.current;

    // A newer navigation while one is in flight: apply state instantly so
    // hash and view never desync. The running curtain keeps playing; its
    // stale swap is discarded via the generation check below.
    if (navBusy.current) {
      swapFn();
      window.scrollTo(0, 0);
      return;
    }
    navBusy.current = true;

    const curtain = document.getElementById('pageCurtain');
    const curtainBlack = document.getElementById('curtainBlack');
    const body = document.body;

    if (!curtain || !curtainBlack) {
      swapFn();
      window.scrollTo(0, 0);
      navBusy.current = false;
      return;
    }

    const label = document.getElementById('curtainTitle') as HTMLElement | null;
    if (label) {
      label.textContent = '';
      label.classList.remove('is-active');
    }

    // grey drops down
    body.classList.add('page-locked');
    curtain.style.display = 'block';
    curtain.style.height = '0';
    curtainBlack.style.transition = 'none';
    curtainBlack.style.transform = 'translateY(-100%)';

    // go() calls closeMenu() before us, but that only drops the class ~260ms
    // later (useMenu.ts:23) — so it is still set right now, which is exactly the
    // window we need to detect.
    const fromMenu = body.classList.contains('menu-open');

    const finish = () => {
      curtain.style.transition = 'height 800ms cubic-bezier(.785,.135,.15,.86)';
      curtain.style.height = '0%';
      body.classList.remove('page-locked');
      setTimeout(() => {
        curtain.style.display = 'none';
        curtain.style.transition = 'none';
        if (label) {
          label.classList.remove('is-active');
          label.textContent = '';
        }
        navBusy.current = false;
      }, 850);
    };

    const liftBlack = (dur = 800) => {
      curtainBlack.style.transition = `transform ${dur}ms cubic-bezier(.785,.135,.15,.86)`;
      curtainBlack.style.transform = 'translateY(-100%)';
      setTimeout(finish, 200);
    };

    requestAnimationFrame(() => {
      // Leaving straight from the hamburger menu: cover on the first frame.
      // The menu is already a full-screen black panel, so sliding one in over
      // it just adds ~1.2s of latency — and the menu's white logo stays visible
      // for the length of that slide. The reference does a hard cut too.
      if (fromMenu) {
        curtain.style.transition = 'none';
        curtain.style.height = '100%';
        curtainBlack.style.transition = 'none';
        curtainBlack.style.transform = 'translateY(0)';

        setTimeout(() => {
          if (!isCurrent()) return;
          swapFn();
          window.scrollTo(0, 0);
        }, 260);

        setTimeout(() => liftBlack(600), 600);
        return;
      }

      curtain.style.transition = 'height 800ms cubic-bezier(.215,.61,.355,1)';
      curtain.style.height = '100%';

      // leave: black slides down over the grey, no title yet (studionaam)
      setTimeout(() => {
        curtainBlack.style.transition = 'transform 800ms cubic-bezier(.215,.61,.355,1)';
        curtainBlack.style.transform = 'translateY(0)';
      }, 400);

      // content swaps under the cover (skipped if superseded)
      setTimeout(() => {
        if (!isCurrent()) return;
        swapFn();
        window.scrollTo(0, 0);
      }, 1200);

      if (label && opts.title) {
        const fullText = opts.title.toUpperCase();
        // enter: destination brand types out in uppercase into center, holds,
        // then rides the lifting panel
        setTimeout(() => {
          if (!isCurrent()) return;
          label.classList.add('is-active');
          label.textContent = '';

          let charIdx = 0;
          const typeStep = () => {
            if (!isCurrent()) return;
            charIdx++;
            label.textContent = fullText.slice(0, charIdx);
            if (charIdx < fullText.length) {
              setTimeout(typeStep, 40);
            }
          };
          typeStep();
        }, 1150);

        const typingDuration = fullText.length * 40;
        const totalDelay = Math.max(1150 + typingDuration + 700, 2400);
        setTimeout(liftBlack, totalDelay);
      } else {
        // plain transition: hold briefly, then lift
        setTimeout(liftBlack, 1500);
      }
    });
  }, []);

  const showView = useCallback((name: ViewName) => {
    setCurrentView(name);
  }, []);

  return { currentView, transitionTo, showView };
}