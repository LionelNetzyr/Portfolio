import { useEffect } from 'react';

export default function FooterFader() {
  useEffect(() => {
    const query = () =>
      Array.from(document.querySelectorAll<HTMLElement>('.footer-fadeslider .fade-slide'));
    let i = 0;
    const first = query();
    if (first.length === 0) return;
    first[0].classList.add('is-active');
    if (first.length < 2) return;
    const flip = () => {
      const slides = query();
      if (slides.length === 0) return;
      slides.forEach((s) => s.classList.remove('is-active'));
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-active');
    };
    const id = window.setInterval(flip, 3000);
    return () => window.clearInterval(id);
  }, []);

  return null;
}
