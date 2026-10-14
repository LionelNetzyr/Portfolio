import { useEffect } from 'react';
import { useLang } from '../i18n/LanguageContext';
import { usePortfolio } from '../store/PortfolioContext';
import durations from '../data/video-durations.json';
import thumbManifest from '../data/thumb-manifest.json';
import { buildHead, type SeoRoute } from '../lib/seo-head';
import type { ViewName } from '../types';

/**
 * Per-route SEO surface: document.title, canonical link, Open Graph / Twitter
 * URLs, robots directives and one JSON-LD graph.
 *
 * The payload itself is built by src/lib/seo-head.ts, which is pure so the
 * build-time prerenderer can produce the same head for all 236 routes as static
 * HTML. This hook only writes that payload into the live document.
 */

/** Single source of truth stays index.html — the prerenderer reads it from there. */
const BRAND_TITLE = document.title;
const BASE_DESCRIPTION = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? '';

const DURATIONS = durations as Record<string, { src?: string; seconds?: number } | undefined>;
const THUMBS = thumbManifest as Record<string, string | undefined>;

interface Route extends SeoRoute {
  view: ViewName;
}

/* ------------------------------------------------------------------ DOM */

function upsertMeta(attr: 'property' | 'name', key: string, content: string) {
  if (!content) return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(graph: unknown) {
  let el = document.getElementById('nsrl-jsonld') as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.id = 'nsrl-jsonld';
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(graph);
}

/* ----------------------------------------------------------------- hook */

export function useSeo({
  view,
  activeProject,
  projectCategory,
  activeWork,
  activeService,
  activeArticle,
  unknownPath,
}: Route) {
  const { lang, t } = useLang();
  const { data } = usePortfolio();

  useEffect(() => {
    const head = buildHead(
      { view, activeProject, projectCategory, activeWork, activeService, activeArticle, unknownPath },
      {
        projects: data.projects,
        services: data.services,
        articles: data.articles,
        copy: data.copy,
        labels: t,
        durations: DURATIONS,
        thumbs: THUMBS,
      },
      { lang, brandTitle: BRAND_TITLE, baseDescription: BASE_DESCRIPTION },
    );

    document.title = head.title;
    document.documentElement.lang = head.lang;

    upsertLink('canonical', head.url);
    upsertMeta('name', 'robots', head.robots);
    upsertMeta('property', 'og:type', head.ogType);
    upsertMeta('property', 'og:url', head.url);
    upsertMeta('property', 'og:title', head.title);
    upsertMeta('property', 'og:description', head.description);
    upsertMeta('property', 'og:locale', head.lang === 'id' ? 'id_ID' : 'en_US');
    upsertMeta('property', 'og:image', head.ogImage);
    upsertMeta('name', 'twitter:url', head.url);
    upsertMeta('name', 'twitter:title', head.title);
    upsertMeta('name', 'twitter:description', head.description);
    upsertMeta('name', 'twitter:image', head.ogImage);
    upsertMeta('name', 'description', head.description);

    upsertJsonLd(head.jsonLd);
  }, [
    view,
    activeProject,
    projectCategory,
    activeWork,
    activeService,
    activeArticle,
    unknownPath,
    data,
    t,
    lang,
  ]);
}
