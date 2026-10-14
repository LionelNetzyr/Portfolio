import { useEffect, useRef } from 'react';

/**
 * Runs `cb` on scroll/resize/orientationchange, throttled via requestAnimationFrame.
 * Always calls the latest `cb`; listeners are attached once.
 */
export function useScrollRaf(cb: () => void) {
  const ref = useRef(cb);
  ref.current = cb;

  useEffect(() => {
    let ticking = false;

    const run = () => {
      ticking = false;
      ref.current();
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(run);
      }
    };

    const onOrientation = () => {
      setTimeout(onScroll, 200);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('orientationchange', onOrientation);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('orientationchange', onOrientation);
    };
  }, []);
}
