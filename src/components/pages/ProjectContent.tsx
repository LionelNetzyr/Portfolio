import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import PageHeader from './PageHeader';
import { TextField } from '../editing/EditFields';
import { Btn } from '../editing/Buttons';
import FoldCTA from '../editing/FoldCTA';
import type { PortfolioWork } from '../../data/portfolio';
import NotFoundView from '../common/NotFoundView';
import WlAddBar from '../common/WlAddBar';
import { WlPlaceholder } from '../common/WlMedia';
import CategoryFeed from './CategoryFeed';
import ProjectFlagships from './ProjectFlagships';
import ProjectHero from './ProjectHero';
import ProjectEditorial from './ProjectEditorial';
import ProjectShowcase from './ProjectShowcase';
import PageCta from '../common/PageCta';
import { preventNav } from '../../utils/events';
import { projectCategories } from '../../utils/projectCategories';

interface ProjectContentProps {
  projectId: string;
  projectCategory: string;
  onSelectCategory: (cat: string) => void;
  onBack: () => void;
  onOpenWork: (id: string) => void;
  onNavContact: () => void;
}

interface WorkCardProps {
  work: PortfolioWork;
  projectId: string;
  index: number;
  onOpen: () => void;
  editing: boolean;
  updateProjectWork: (projectId: string, workId: string, patch: Partial<PortfolioWork>) => void;
  removeProjectWork: (projectId: string, workId: string) => void;
}

function WorkCard({ work, projectId, index, onOpen, editing, updateProjectWork, removeProjectWork }: WorkCardProps) {
  const { t } = useLang();

  if (editing) {
    return (
      <div className="wl-fields">
        <TextField label={t.portfolio.workTitleLabel} value={work.title} onChange={(v) => updateProjectWork(projectId, work.id, { title: v })} placeholder={t.portfolio.workTitleLabel} />
        <TextField label={t.portfolio.workCategoryLabel} value={work.category} onChange={(v) => updateProjectWork(projectId, work.id, { category: v })} placeholder={t.portfolio.workCategoryLabel} />
        <TextField label={t.portfolio.workThumbLabel} value={work.thumb ?? ''} onChange={(v) => updateProjectWork(projectId, work.id, { thumb: v })} placeholder={t.portfolio.workThumbLabel} full />
        <TextField label={t.portfolio.workSrcLabel} value={work.src ?? ''} onChange={(v) => updateProjectWork(projectId, work.id, { src: v })} placeholder={t.portfolio.workSrcLabel} full />
        <TextField label={t.portfolio.workUrlLabel} value={work.url ?? ''} onChange={(v) => updateProjectWork(projectId, work.id, { url: v })} placeholder={t.portfolio.workUrlLabel} full />
        <Btn variant="danger" size="sm" onClick={() => removeProjectWork(projectId, work.id)}>
          {t.portfolio.remove}
        </Btn>
      </div>
    );
  }

  return (
    <a
      href="#"
      className={`pl-row ${index % 2 === 1 ? 'is-left' : ''} rfade`}
      onClick={preventNav(onOpen)}
    >
      <div className="pl-row-media">
        {work.thumb ? (
          <img src={work.thumb} alt={work.title} />
        ) : (
          <WlPlaceholder />
        )}
      </div>
      <div className="pl-row-cap">
        <div className="pl-row-kick">{work.campaign || work.category}{work.jenis ? ` · ${work.jenis}` : ''}</div>
        <h3 className="pl-row-title">{work.title}</h3>
        {(work.performa || work.year) && (
          <p className="pl-row-meta">{[work.performa, work.year].filter(Boolean).join(' · ')}</p>
        )}
        <FoldCTA label={t.projects.viewProject} onDark />
      </div>
    </a>
  );
}

