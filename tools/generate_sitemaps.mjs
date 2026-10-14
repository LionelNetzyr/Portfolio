/**
 * Generate public/sitemap.xml + public/video-sitemap.xml from src/data/seed.ts.
 *
 * Runs automatically before `npm run build` (see the prebuild script) so the
 * declared URL set can never drift from the data the app actually renders.
 * Paths must stay in sync with buildPath() in src/hooks/useRouting.ts.
 *
 * Usage: node scripts/generate_sitemaps.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadSeed } from './load-seed.mjs';
import { loadSeo } from './seo-node.mjs';

const root = path.resolve(import.meta.dirname, '..');
const ORIGIN = 'https://nsrl.web.id';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** One line of whitespace-free text: sitemaps have no room for newlines. */
const flat = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

const abs = (p) => `${ORIGIN}${p.startsWith('/') ? p : `/${p}`}`;
const enc = (s) => encodeURIComponent(s);

/** Work ids are reused across projects in some legacy entries; index by composite key. */
const readJson = async (p, fallback) => JSON.parse(await fs.readFile(path.join(root, p), 'utf8').catch(() => 'null')) ?? fallback;

async function main() {
  const { services, projects } = await loadSeed(root);
  const durations = await readJson('src/data/video-durations.json', {});
  const thumbs = await readJson('src/data/thumb-manifest.json', {});
  const { content, listSeoRoutes } = await loadSeo(root);

  /** @type {{loc:string,lastmod?:string,priority:number,changefreq:string}[]} */
  const pages = [];
  /** @type {{work:object,projectId:string,key:string}[]} */
  const videos = [];

  // Route list is shared with the prerenderer, so every advertised URL also has
  // a real HTML file behind it.
  for (const route of listSeoRoutes(content)) {
    pages.push({
      loc: route.path,
      priority: route.priority,
      changefreq: route.changefreq,
      lastmod: route.lastmod,
    });
  }

  for (const project of projects) {
    for (const work of project.works) {
      const key = `${project.id}/${work.id}`;
      if (work.src && work.src.endsWith('.mp4')) videos.push({ work, projectId: project.id, key });
    }
  }

  const urlNode = ({ loc, lastmod, priority, changefreq }) =>
    [
      '  <url>',
      `    <loc>${esc(abs(loc))}</loc>`,
      lastmod ? `    <lastmod>${esc(lastmod)}</lastmod>` : '',
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority.toFixed(1)}</priority>`,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n');

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map(urlNode),
    '</urlset>',
    '',
  ].join('\n');

  const videoNodes = [];
  const skipped = [];
  /** video:publication_date is required, and 73 works only carry a year. */
  const publishedOn = (work) => work.date || (work.year ? `${work.year}-12-31` : '');
  for (const { work, key } of videos) {
    const duration = durations[key]?.seconds;
    const thumb = thumbs[key];
    const published = publishedOn(work);
    // Google rejects the entry outright without a thumbnail, and duration is required.
    if (!duration || !thumb || !published) {
      skipped.push(`${key}${!thumb ? ' [tanpa thumbnail]' : !duration ? ' [tanpa durasi]' : ' [tanpa tanggal]'}`);
      continue;
    }
    const pageUrl = abs(`/work/video/${enc(work.id)}`);
    const tags = [work.jenis, work.campaign, work.performa, work.category].filter(Boolean);
    const description = flat(work.description) || flat(work.title);

    videoNodes.push(
      [
        '  <url>',
        `    <loc>${esc(pageUrl)}</loc>`,
        `    <lastmod>${esc(published)}</lastmod>`,
        '    <video:video>',
        `      <video:thumbnail_loc>${esc(abs(thumb))}</video:thumbnail_loc>`,
        `      <video:title>${esc(flat(work.title).slice(0, 100))}</video:title>`,
        `      <video:description>${esc(description.slice(0, 4000))}</video:description>`,
        `      <video:content_loc>${esc(abs(work.src))}</video:content_loc>`,
        `      <video:player_loc allow_embed="yes">${esc(pageUrl)}</video:player_loc>`,
        `      <video:duration>${duration}</video:duration>`,
        `      <video:publication_date>${esc(published)}T00:00:00+07:00</video:publication_date>`,
        Number.isFinite(Number(work.views)) && Number(work.views) > 0
          ? `      <video:view_count>${Math.round(Number(work.views))}</video:view_count>`
          : '',
        '      <video:family_friendly>yes</video:family_friendly>',
        '      <video:live>no</video:live>',
        tags.length ? `      <video:tags>${esc(tags.map(flat).join(', '))}</video:tags>` : '',
        `      <video:uploader info="${esc(pageUrl)}">Nasrul Maulana</video:uploader>`,
        '    </video:video>',
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  const videoSitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...videoNodes,
    '</urlset>',
    '',
  ].join('\n');

  await fs.writeFile(path.join(root, 'public/sitemap.xml'), sitemap);
  await fs.writeFile(path.join(root, 'public/video-sitemap.xml'), videoSitemap);

  console.log(`sitemap.xml: ${pages.length} url | video-sitemap.xml: ${videoNodes.length} video`);
  if (skipped.length) {
    console.log(`  dilewati (${skipped.length}): ${skipped.slice(0, 6).join(', ')}${skipped.length > 6 ? ' …' : ''}`);
    console.log('  jalankan `npm run thumbs` dan `npm run durations` untuk menutupnya');
  }
}

main().catch((e) => {
  console.error('generate_sitemaps gagal:', e);
  process.exit(1);
});
