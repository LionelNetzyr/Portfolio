import { build } from 'esbuild';

/**
 * Load the app's SEO logic into Node.
 *
 * The entry is bundled from source (never duplicated here) so the prerenderer
 * computes byte-identical heads to what useSeo.ts writes in the browser, and the
 * data comes from seedPortfolioData() — the exact object the app boots with.
 */
const ENTRY = `
import { seedPortfolioData } from './src/data/portfolio';
import { translations } from './src/i18n/translations';
import durations from './src/data/video-durations.json';
import thumbs from './src/data/thumb-manifest.json';
import { buildHead, listSeoRoutes, ORIGIN, DEFAULT_OG_IMAGE } from './src/lib/seo-head';

const data = seedPortfolioData();
export const content = {
  projects: data.projects,
  services: data.services,
  articles: data.articles,
  copy: data.copy,
  labels: translations.id,
  durations,
  thumbs,
};
export { buildHead, listSeoRoutes, ORIGIN, DEFAULT_OG_IMAGE };
`;

/**
 * @returns {Promise<{content: object, buildHead: Function, listSeoRoutes: Function, ORIGIN: string, DEFAULT_OG_IMAGE: string}>}
 */
export async function loadSeo(root) {
  const result = await build({
    stdin: { contents: ENTRY, resolveDir: root, loader: 'ts', sourcefile: 'seo-entry.ts' },
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    write: false,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