export default function ProjectContent({ projectId, projectCategory, onSelectCategory, onBack, onOpenWork, onNavContact }: ProjectContentProps) {
  const { t } = useLang();
  const { data, editing, addProjectWork, updateProjectWork, removeProjectWork } = usePortfolio();

  const project = useMemo(
    () => data.projects.find((p) => p.id === projectId) ?? null,
    [data.projects, projectId]
  );

  const cp = data.copy;
  const back = cp.case.back || t.case.back;
  const contactCtaTitle = cp.contactPage.ctaTitle || t.contactPage.ctaTitle;
  const contactCtaLink = cp.contactPage.ctaLink || t.contactPage.ctaLink;

  // campaign categories: explicit list first, then any from works
  const categories = useMemo(
    () => (project ? projectCategories(project) : []),
    [project]
  );




  const showCategoryCards = !projectCategory && categories.length > 1;

  /* The editorial layout replaces the project overview only. The guard needs
     the empty projectCategory as well: this one component also serves the
     /work/<id>/<category> sub-pages, and those must keep PageHeader +
     CategoryFeed even though they belong to the same editorial project. */
  const useEditorial = Boolean(project) && project?.layout === 'editorial' && !projectCategory;

  const visibleWorks = useMemo(() => {
    if (!project) return [];
    if (!projectCategory) return project.works;
    return project.works.filter((w) => w.category === projectCategory);
  }, [project, projectCategory]);

  const PAGE_SIZE = 24;
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [projectId, projectCategory]);

  const shownWorks = useMemo(
    () => (projectCategory ? visibleWorks : visibleWorks.slice(0, limit)),
    [visibleWorks, limit, projectCategory]
  );

  if (!project) {
    return <div className="page-view work-page project-page"><NotFoundView back={back} onBack={onBack} /></div>;
  }

  const isPlaceholder = Boolean(project.placeholder) || project.works.length === 0;

  // hide kicker when it duplicates the title (e.g. "Motion Graphic" / "Motion Graphic")
  const kickLabel = (() => {
    const sub = (project.subtitle || project.category || '').trim();
    return sub && sub.toLowerCase() !== project.title.trim().toLowerCase() ? sub : '';
  })();

  // Hero kicker: e.g. "AURA SECRET - VIDEO CONTENT"
  const heroKicker = (() => {
    const sub = (project.subtitle || project.category || '').trim();
    if (!sub || sub.toLowerCase() === project.title.trim().toLowerCase()) {
      return project.title.toUpperCase();
    }
    return `${project.title.toUpperCase()} - ${sub.toUpperCase()}`;
  })();

  if (isPlaceholder) {
    return (
      <div className="page-view work-page project-page">
        <PageHeader label={kickLabel} title={project.title} />
        <div className="wl-empty rfade" style={{ paddingBottom: '4rem' }}>
          <div className="wl-media" style={{ width: 'min(420px, 80vw)', margin: '0 auto 1.5rem' }}>
            {project.thumb ? (
              <img src={project.thumb} alt={project.title} style={{ width: '100%', display: 'block' }} />
            ) : (
              <span className="wl-play"></span>
            )}
          </div>
          <p style={{ fontSize: '1rem' }}>{project.description}</p>
          <p style={{ fontSize: '0.9rem', opacity: 0.6 }}>{t.portfolio.projectPlaceholder}</p>
          {editing && (
            <button type="button" className="button-background" onClick={() => addProjectWork(project.id)}>
              <span className="button-text">+ {t.portfolio.addWorkToProject}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-view work-page project-page">
      {useEditorial ? (
        <ProjectEditorial project={project} categories={categories} onSelectCategory={onSelectCategory} onOpenWork={onOpenWork} />
      ) : (
        <>
          {projectCategory ? (
            <PageHeader label={kickLabel} title={projectCategory} />
          ) : (
            <ProjectHero
              kicker={heroKicker}
              title={project.title}
              description={project.companyDesc || project.description}
              scrollHint={t.case.scrollHint}
            />
          )}

          {showCategoryCards ? (
            <ProjectShowcase
              works={project.works}
              categories={categories}
              onSelectCategory={onSelectCategory}
              moreLabel={t.work.viewOthers}
            />
          ) : editing ? (
            <div className="pl-list">
              {projectCategory ? (
                <p className="pl-lead rfade">{visibleWorks.length} {t.portfolio.projectVideosLabel}</p>
              ) : null}
              {visibleWorks.map((w, i) => (
                <WorkCard key={w.id} work={w} projectId={project.id} index={i} onOpen={() => onOpenWork(w.id)} editing={editing} updateProjectWork={updateProjectWork} removeProjectWork={removeProjectWork} />
              ))}
            </div>
          ) : (
            <>
              <CategoryFeed works={shownWorks} groupBy="tema" onOpenWork={onOpenWork} />
              {shownWorks.length < visibleWorks.length && (
                <div className="journal-btn rfade">
                  <button type="button" className="button-background transparent" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                    <span className="button-text">{t.work.loadMore}</span>
                  </button>
                </div>
              )}
            </>
          )}

          {!projectCategory && <ProjectFlagships works={project.works} onOpen={onOpenWork} />}
        </>
      )}

      {!editing && <PageCta title={contactCtaTitle} label={contactCtaLink} onClick={onNavContact} />}

      {editing && (
        <WlAddBar label={t.portfolio.addWorkToProject} onAdd={() => addProjectWork(project.id)} />
      )}

    </div>
  );
}