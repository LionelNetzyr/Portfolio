/**
 * Static contract check for the generated SEO surface.
 *
 * Sitemaps are only useful if every URL they advertise actually resolves and
 * every file they reference ships in dist/. This asserts that without needing a
 * browser: the JSON-LD side is derived from the same seed data.
 *
 * Usage: node scripts/verify-seo.mjs   (add --dist to check the build output)
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadSeed } from './load-seed.mjs';
import { loadSeo } from './seo-node.mjs';

const root = path.resolve(import.meta.dirname, '..');
const useDist = process.argv.includes('--dist');
const base = useDist ? path.join(root, 'dist') : path.join(root, 'public');
const read = (p) => fs.readFileSync(path.join(base, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(base, p.replace(/^\//, '')));

const ORIGIN = 'https://nsrl.web.id';
const failures = [];
const checks = [];
const check = (label, ok, detail = '') => {
  checks.push(label);
  if (!ok) failures.push(`${label}${detail ? ` — ${detail}` : ''}`);
};

const { projects, services } = await loadSeed(root);
const { content, listSeoRoutes } = await loadSeo(root);
const works = projects.flatMap((p) => p.works.map((w) => ({ project: p, work: w })));

/* ------------------------------------------------------------------ html */

// The app shell lives at the project root in both modes; public/ only holds
// static copies that vite copies into dist on build.
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
check('index.html punya canonical', html.includes(`<link rel="canonical" href="${ORIGIN}/" />`));
check('index.html og:url absolut', html.includes(`<link`) && html.includes(`og:url" content="${ORIGIN}/"`));
check('index.html og:image absolut', /og:image" content="https:\/\/nsrl\.web\.id\//.test(html));
check('index.html twitter:image absolut', /twitter:image" content="https:\/\/nsrl\.web\.id\//.test(html));
check('index.html punya meta robots indexable', /name="robots" content="index, follow/.test(html));
check('index.html lang="id"', html.includes('<html lang="id">'));
check(
  'index.html tidak ada path relatif di og/twitter',
  !/og:(image|url)" content="\//.test(html) && !/twitter:(image|url)" content="\//.test(html),
);

/* ---------------------------------------------------------------- robots */

const robots = read('robots.txt');
check('robots.txt mengizinkan crawling', /User-agent: \*\s*\nAllow: \//.test(robots));
check('robots.txt mendaftarkan sitemap.xml', robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`));
check('robots.txt mendaftarkan video-sitemap.xml', robots.includes(`Sitemap: ${ORIGIN}/video-sitemap.xml`));
check('robots.txt tidak memakai path relatif', !/Sitemap: \//.test(robots));

/* --------------------------------------------------------------- sitemap */

const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

// Derived from the same list the prerenderer walks, so a new route cannot be
// advertised without a file behind it.
const expected = new Set(listSeoRoutes(content).map((r) => `${ORIGIN}${r.path}`));

check('sitemap.xml tidak punya URL duplikat', locs.length === new Set(locs).size, `${locs.length} url`);
check(
  'sitemap.xml|url lengkap sama dengan route aplikasi',
  expected.size === locs.length && [...expected].every((u) => locs.includes(u)),
  `harusnya ${expected.size}, ada ${locs.length}`,
);
check('sitemap.xml semua URL pakai host apex', locs.every((l) => l.startsWith(`${ORIGIN}/`)), locs.find((l) => !l.startsWith(`${ORIGIN}/`)) || '');
check(
  'sitemap.xml tidak menautkan www',
  !locs.some((l) => l.includes('www.')),
);
check('sitemap.xml punya lastmod berformat tanggal', !/<lastmod>(?![\d-]{10})/.test(sitemap));

/* --------------------------------------------------------- video sitemap */

const videoSitemap = read('video-sitemap.xml');
const blocks = [...videoSitemap.matchAll(/<video:video>([\s\S]*?)<\/video:video>/g)].map((m) => m[1]);
const localVideos = works.filter(({ work }) => work.src && work.src.endsWith('.mp4'));
const videoLocs = [...videoSitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

check('video-sitemap.xml jumlah video sesuai data', blocks.length === localVideos.length, `${blocks.length} vs ${localVideos.length}`);
check(
  'video-sitemap.xml thumbnail Loc berakhir .jpg',
  blocks.every((b) => /<video:thumbnail_loc>https:\/\/nsrl\.web\.id\/[^<]+\.jpg<\/video:thumbnail_loc>/.test(b)),
  (blocks.find((b) => !/thumbnail_loc>https:\/\/nsrl\.web\.id\/[^<]+\.jpg</.test(b)) || '').slice(0, 90),
);
check(
  'video-sitemap.xml punya duration numerik',
  blocks.every((b) => /<video:duration>\d+<\/video:duration>/.test(b)),
);
check(
  'video-sitemap.xml punya content_loc + player_loc allow_embed',
  blocks.every((b) => /<video:content_loc>https:\/\/nsrl\.web\.id\/[^<]+\.mp4<\/video:content_loc>/.test(b) && /player_loc allow_embed="yes"/.test(b)),
);
check(
  'video-sitemap.xml publication_date berformat ISO',
  blocks.every((b) => /<video:publication_date>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}<\//.test(b)),
);
check(
  'video-sitemap.xml view_count hanya untuk angka &gt; 0',
  blocks.every((b) => {
    const m = b.match(/<video:view_count>([^<]*)<\/video:view_count>/);
    return !m || Number(m[1]) > 0;
  }),
);
check('video-sitemap.xml title tidak kosong', blocks.every((b) => /<video:title>[^<]{5,}<\/video:title>/.test(b)));
check(
  'video-sitemap.xml setiap loc juga ada di sitemap.xml',
  videoLocs.every((l) => locs.includes(l)),
  videoLocs.find((l) => !locs.includes(l)) || '',
);
check(
  'video-sitemap.xml tidak punya XML rusak (escaping)',
  !/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(videoSitemap),
);

/* ----------------------------------------------- referenced files ship */

if (useDist) {
  const thumbs = [...new Set([...videoSitemap.matchAll(/<video:thumbnail_loc>https:\/\/nsrl\.web\.id\/([^<]+)</g)].map((m) => m[1]))];
  const contents = [...new Set([...videoSitemap.matchAll(/<video:content_loc>https:\/\/nsrl\.web\.id\/([^<]+)</g)].map((m) => m[1]))];
  const missingThumb = thumbs.filter((t) => !exists(t));
  const missingVideo = contents.filter((v) => !exists(v));
  check(`semua ${thumbs.length} thumbnail video ada di dist`, missingThumb.length === 0, missingThumb[0] || '');
  check(`semua ${contents.length} file video ada di dist`, missingVideo.length === 0, missingVideo[0] || '');
}

/* ------------------------------------------------------------- prerender */

if (useDist) {
  /** Pages serves extension-less HTML; percent-encoded names may match either spelling. */
  const routeFile = (routePath) => {
    const rel = routePath.replace(/^\//, '');
    const candidates = [`${rel}.html`, `${rel}/index.html`];
    let decoded = routePath;
    try {
      decoded = decodeURIComponent(routePath);
    } catch {
      /* keep encoded only */
    }
    if (decoded !== routePath) candidates.push(`${decoded.replace(/^\//, '')}.html`, `${decoded.replace(/^\//, '')}/index.html`);
    return candidates.map((c) => path.join(base, c)).find((f) => fs.existsSync(f));
  };

  const routes = listSeoRoutes(content);
  const files = routes.map((r) => ({ route: r, file: routeFile(r.path) }));
  /** URL path a prerendered file answers to, decoded back for comparison. */
  const routeFileToPath = (file) => {
    const rel = path.relative(base, file).replace(/\.html$/, '');
    return '/' + rel.replace(/(^|\/)index$/, '');
  };
  const aliasFiles = [...new Set(files.map((f) => f.file))].filter((f) => routeFileToPath(f) !== encodeURI(routeFileToPath(f)));
  const missing = files.filter((f) => !f.file);
  check(
    `prerender: semua ${routes.length} route punya file HTML`,
    missing.length === 0,
    missing.length ? `${missing.length} hilang, contoh ${missing[0].route.path}` : '',
  );

  if (!missing.length) {
    const wrongCanonical = [];
    const noJsonLd = [];
    const notIndexable = [];
    for (const { route, file } of files) {
      const html = fs.readFileSync(file, 'utf8');
      if (!html.includes(`rel="canonical" href="${ORIGIN}${route.path}"`)) wrongCanonical.push(route.path);
      if (!html.includes('<script id="nsrl-jsonld"')) noJsonLd.push(route.path);
      if (!/name="robots" content="index, follow/.test(html)) notIndexable.push(route.path);
    }
    check('prerender: canonical tiap file sesuai path-nya', wrongCanonical.length === 0, wrongCanonical[0] || '');
    check('prerender: tiap file punya JSON-LD', noJsonLd.length === 0, noJsonLd[0] || '');
    check('prerender: route nyata tetap indexable', notIndexable.length === 0, notIndexable[0] || '');
    // Decoded aliases exist only so Pages can find the file; if they stay
    // indexable Google sees two URLs for one page.
    const indexableAliases = aliasFiles.filter((file) => {
      const html = fs.readFileSync(file, 'utf8');
      const canonical = html.match(/rel="canonical" href="([^"]*)"/)?.[1] ?? '';
      return canonical !== ORIGIN + routeFileToPath(file) && /name="robots" content="index, follow/.test(html);
    });
    check(
      `prerender: ${aliasFiles.length} alias decoded tidak ikut ter-index`,
      indexableAliases.length === 0,
      path.relative(base, indexableAliases[0] || '') || '',
    );
    // Re-running the prerenderer used to re-escape the shell it had already
    // written, so "&" walked up to "&amp;amp;amp;" on the live home page.
    const mangled = files
      .filter(({ file }) => fs.readFileSync(file, 'utf8').includes('&amp;amp;'))
      .map(({ route }) => route.path);
    check('prerender: tidak ada HTML ter-escape ganda', mangled.length === 0, mangled[0] || '');
    const nested = files.filter(({ file }) => (fs.readFileSync(file, 'utf8').match(/<noscript>/g) || []).length > 1);
    check('prerender: tidak ada blok noscript ganda', nested.length === 0, nested[0]?.route.path || '');
  }

  check('prerender: 404.html ada', exists('404.html'));
  if (exists('404.html')) {
    const nf = read('404.html');
    check('prerender: 404.html noindex', /name="robots" content="noindex, follow"/.test(nf));
    check('prerender: 404.html tidak mengklaim jadi beranda', !nf.includes(`rel="canonical" href="${ORIGIN}/"`));
  }

  // The SPA catch-all is what made every unknown URL answer 200 with the homepage.
  check('prerender: tidak ada fallback SPA', !exists('_redirects'), '_redirects masih ada di dist');
  check(
    'prerender: og:image:width hanya pada gambar hero',
    files.every(({ file }) => {
      const html = fs.readFileSync(file, 'utf8');
      const img = html.match(/og:image" content="([^"]+)"/)?.[1] ?? '';
      const hasDims = html.includes('og:image:width');
      return hasDims === img.endsWith('/assets/hero.png');
    }),
  );
}

/* ------------------------------------------------------------------ hasil */

console.log(`${checks.length} pemeriksaan dijalankan`);
if (failures.length) {
  console.error(`\n${failures.length} GAGAL:`);
  for (const f of failures) console.error('  ✗', f);
  process.exit(1);
}
console.log('semua pemeriksaan SEO lolos ✓');
