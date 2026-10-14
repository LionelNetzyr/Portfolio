import { useState } from 'react';
import { getOrientation, isStandardRatio, type MediaOrientation } from '../utils/media';

function aspectFor(w: number, h: number): string {
  const o = getOrientation(w, h);
  return o === 'portrait' ? '9 / 16' : o === 'square' ? '1 / 1' : '16 / 9';
}

/** Shared orientation/probe state for media blocks (reel feed + case canvas). */
export function useMediaProbe(initial: MediaOrientation = 'portrait') {
  const [orientation, setOrientation] = useState<MediaOrientation>(initial);
  const [isCustomRatio, setIsCustomRatio] = useState(false);
  const [aspect, setAspect] = useState('9 / 16');

  const onProbe = (w: number, h: number) => {
    if (w && h) {
      setOrientation(getOrientation(w, h));
      setIsCustomRatio(!isStandardRatio(w, h));
      setAspect(aspectFor(w, h));
    }
  };

  return {
    orientation,
    setOrientation,
    isCustomRatio,
    setIsCustomRatio,
    aspect,
    onProbe,
    fit: (isCustomRatio || orientation === 'square' ? 'contain' : 'cover') as 'contain' | 'cover',
  };
}
