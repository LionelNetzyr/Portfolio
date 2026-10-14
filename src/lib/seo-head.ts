import type { ViewName } from '../types';

/**
 * Pure per-route SEO payload: title, description, canonical, Open Graph and the
 * JSON-LD graph.
 *
 * Deliberately free of DOM and React so one implementation serves both sides:
 * useSeo.ts applies it to the live document, while tools/prerender.mjs and
 * tools/generate_sitemaps.mjs run the exact same logic in Node at build time.
 * Two copies of this logic would silently drift and ship 236 canonicals that
 * disagree with the sitemap.
 */

/** Canonical host. www is redirected to this apex at the Cloudflare edge. */
export const ORIGIN = 'https://nsrl.web.id';
export const PERSON_ID = `${ORIGIN}/#person`;
export const DEFAULT_OG_IMAGE = `${ORIGIN}/assets/hero.png`;

const ITEM_LIST_LIMIT = 24;

/** Mirrors index.html; the in-app updater never narrows this for real pages. */
const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const ROBOTS_NOINDEX = 'noindex, follow';

/** Structural copy on these properties is what Google reads; the visible UI can drift. */
const PERSON = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Nasrul Maulana',
  alternateName: ['Nasrul Maullana', 'lizier', 'Lizier Tools', 'Lizier Motion', 'lionel netzyr'],
  jobTitle: 'Video Editor & Motion Designer',
  description:
    'Video editor & motion designer di Indonesia. Produksi konten harian, video promo, testimoni, dan clipping untuk brand.',
  url: `${ORIGIN}/`,
  image: DEFAULT_OG_IMAGE,
  sameAs: ['https://www.tiktok.com/@lionel_netzyr', 'https://www.tiktok.com/@lizier_', 'https://lizier.pages.dev/'],
  address: { '@type': 'PostalAddress', addressCountry: 'ID' },
  areaServed: [
    { '@type': 'Country', name: 'Indonesia' },
    { '@type': 'Place', name: 'Worldwide' },
  ],
  knowsAbout: [
    'Video Editing',
    'Color Grading',
    'Sound Design',
    'Motion Graphics',
    'After Effects',
    'DaVinci Resolve',
    'CapCut',
    'Alight Motion',
    'TikTok Content',
    'Instagram Reels',
    'Short-form Video',
    'Video Clipping',
    'B-Roll',
  ],
};

export interface SeoWork {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'video' | 'image';
  date?: string;
  year?: string;
  views?: number;
  thumb?: string;
  src?: string;
  jenis?: string;
  campaign?: string;
  performa?: string;
}

export interface SeoProject {
  id: string;
  title: string;
  description?: string;
  works: SeoWork[];
}

export interface SeoService {
  id: string;
  title: string;
  description: string;
}

export interface SeoRoute {
  view: ViewName;
  activeProject?: string;
  projectCategory?: string;
  activeWork?: string;
  activeService?: string;
  activeArticle?: string;
  /** Only for view 'notfound': the path the visitor actually asked for. */
  unknownPath?: string;
}

interface PageCopy {
  label: string;
  heading: string;
}

/** Translation subset buildHead needs, narrowed so callers cannot drift. */
export interface SeoLabels {
  work: { label: string; heading: string };
  servicesPage: { label: string; heading: string };
  journalPage: { label: string };
  aboutPage: { label: string };
  contactPage: { label: string };
  notFound: { title: string; message: string };
}

export interface SeoContent {
  projects: SeoProject[];
  services: SeoService[];
  articles: { id: string; title: string; date?: string }[];
  copy: { pages: Record<'work' | 'services' | 'about' | 'journal' | 'contact', PageCopy> };
  labels: SeoLabels;
  /** key `${projectId}/${workId}` → seconds, from tools/video-durations.mjs */
  durations?: Record<string, { seconds?: number } | undefined>;
  /** key `${projectId}/${workId}` → public .jpg path, from tools/thumbnails.mjs */
  thumbs?: Record<string, string | undefined>;
}

export interface HeadOptions {
  lang: string;
  brandTitle: string;
  baseDescription: string;
}

export interface Head {
  path: string;
  label: string;
  title: string;
  description: string;
  url: string;
  ogType: string;
  ogImage: string;
  lang: string;
  robots: string;
  /** Route exists in the URL space but its subject is not in the data. */
  notFound: boolean;
  jsonLd: unknown;
}

