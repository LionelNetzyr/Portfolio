import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';

interface FoldCTAProps {
  label: string;
  onDark?: boolean;
  thumb?: boolean;
}

function openFoldout(root: HTMLElement) {
  const fo = root.querySelector<HTMLElement>('.fold-outmore');
  if (!fo) return;
  fo.style.width = `${fo.scrollWidth + 10}px`;
  root.dataset.revealed = '1';
}

function closeFoldout(root: HTMLElement) {
  const fo = root.querySelector<HTMLElement>('.fold-outmore');
  if (!fo) return;
  fo.style.width = '0px';
  root.dataset.revealed = '0';
}

export default function FoldCTA({ label, onDark, thumb }: FoldCTAProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && rootRef.current) openFoldout(rootRef.current);
  };
  const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && rootRef.current) closeFoldout(rootRef.current);
  };
  return (
    <div
      ref={rootRef}
      className={thumb ? 'element-general__foldout foldout-thumb' : 'element-general__foldout'}
      data-foldout
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <span className={onDark ? 'fold-outmore grey' : 'fold-outmore'}>{label}</span>
      <span className={onDark ? 'icn-right white' : 'icn-right'}></span>
    </div>
  );
}

export function useFoldoutInteractions() {
  useEffect(() => {
    const onClickCapture = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const fo = target?.closest?.('[data-foldout]') as HTMLElement | null;
      if (!fo || fo.dataset.revealed === '1') return;
      openFoldout(fo);
      e.preventDefault();
      e.stopPropagation();
    };

    const onFocusCapture = (e: FocusEvent) => {
      const target = e.target as Element | null;
      const fo = target?.closest?.('[data-foldout]') as HTMLElement | null;
      if (fo) openFoldout(fo);
    };

    document.addEventListener('click', onClickCapture, true);
    document.addEventListener('focusin', onFocusCapture, true);
    return () => {
      document.removeEventListener('click', onClickCapture, true);
      document.removeEventListener('focusin', onFocusCapture, true);
    };
  }, []);
}