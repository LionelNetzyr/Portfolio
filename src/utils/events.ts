import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react';

export function preventNav(fn?: () => void) {
  return (e: ReactMouseEvent) => {
    e.preventDefault();
    fn?.();
  };
}

export function handleCardKey(fn: () => void) {
  return (e: ReactKeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };
}
