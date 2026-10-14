/**
 * Write one static HTML file per route, plus a real 404 page.
 *
 * Why: without a top-level 404.html, Cloudflare Pages assumes every project is an
 * SPA and answers *any* path with index.html and HTTP 200. That is the soft-404
 * pattern — Google indexes thousands of junk URLs for one real page. With real
 * files per route we also stop depending on the client-side head injection, so
 * link previews and crawlers that do not run JS still see the right data.
 *
 * Files are written as <path>.html because Pages serves those extension-less
 * (`/work/video/au-1` → work/video/au-1.html) with no redirect hop, whereas a
 * folder index.html would 308 to a trailing slash. Category and work names need
 * percent-encoding, and Pages is not documented to decode before matching, so
 * both spellings are written when they differ.
 *
 * Runs after `vite build` (see the postbuild script). The head payload comes from
 * src/lib/seo-head.ts, the same module useSeo.ts runs in the browser.
 *
 * Usage: node tools/prerender.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadSeo } from './seo-node.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

/** Only these directories can hold prerendered routes; assets live elsewhere. */
const ROUTE_DIRS = ['work', 'service', 'article'];
const ROUTE_FILES = ['about.html', 'contact.html', 'journal.html', 'services.html', 'work.html'];

const escText = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escAttr = (s) => escText(s).replace(/"/g, '&quot;');

/** Replace a <meta> tag matched by attribute, or insert it just before </head>. */
function setMeta(html, attr, key, content, extraAttrs = '') {
  const re = new RegExp(`<meta\\s[^>]*${attr}="${key}"[^>]*>`, 'i');
  if (!content) return html.replace(re, '');
  const tag = `<meta ${attr}="${key}" content="${escAttr(content)}"${extraAttrs} />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

function setCanonical(html, url) {
  const re = /<link\s+rel="canonical"[^>]*>/i;
  const tag = `<link rel="canonical" href="${escAttr(url)}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

function setJsonLd(html, graph) {
  const re = /<script id="nsrl-jsonld"[^>]*>[\s\S]*?<\/script>/i;
  const tag = `<script id="nsrl-jsonld" type="application/ld+json">${JSON.stringify(graph)}</script>`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

/** Crawlable fallback for readers without JS: heading, copy and real links. */
function noscriptBlock(head, links) {
  const items = links.map(([href, text]) => `<li><a href="${escAttr(href)}">${escText(text)}</a></li>`).join('');
  return [
    '<noscript>',
    '  <div style="max-width:70ch;margin:0 auto;padding:64px 24px;font-family:system-ui,sans-serif">',
    `    <h1>${escText(head.title)}</h1>`,
    `    <p>${escText(head.description)}</p>`,
    `    <ul>${items}</ul>`,
    '  </div>',
    '</noscript>',
  ].join('\n');
}

const NAV = [
  ['/', 'Beranda'],
  ['/work', 'Project'],
  ['/services', 'Layanan'],
  ['/about', 'Tentang'],
  ['/contact', 'Kontak'],
];

async function writeHtml(relPath, html) {
  const file = path.join(dist, relPath);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
}

/** `/work/video/au-1` → work/video/au-1.html */
const relFileFor = (routePath) => (routePath === '/' ? 'index.html' : `${routePath.replace(/^\//, '')}.html`);

function applyHead(shell, head, links, shellOgImage) {
  let html = shell.replace(/<title>[\s\S]*?<\/title>/, `<title>${escText(head.title)}</title>`);
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${escAttr(head.lang)}">`);
  html = setCanonical(html, head.url);
  html = setMeta(html, 'name', 'description', head.description);
  html = setMeta(html, 'name', 'robots', head.robots);
  html = setMeta(html, 'property', 'og:type', head.ogType);
  html = setMeta(html, 'property', 'og:url', head.url);
  html = setMeta(html, 'property', 'og:title', head.title);
  html = setMeta(html, 'property', 'og:description', head.description);
  html = setMeta(html, 'property', 'og:locale', head.lang === 'id' ? 'id_ID' : 'en_US');
  html = setMeta(html, 'property', 'og:image', head.ogImage);
  // Width/height only describe the hero image; drop them rather than lie about a thumb.
  if (head.ogImage !== shellOgImage) {
    html = setMeta(html, 'property', 'og:image:width', '');
    html = setMeta(html, 'property', 'og:image:height', '');
  }
  html = setMeta(html, 'property', 'og:image:alt', head.title);
  html = setMeta(html, 'name', 'twitter:url', head.url);
  html = setMeta(html, 'name', 'twitter:title', head.title);
  html = setMeta(html, 'name', 'twitter:description', head.description);
  html = setMeta(html, 'name', 'twitter:image', head.ogImage);
  html = setJsonLd(html, head.jsonLd);
  return html.replace('</body>', `${noscriptBlock(head, links)}\n</body>`);
}

async function main() {
  const { content, buildHead, listSeoRoutes } = await loadSeo(root);

  // The shell must come from dist (it carries the hashed asset filenames), but
  // it may already be a prerendered file if this script ran again — strip what
  // we inject so re-runs stay idempotent instead of nesting <noscript> blocks.
  const shell = (
    await fs.readFile(path.join(dist, 'index.html'), 'utf8')
  )
    .replace(/<noscript>[\s\S]*?<\/noscript>/g, '')
    .replace(/<script id="nsrl-jsonld"[^>]*>[\s\S]*?<\/script>/g, '');

  // Brand title and description are read from the source index.html: it holds
  // the unescaped text, while dist/index.html is already HTML-escaped once.
  const source = await fs.readFile(path.join(root, 'index.html'), 'utf8');
  const brandTitle = source.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const baseDescription = source.match(/name="description" content="([^"]*)"/)?.[1] ?? '';
  if (!brandTitle || !baseDescription) throw new Error('index.html kehilangan <title> atau meta description');
  const opts = { lang: 'id', brandTitle, baseDescription };
  const shellOgImage = shell.match(/og:image" content="([^"]+)"/)?.[1] ?? '';

  // Stale routes from an earlier build would keep answering 200 after removal.
  for (const dir of ROUTE_DIRS) await fs.rm(path.join(dist, dir), { recursive: true, force: true });
  for (const file of ROUTE_FILES) await fs.rm(path.join(dist, file), { force: true });

  const routes = listSeoRoutes(content);
  let written = 0;
  for (const route of routes) {
    const head = buildHead(route, content, opts);
    const links = [...NAV];
    if (route.view === 'case') {
      const owner = content.projects.find((p) => p.works.some((w) => w.id === route.activeWork));
      if (owner) links.unshift([`/work/${encodeURIComponent(owner.id)}`, owner.title]);
    } else if (route.view === 'project') {
      links.unshift(['/work', 'Project']);
    }
    const html = applyHead(shell, head, links, shellOgImage);

    await writeHtml(relFileFor(route.path), html);
    written += 1;

    // Percent-encoded names also get a decoded alias; Pages may match either.
    let decoded = route.path;
    try {
      decoded = decodeURIComponent(route.path);
    } catch {
      /* malformed escape: the encoded file is all we can write */
    }
    if (decoded !== route.path) {
      // The decoded spelling is a safety net for Pages' lookup order, not a
      // second page: keep it out of the index so only the canonical URL ranks.
      const alias = applyHead(shell, { ...head, robots: 'noindex, follow' }, links, shellOgImage);
      await writeHtml(relFileFor(decoded), alias);
    }
  }

  // 404: same shell, noindex, and the SPA boots into its own not-found view.
  const notFound = buildHead({ view: 'notfound', unknownPath: '/404.html' }, content, opts);
  await writeHtml('404.html', applyHead(shell, notFound, NAV, shellOgImage));

  console.log(`prerender: ${written} route HTML + 404.html (dari ${routes.length} route terdaftar)`);
}

main().catch((e) => {
  console.error('prerender gagal:', e);
  process.exit(1);
});