export interface SeoRouteEntry extends SeoRoute {
  path: string;
  priority: number;
  changefreq: string;
  lastmod?: string;
}

const clamp = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

/** "override else translation" — same fallback rule as pick() in usePageCopy. */
const pick = (copyVal: string | undefined, tVal: string) => copyVal || tVal;

/* ------------------------------------------------------------------ paths */

const enc = (s: string) => encodeURIComponent(s);

/** Canonical path per route. Must match buildPath() in src/hooks/useRouting.ts. */
export function routePath(route: SeoRoute): string {
  switch (route.view) {
    case 'home':
      return '/';
    case 'work':
      return '/work';
    case 'project': {
      const base = `/work/${enc(route.activeProject ?? '')}`;
      return route.projectCategory ? `${base}/${enc(route.projectCategory)}` : base;
    }
    case 'case':
      return `/work/video/${enc(route.activeWork ?? '')}`;
    case 'services':
      return '/services';
    case 'service':
      return `/service/${enc(route.activeService ?? '')}`;
    case 'about':
      return '/about';
    case 'journal':
      return '/journal';
    case 'article':
      return `/article/${enc(route.activeArticle ?? '')}`;
    case 'contact':
      return '/contact';
    default:
      return '/';
  }
}

/**
 * Every indexable route, in sitemap order. The prerenderer writes one HTML file
 * per entry, so this list is also the contract that keeps sitemap URLs and real
 * files from drifting apart.
 */
export function listSeoRoutes(content: SeoContent): SeoRouteEntry[] {
  const routes: SeoRouteEntry[] = [
    { view: 'home', path: '/', priority: 1.0, changefreq: 'weekly' },
    { view: 'work', path: '/work', priority: 0.8, changefreq: 'monthly' },
    { view: 'services', path: '/services', priority: 0.8, changefreq: 'monthly' },
  ];

  for (const service of content.services) {
    routes.push({
      view: 'service',
      activeService: service.id,
      path: `/service/${enc(service.id)}`,
      priority: 0.7,
      changefreq: 'monthly',
    });
  }
  for (const p of ['/about', '/journal', '/contact']) {
    routes.push({ view: p.slice(1) as ViewName, path: p, priority: 0.5, changefreq: 'yearly' });
  }

  for (const project of content.projects) {
    const dates = project.works.map((w) => w.date).filter(Boolean).sort();
    routes.push({
      view: 'project',
      activeProject: project.id,
      path: `/work/${enc(project.id)}`,
      priority: 0.9,
      changefreq: 'monthly',
      lastmod: dates[dates.length - 1],
    });

    const cats = [...new Set(project.works.map((w) => w.category).filter(Boolean))];
    for (const cat of cats) {
      const catDates = project.works.filter((w) => w.category === cat).map((w) => w.date).filter(Boolean).sort();
      routes.push({
        view: 'project',
        activeProject: project.id,
        projectCategory: cat,
        path: `/work/${enc(project.id)}/${enc(cat)}`,
        priority: 0.7,
        changefreq: 'monthly',
        lastmod: catDates[catDates.length - 1],
      });
    }

    for (const work of project.works) {
      routes.push({
        view: 'case',
        activeWork: work.id,
        path: `/work/video/${enc(work.id)}`,
        priority: 0.6,
        changefreq: 'yearly',
        lastmod: work.date || undefined,
      });
    }
  }

  for (const article of content.articles) {
    routes.push({
      view: 'article',
      activeArticle: article.id,
      path: `/article/${enc(article.id)}`,
      priority: 0.5,
      changefreq: 'yearly',
      lastmod: article.date || undefined,
    });
  }

  return routes;
}

/* ----------------------------------------------------------------- schema */

function breadcrumbNode(trail: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${ORIGIN}${item.url}`,
    })),
  };
}

function itemListNode(name: string, url: string, works: SeoWork[]) {
  return {
    '@type': 'ItemList',
    name,
    url: `${ORIGIN}${url}`,
    numberOfItems: works.length,
    itemListElement: works.slice(0, ITEM_LIST_LIMIT).map((w, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: w.title,
      url: `${ORIGIN}/work/video/${enc(w.id)}`,
    })),
  };
}

export function videoNode(
  work: SeoWork,
  projectId: string,
  pageUrl: string,
  lang: string,
  content: SeoContent,
) {
  const key = `${projectId}/${work.id}`;
  const seconds = content.durations?.[key]?.seconds;
  const thumb = content.thumbs?.[key];
  if (!work.src || !seconds || !thumb) return null;
  return {
    '@type': 'VideoObject',
    '@id': `${pageUrl}#video`,
    name: clamp(work.title, 100),
    description: clamp(work.description || work.title, 4000),
    thumbnailUrl: [`${ORIGIN}/${thumb}`],
    uploadDate: work.date || (work.year ? `${work.year}-12-31` : undefined),
    duration: `PT${seconds}S`,
    contentUrl: `${ORIGIN}${work.src}`,
    embedUrl: pageUrl,
    url: pageUrl,
    inLanguage: lang,
    isFamilyFriendly: true,
    creator: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  };
}

