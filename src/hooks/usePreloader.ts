import { useCallback, useEffect, useRef } from 'react';

export const INTRO_SEEN_KEY = 'nasrul-intro-seen';

export function usePreloader() {
  const preStarted = useRef(false);
  const introDone = useRef(false);

  const startIntro = useCallback(() => {
    if (introDone.current) return;
    introDone.current = true;
    document.body.classList.remove('is-loading');
    document.body.classList.add('intro-done');
  }, []);

  useEffect(() => {
    const runPreloader = () => {
      if (preStarted.current) return;
      preStarted.current = true;

      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch {
        /* ignore */
      }

      const preGrey = document.getElementById('preGrey') as HTMLElement | null;
      const preBlack = document.getElementById('preBlack') as HTMLElement | null;
      const preTitle = document.getElementById('preTitle') as HTMLElement | null;
      if (!preGrey || !preBlack || !preTitle) {
        startIntro();
        return;
      }

      setTimeout(() => {
        preTitle.style.transition =
          'opacity 600ms cubic-bezier(.645,.045,.355,1), transform 600ms cubic-bezier(.645,.045,.355,1)';
        preTitle.style.opacity = '1';
        preTitle.style.transform = 'translate(-50%,-50%)';
        try {
          const preEl = document.querySelector<HTMLElement>('.typed-pre');
          const namesEl = document.getElementById('names-pre');
          const names = namesEl ? Array.from(namesEl.querySelectorAll('p')).map((p) => p.textContent || '').filter(Boolean) : [];
          if (preEl && names.length > 0) {
            let active = true;
            let idx = Math.floor(Math.random() * names.length);
            let charIdx = 0;
            let deleting = false;
            const step = () => {
              if (!active) return;
              const name = names[idx] || '';
              if (deleting) {
                charIdx--;
                preEl.textContent = name.substring(0, charIdx);
                if (charIdx === 0) { deleting = false; idx = (idx + 1) % names.length; setTimeout(step, 200); }
                else { setTimeout(step, 30); }
              } else {
                charIdx++;
                preEl.textContent = name.substring(0, charIdx);
                if (charIdx === name.length) { deleting = true; setTimeout(step, 1000); }
                else { setTimeout(step, 80); }
              }
            };
            step();
          }
        } catch (_) {
          preTitle.insertAdjacentHTML('beforeend', 'Nasrul');
        }

        setTimeout(() => {
          preTitle.style.transform = 'translate(-50%,-150%)';
          preTitle.style.opacity = '0';
          setTimeout(() => {
            preBlack.style.transition = 'transform 800ms cubic-bezier(.785,.135,.15,.86)';
            preBlack.style.transform = 'translateY(-100%)';
            setTimeout(() => {
              preGrey.style.transition = 'height 800ms cubic-bezier(.785,.135,.15,.86)';
              preGrey.style.height = '0%';
            }, 200);
            setTimeout(() => {
              preGrey.style.display = 'none';
              startIntro();
            }, 1150);
          }, 700);
        }, 2100);
      }, 350);
    };

    const timer = setTimeout(runPreloader, 400);
    const fallback = setTimeout(runPreloader, 4000);
    const hardFallback = setTimeout(startIntro, 8000);

    return () => {
      clearTimeout(timer);
      clearTimeout(fallback);
      clearTimeout(hardFallback);
    };
  }, [startIntro]);

  return null;
}
