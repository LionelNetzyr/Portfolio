import { useCallback, useEffect, useState } from 'react';

import { LanguageProvider, useLang } from './i18n/LanguageContext';
import type { NavView } from './types';

import Navbar from './components/layout/Navbar';
import MobileMenu from './components/layout/MobileMenu';
import Preloader from './components/layout/Preloader';
import PageCurtain from './components/layout/PageCurtain';
import Hero from './components/home/Hero';
import HeroImg from './components/home/HeroImg';
import Intro from './components/home/Intro';
import Services from './components/home/Services';
import About from './components/home/About';
import Projects from './components/home/Projects';
import Journal from './components/home/Journal';
import Footer from './components/layout/Footer';
import ProjectList from './components/pages/ProjectList';
import ProjectContent from './components/pages/ProjectContent';
import ProjectDetail from './components/detail/ProjectDetail';
import ServiceDetail from './components/detail/ServiceDetail';
import JournalDetail from './components/detail/JournalDetail';
import AboutPage from './components/pages/AboutPage';
import ServicesPage from './components/pages/ServicesPage';
import JournalPage from './components/pages/JournalPage';
import ContactPage from './components/pages/ContactPage';
import IntroTyped from './components/layout/IntroTyped';
import FooterFader from './components/layout/FooterFader';
import { PortfolioProvider, usePortfolio } from './store/PortfolioContext';
import NotFoundView from './components/common/NotFoundView';
import { INTRO_SEEN_KEY, usePreloader } from './hooks/usePreloader';
import { useMenu } from './hooks/useMenu';
import { useRouting } from './hooks/useRouting';
import { useSeo } from './hooks/useSeo';
import { useScrollReveal } from './hooks/useScrollReveal';
import { usePlParallax } from './hooks/usePlParallax';
import { useFoldoutInteractions } from './components/editing/FoldCTA';

