function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** Scroll progress of an element's top edge through the viewport, clamped 0..1. */
export function screenProgress(top: number, height: number, vh: number): number {
  return clamp01((vh - top) / (vh + height));
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
