import { useState, useCallback, useRef, useEffect } from 'react';

export function useMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuClosing = useRef(false);

  const openMenu = useCallback(() => {
    if (menuClosing.current) return;
    document.body.classList.add('menu-open');
    setMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    if (!document.body.classList.contains('menu-open') || menuClosing.current) return;
    menuClosing.current = true;

    document.querySelectorAll('.mm-link, .mm-foot').forEach((el) => {
      (el as HTMLElement).style.transitionDelay = '0s';
      (el as HTMLElement).style.opacity = '0';
      (el as HTMLElement).style.transform = 'translateY(20px)';
    });

    setTimeout(() => {
      document.body.classList.remove('menu-open');
      setMenuOpen(false);

      setTimeout(() => {
        document.querySelectorAll('.mm-link, .mm-foot').forEach((el) => {
          (el as HTMLElement).style.opacity = '';
          (el as HTMLElement).style.transform = '';
          (el as HTMLElement).style.transitionDelay = '';
        });
        menuClosing.current = false;
      }, 850);
    }, 260);
  }, []);

  const toggleMenu = useCallback(() => {
    if (menuOpen) closeMenu();
    else openMenu();
  }, [menuOpen, openMenu, closeMenu]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1024) closeMenu();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [closeMenu]);

  return { menuOpen, closeMenu, toggleMenu };
}