/** Design works are still assets in their own right — ImageObject is what Google Images reads. */
export function imageNode(work: SeoWork, pageUrl: string, lang: string) {
  if (work.type !== 'image' || !work.src) return null;
  return {
    '@type': 'ImageObject',
    '@id': `${pageUrl}#image`,
    name: clamp(work.title || work.category, 100),
    description: clamp(work.description || work.title, 4000),
    contentUrl: `${ORIGIN}${work.src}`,
    url: pageUrl,
    inLanguage: lang,
    creditText: 'Nasrul Maulana',
    creator: { '@id': PERSON_ID },
  };
}

/* ------------------------------------------------------------------- head */

export function buildHead(route: SeoRoute, content: SeoContent, opts: HeadOptions): Head {
  const { lang, brandTitle, baseDescription } = opts;
  const { labels: t, copy } = content;

  const resolvedWorkId = /^\d+$/.test(route.activeWork ?? '') ? `au-${route.activeWork}` : route.activeWork ?? '';
  const project = content.projects.find((p) => p.id === route.activeProject);
  const work = content.projects.flatMap((p) => p.works).find((w) => w.id === resolvedWorkId);
  // A case URL like /work/video/au-1 carries no project id, so deep links —
  // exactly how Google follows the sitemap — would otherwise lose VideoObject.
  const owner =
    project ??
    (work ? content.projects.find((p) => p.works.some((w) => w.id === resolvedWorkId)) : undefined);
  const service = content.services.find((s) => s.id === route.activeService);

  const workLabel = pick(copy.pages.work.label, t.work.label);
  const workHeading = pick(copy.pages.work.heading, t.work.heading);
  const servicesLabel = pick(copy.pages.services.label, t.servicesPage.label);
  const servicesHeading = pick(copy.pages.services.heading, t.servicesPage.heading);
  const journalLabel = pick(copy.pages.journal.label, t.journalPage.label);
  const aboutLabel = pick(copy.pages.about.label, t.aboutPage.label);
  const contactLabel = pick(copy.pages.contact.label, t.contactPage.label);

  const path = routePath(route);
  const trail: { name: string; url: string }[] = [];
  const graph: Record<string, unknown>[] = [];

  let label = '';
  let description = baseDescription;
  let ogType = 'website';
  let ogImage = DEFAULT_OG_IMAGE;
  let notFound = false;

  switch (route.view) {
    case 'work':
      label = workLabel;
      description = workHeading || baseDescription;
      trail.push({ name: workLabel, url: '/work' });
      graph.push(itemListNode(workLabel, '/work', content.projects.flatMap((p) => p.works)));
      break;
    case 'project': {
      const cat = route.projectCategory;
      label = [project?.title, cat].filter(Boolean).join(' — ') || workLabel;
      description = project?.description || baseDescription;
      const scope = (
        cat ? (project?.works ?? []).filter((w) => w.category === cat) : (project?.works ?? [])
      ) as SeoWork[];
      trail.push({ name: workLabel, url: '/work' }, { name: project?.title ?? '', url: `/work/${enc(route.activeProject ?? '')}` });
      if (cat) trail.push({ name: cat, url: path });
      notFound = !project || (!!cat && scope.length === 0);
      graph.push({
        '@type': 'CollectionPage',
        name: label,
        description: clamp(description, 4000),
        url: `${ORIGIN}${path}`,
        inLanguage: lang,
        mainEntity: itemListNode(label, path, scope),
      });
      break;
    }
    case 'case': {
      label = work?.title || workLabel;
      description = work?.description || baseDescription;
      ogType = work?.src ? 'video.other' : 'website';
      trail.push({ name: workLabel, url: '/work' });
      if (owner) trail.push({ name: owner.title, url: `/work/${enc(owner.id)}` });
      trail.push({ name: work?.title ?? '', url: path });
      notFound = !work;
      if (work) {
        const video = videoNode(work, owner?.id ?? '', `${ORIGIN}${path}`, lang, content);
        const image = imageNode(work, `${ORIGIN}${path}`, lang);
        if (video) graph.push(video);
        if (image) graph.push(image);
        // Social scrapers reject .webp, so share the sitemap-ready .jpg instead.
        const shareThumb = content.thumbs?.[`${owner?.id ?? ''}/${work.id}`] ?? (work.thumb?.endsWith('.jpg') ? work.thumb : '');
        ogImage = video
          ? shareThumb
            ? `${ORIGIN}/${shareThumb}`
            : DEFAULT_OG_IMAGE
          : work.src && work.type === 'image'
            ? `${ORIGIN}${work.src}`
            : shareThumb
              ? `${ORIGIN}/${shareThumb}`
              : DEFAULT_OG_IMAGE;
      }
      break;
    }
    case 'services':
      label = servicesLabel;
      description = servicesHeading || baseDescription;
      trail.push({ name: servicesLabel, url: '/services' });
      graph.push(
        itemListNode(
          servicesLabel,
          '/services',
          content.services.map((s) => ({ ...s, category: '', type: 'video' as const })) as unknown as SeoWork[],
        ),
      );
      break;
    case 'service':
      label = service?.title || servicesLabel;
      description = service?.description || baseDescription;
      notFound = !service;
      trail.push({ name: servicesLabel, url: '/services' }, { name: label, url: path });
      graph.push({
        '@type': 'Service',
        name: label,
        description: clamp(description, 4000),
        serviceType: label,
        url: `${ORIGIN}${path}`,
        inLanguage: lang,
        provider: { '@id': PERSON_ID },
        areaServed: PERSON.areaServed,
      });
      break;
    case 'about':
      label = aboutLabel;
      trail.push({ name: aboutLabel, url: '/about' });
      graph.push({
        '@type': 'AboutPage',
        name: label,
        url: `${ORIGIN}${path}`,
        inLanguage: lang,
        mainEntity: { '@id': PERSON_ID },
      });
      break;
    case 'journal':
      label = journalLabel;
      trail.push({ name: journalLabel, url: '/journal' });
      break;
    case 'contact':
      label = contactLabel;
      trail.push({ name: contactLabel, url: '/contact' });
      graph.push({
        '@type': 'ContactPage',
        name: label,
        url: `${ORIGIN}${path}`,
        inLanguage: lang,
        mainEntity: PERSON,
      });
      break;
    case 'article': {
      const article = content.articles.find((a) => a.id === route.activeArticle);
      label = article?.title || journalLabel;
      notFound = !article;
      trail.push({ name: journalLabel, url: '/journal' }, { name: label, url: path });
      break;
    }
    case 'notfound':
      label = t.notFound.title;
      description = t.notFound.message;
      notFound = true;
      break;
    default:
      label = '';
  }

  if (!label && route.view === 'home') {
    graph.push(itemListNode(brandTitle, '/', content.projects.flatMap((p) => p.works)));
  }

  const url = `${ORIGIN}${route.view === 'notfound' ? route.unknownPath || path : path}`;
  const pageName = label || brandTitle;

  return {
    path,
    label,
    title: label ? `${label} — ${brandTitle}` : brandTitle,
    description: clamp(description, 200),
    url,
    ogType,
    ogImage,
    lang,
    robots: notFound ? ROBOTS_NOINDEX : ROBOTS_INDEX,
    notFound,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        PERSON,
        {
          '@type': 'WebPage',
          '@id': `${url}#page`,
          name: pageName,
          description: clamp(description, 4000),
          url,
          inLanguage: lang,
          isPartOf: { '@id': `${ORIGIN}/#website` },
          about: { '@id': PERSON_ID },
          breadcrumb: trail.length > 1 ? { '@id': `${url}#breadcrumb` } : undefined,
        },
        {
          '@type': 'WebSite',
          '@id': `${ORIGIN}/#website`,
          url: `${ORIGIN}/`,
          name: brandTitle,
          inLanguage: lang,
          publisher: { '@id': PERSON_ID },
        },
        ...(trail.length > 1 ? [breadcrumbNode(trail)] : []),
        ...graph,
      ],
    },
  };
}
