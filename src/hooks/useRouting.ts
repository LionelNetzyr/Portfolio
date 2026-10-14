import { useCallback, useEffect, useRef, useState } from 'react';
import type { ViewName } from '../types';
import { useNavigation } from './useNavigation';

interface RouteState {
  view: ViewName;
  activeProject?: string;
  projectCategory?: string;
  activeWork?: string;
  activeService?: string;
  activeArticle?: string;
  /** Path the visitor asked for when it matches no route, kept for the 404 head. */
  unknownPath?: string;
}

function decode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * Parse a pathname into a RouteState.
 * Also accepts legacy hash-style paths via the hash-redirect in init.
 *
 * Canonical paths:
 *   /                          → home
 *   /work                      → work (project list)
 *   /work/:projectId[/:cat]    → project
 *   /work/video/:workId        → case
 *   /services                  → services
 *   /service/:id               → service
 *   /about                     → about
 *   /journal                   → journal
 *   /article/:id               → article
 *   /contact                   → contact
 *
 * Backward-compat aliases (old hash links):
 *   /project/:id[/:cat]        → project
 *   /case/:id                  → case
 *
 * Returns null for anything outside that list. The caller turns that into the
 * 'notfound' route instead of home: silently serving the homepage under a
 * stranger's URL is the soft-404 pattern Google penalises.
 */
function parsePath(pathname: string): RouteState | null {
  const raw = pathname.replace(/^\/+/, '');
  if (!raw) return { view: 'home' };

  const parts = raw.split('/').filter(Boolean);
  const [head, a, b] = parts;

  switch (head) {
    case 'work':
    case 'project':
      if (parts.length === 1) return { view: 'work' };
      if (!a) return null;
      if (a === 'video') {
        if (!b || parts.length > 3) return null;
        return { view: 'case', activeWork: decode(b) };
      }
      return {
        view: 'project',
        activeProject: decode(a),
        projectCategory: b ? decode(b) : '',
      };
    case 'case':
      return a ? { view: 'case', activeWork: decode(a) } : null;
    case 'services':
      return parts.length === 1 ? { view: 'services' } : null;
    case 'service':
      return a ? { view: 'service', activeService: decode(a) } : parts.length === 1 ? { view: 'services' } : null;
    case 'about':
      return parts.length === 1 ? { view: 'about' } : null;
    case 'journal':
      return parts.length === 1 ? { view: 'journal' } : null;
    case 'article':
      return a
        ? { view: 'article', activeArticle: decode(a) }
        : parts.length === 1
          ? { view: 'journal' }
          : null;
    case 'contact':
      return parts.length === 1 ? { view: 'contact' } : null;
    default:
      return null;
  }
}

function buildPath(route: RouteState): string {
  const enc = (s: string) => encodeURIComponent(s);
  switch (route.view) {
    case 'home':
      return '/';
    case 'work':
      return '/work';
    case 'project': {
      const base = `/work/${enc(route.activeProject || '')}`;
      return route.projectCategory ? `${base}/${enc(route.projectCategory)}` : base;
    }
    case 'case':
      return `/work/video/${enc(route.activeWork || '')}`;
    case 'services':
      return '/services';
    case 'service':
      return `/service/${enc(route.activeService || '')}`;
    case 'about':
      return '/about';
    case 'journal':
      return '/journal';
    case 'article':
      return `/article/${enc(route.activeArticle || '')}`;
    case 'contact':
      return '/contact';
    case 'notfound':
      return route.unknownPath || '/';
    default:
      return '/';
  }
}

/**
 * History API routing hook.
 *
 * On init, if the URL has a legacy hash (e.g. `/#/work`), it redirects
 * to the clean path (`/work`) via `history.replaceState`.
 */
export function useRouting(closeMenu: () => void, getTitle?: (id: string) => string) {
  const { currentView, transitionTo, showView } = useNavigation();

  const getTitleRef = useRef(getTitle);
  getTitleRef.current = getTitle;

  const [activeProject, setActiveProject] = useState('');
  const [projectCategory, setProjectCategory] = useState('');
  const [activeWork, setActiveWork] = useState('');
  const [activeService, setActiveService] = useState('');
  const [activeArticle, setActiveArticle] = useState('');
  const [unknownPath, setUnknownPath] = useState('');

  // destination brand name, shown inside the panel - only when entering a project from outside (not on subcategory click)
  const titleFor = useCallback(
    (route: RouteState) => {
      if (
        route.view === 'project' &&
        route.activeProject &&
        getTitleRef.current &&
        !route.projectCategory &&
        route.activeProject !== activeProject
      ) {
        return getTitleRef.current(route.activeProject);
      }
      return undefined;
    },
    [activeProject]
  );

  const applyState = useCallback(
    (route: RouteState) => {
      setActiveProject(route.activeProject ?? '');
      setProjectCategory(route.projectCategory ?? '');
      setActiveWork(route.activeWork ?? '');
      setActiveService(route.activeService ?? '');
      setActiveArticle(route.activeArticle ?? '');
      setUnknownPath(route.unknownPath ?? '');
      showView(route.view);
      setTimeout(() => {
        const el = document.getElementById(`view-${route.view}`);
        if (el) el.classList.add('view-active');
        window.dispatchEvent(new Event('scroll'));
      }, 60);
    },
    [showView]
  );

  useEffect(() => {
    // Legacy hash redirect: if URL has a hash like #/work, redirect to /work
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const hashRoute = parsePath(hash.replace(/^#/, ''));
      if (hashRoute) {
        const cleanPath = buildPath(hashRoute);
        window.history.replaceState(null, '', cleanPath);
        applyState(hashRoute);
        return;
      }
    }

    // Normal init from pathname
    const route = parsePath(window.location.pathname);
    if (route) {
      applyState(route);
      window.history.replaceState(null, '', buildPath(route));
    } else {
      // Keep the requested URL: rewriting it to "/" would hide the 404 from the
      // visitor and hand Google a 200 for a page that does not exist.
      applyState({ view: 'notfound', unknownPath: window.location.pathname });
    }
  }, [applyState]);

  useEffect(() => {
    const onPop = () => {
      closeMenu();
      const route = parsePath(window.location.pathname) ?? { view: 'notfound' as const, unknownPath: window.location.pathname };
      transitionTo(() => applyState(route), { title: titleFor(route) });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [applyState, transitionTo, closeMenu, titleFor]);

  const go = useCallback(
    (route: RouteState) => {
      closeMenu();
      const path = buildPath(route);
      if (path === window.location.pathname) return;
      window.history.pushState(null, '', path);
      transitionTo(() => applyState(route), { title: titleFor(route) });
    },
    [applyState, transitionTo, closeMenu, titleFor]
  );

  const goBack = useCallback(() => {
    closeMenu();
    window.history.back();
  }, [closeMenu]);

  return {
    currentView,
    activeProject,
    projectCategory,
    activeWork,
    activeService,
    activeArticle,
    unknownPath,
    go,
    goBack,
  };
}
