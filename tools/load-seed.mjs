import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

/**
 * Load src/data/seed.ts as real JS so build scripts read the same data the app
 * renders — regex parsing of a 2600-line TS file silently drifts on formatting.
 */
export async function loadSeed(root) {
  const entry = path.join(root, 'src/data/seed.ts');
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    write: false,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
  return {
    services: mod.SEED_SERVICES ?? [],
    projects: mod.SEED_PROJECTS ?? [],
  };
}

export { pathToFileURL };
