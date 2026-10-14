import { useEffect } from 'react';

export interface TypewriterOpts {
  typeMs?: number;
  deleteMs?: number;
  holdMs?: number;
  gapMs?: number;
  randomStart?: boolean;
}

/** Starts a type-then-delete loop. Returns a stop function. */
function startTypewriter(
  words: string[],
  write: (text: string) => void,
  opts: TypewriterOpts = {}
): () => void {
  const { typeMs = 80, deleteMs = 30, holdMs = 1000, gapMs = 200, randomStart = true } = opts;
  let active = true;
  let idx = randomStart && words.length > 0 ? Math.floor(Math.random() * words.length) : 0;
  let charIdx = 0;
  let deleting = false;
  let timer: ReturnType<typeof setTimeout>;

  const step = () => {
    if (!active) return;
    const word = words[idx] || '';
    if (deleting) {
      charIdx--;
      write(word.substring(0, charIdx));
      if (charIdx === 0) {
        deleting = false;
        idx = (idx + 1) % words.length;
        timer = setTimeout(step, gapMs);
      } else {
        timer = setTimeout(step, deleteMs);
      }
    } else {
      charIdx++;
      write(word.substring(0, charIdx));
      if (charIdx === word.length) {
        deleting = true;
        timer = setTimeout(step, holdMs);
      } else {
        timer = setTimeout(step, typeMs);
      }
    }
  };

  if (words.length > 0) step();

  return () => {
    active = false;
    clearTimeout(timer);
  };
}

/** Type-then-delete looping text effect. Writes each frame via `write`. */
export function useTypewriter(
  words: string[],
  write: (text: string) => void,
  opts: TypewriterOpts = {},
  deps: unknown[] = []
) {
  useEffect(() => {
    return startTypewriter(words, write, opts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