function AppContent() {
  const { menuOpen, toggleMenu, closeMenu } = useMenu();
  const { data, setEditing } = usePortfolio();
  const { t } = useLang();
  const { currentView, activeProject, projectCategory, activeWork, activeService, activeArticle, unknownPath, go, goBack } =
    useRouting(
      closeMenu,
      useCallback((id: string) => data.projects.find((p) => p.id === id)?.title ?? '', [data])
    );

  const [allowIntro] = useState(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1') return false;
      const path = window.location.pathname;
      return path === '/' || path === '/home';
    } catch {
      return false;
    }
  });

  useScrollReveal(currentView);
  usePlParallax(currentView);
  useSeo({
    view: currentView,
    activeProject,
    projectCategory,
    activeWork,
    activeService,
    activeArticle,
    unknownPath,
  });
  useFoldoutInteractions();
  usePreloader();

  // one-time cleanup: report/bug-note feature removed, drop its stored data
  useEffect(() => {
    try {
      window.localStorage.removeItem('nsrl.reports.v1');
    } catch {
      /* ignore */
    }
  }, []);

  // enable edit mode via ?edit=1 (no public UI toggle by design).
  // Read during render: the router's init effect replaces the URL (dropping
  // the query) before effects run, so reading here is the only reliable spot.
  //
  // Disabled in production builds: edit mode only mutates client-side state, but
  // leaving it reachable on the live site lets anyone toggle content editing and
  // is a needless surface. Vite statically replaces import.meta.env.DEV, so the
  // whole block is tree-shaken out of the production bundle.
  let editRequested = false;
  if (import.meta.env.DEV) {
    try {
      editRequested = new URLSearchParams(window.location.search).get('edit') === '1';
    } catch {
      /* ignore */
    }
  }
  useEffect(() => {
    if (editRequested) setEditing(true);
  }, [setEditing]);

  const handleNav = useCallback((target: NavView) => go({ view: target }), [go]);

  const handleBackToHome = useCallback(() => {
    if (currentView === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    go({ view: 'home' });
  }, [currentView, go]);

  const openWork = useCallback((id: string) => go({ view: 'case', activeWork: id }), [go]);

  const openProject = useCallback((id: string) => go({ view: 'project', activeProject: id }), [go]);

  const selectProjectCategory = useCallback(
    (cat: string) => {
      if (cat === projectCategory) return;
      go({ view: 'project', activeProject, projectCategory: cat });
    },
    [go, projectCategory, activeProject]
  );

  const openService = useCallback((id: string) => go({ view: 'service', activeService: id }), [go]);

  const openArticle = useCallback((id: string) => go({ view: 'article', activeArticle: id }), [go]);

  const handleAnchorClick = useCallback(
    (target: string) => {
      if (currentView === 'home') {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [currentView]
  );

  const handleNavPreviews = useCallback(
    (target: 'about' | 'services') => {
      handleAnchorClick(target === 'about' ? '#about' : '#services');
    },
    [handleAnchorClick]
  );

  const handleToTop = useCallback(() => {
    if (currentView !== 'home') {
      go({ view: 'home' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentView, go]);

  const homeClass = currentView === 'home' ? 'view-active' : '';

  return (
    <>
      {allowIntro && <Preloader />}
      <PageCurtain />
      <MobileMenu onNav={handleNav} />
      <Navbar onToggleMenu={toggleMenu} onNav={handleNav} onLogoClick={handleBackToHome} menuOpen={menuOpen} />

      <main>
        {currentView === 'home' && (
          <div id="view-home" className={homeClass}>
            <Hero onAnchorClick={handleAnchorClick} />
            <HeroImg onWorkClick={(id) => (id ? openProject(id) : handleNav('work'))} />
            <Intro />
            <Projects onViewAll={() => handleNav('work')} onOpenProject={openProject} />
            <Services onAnchorClick={handleAnchorClick} onViewAll={() => handleNav('services')} />
            <About onNavPreviews={handleNavPreviews} />
            <Journal onViewAll={() => handleNav('journal')} onOpenArticle={openArticle} />
          </div>
        )}

        {currentView === 'work' && (
          <div id="view-work">
            <ProjectList onOpenProject={openProject} onNav={handleNav} />
          </div>
        )}

        {currentView === 'project' && (
          <div id="view-project">
            <ProjectContent
              projectId={activeProject}
              projectCategory={projectCategory}
              onSelectCategory={selectProjectCategory}
              onBack={goBack}
              onOpenWork={openWork}
              onNavContact={() => handleNav('contact')}
            />
          </div>
        )}

        {currentView === 'case' && (
          <div id="view-case">
            <ProjectDetail workId={activeWork} onOpenWork={openWork} onOpenProject={openProject} onBack={goBack} onNavContact={() => handleNav('contact')} />
          </div>
        )}

        {currentView === 'services' && (
          <div id="view-services">
            <ServicesPage onHomeClick={handleBackToHome} onOpenService={openService} onNav={handleNav} />
          </div>
        )}

        {currentView === 'service' && (
          <div id="view-service">
            <ServiceDetail
              serviceId={activeService}
              onBack={goBack}
              onNavContact={() => handleNav('contact')}
            />
          </div>
        )}

        {currentView === 'about' && (
          <div id="view-about">
            <AboutPage onHomeClick={handleBackToHome} onNav={handleNav} />
          </div>
        )}

        {currentView === 'journal' && (
          <div id="view-journal">
            <JournalPage onHomeClick={handleBackToHome} onOpenArticle={openArticle} onNav={handleNav} />
          </div>
        )}

        {currentView === 'article' && (
          <div id="view-article">
            <JournalDetail
              articleId={activeArticle}
              onBack={goBack}
              onNavContact={() => handleNav('contact')}
            />
          </div>
        )}

        {currentView === 'contact' && (
          <div id="view-contact">
            <ContactPage onHomeClick={handleBackToHome} />
          </div>
        )}

        {currentView === 'notfound' && (
          <div id="view-notfound" className="view-active">
            <NotFoundView
              back={t.notFound.back}
              code={t.notFound.title}
              note={t.notFound.message}
              onBack={handleBackToHome}
            />
          </div>
        )}
      </main>

      <Footer onToTop={handleToTop} onNav={handleNav} />
      <IntroTyped />
      <FooterFader />
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <PortfolioProvider>
        <AppContent />
      </PortfolioProvider>
    </LanguageProvider>
  );
}