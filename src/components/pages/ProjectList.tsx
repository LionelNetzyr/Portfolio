import { useEffect, useMemo } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { usePageCopy, pick } from '../../hooks/usePageCopy';
import PageHeader from './PageHeader';
import ArrowLink from '../common/ArrowLink';
import EmptyState from '../common/EmptyState';
import WlAddBar from '../common/WlAddBar';
import WlMedia, { WlPlaceholder } from '../common/WlMedia';
import { Field, TextField, TextArea } from '../editing/EditFields';
import { Btn } from '../editing/Buttons';
import FoldCTA from '../editing/FoldCTA';
import type { PortfolioProject } from '../../data/portfolio';
import type { NavView } from '../../types';
import { handleCardKey, preventNav } from '../../utils/events';
import { prefersReducedMotion, screenProgress } from '../../utils/scroll';
import { useScrollRaf } from '../../hooks/useScrollRaf';

interface ProjectListProps {
  onOpenProject: (id: string) => void;
  onNav: (view: NavView) => void;
}

interface ProjectCardProps {
  project: PortfolioProject;
  onOpen: () => void;
  editing: boolean;
  updateProject: (id: string, patch: Partial<PortfolioProject>) => void;
  removeProject: (id: string) => void;
}

function ProjectCard({ project, onOpen, editing, updateProject, removeProject }: ProjectCardProps) {
  const { t } = useLang();

  if (editing) {
    return (
      <div className="wl-fields">
        <TextField label={t.portfolio.workTitleLabel} value={project.title} onChange={(v) => updateProject(project.id, { title: v })} placeholder={t.portfolio.workTitleLabel} />
        <TextField label={t.portfolio.workCategoryLabel} value={project.category} onChange={(v) => updateProject(project.id, { category: v })} placeholder={t.portfolio.workCategoryLabel} />
        <TextArea label={t.portfolio.workDescLabel} value={project.description} onChange={(v) => updateProject(project.id, { description: v })} placeholder={t.portfolio.workDescLabel} full />
        <TextField label={t.portfolio.workThumbLabel} value={project.thumb ?? ''} onChange={(v) => updateProject(project.id, { thumb: v })} placeholder={t.portfolio.workThumbLabel} full />
        <Btn variant="danger" size="sm" onClick={() => removeProject(project.id)}>
          {t.portfolio.remove}
        </Btn>
      </div>
    );
  }

  return (
    <article
      className="wl-card rfade"
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={handleCardKey(onOpen)}
    >
      <WlMedia thumb={project.thumb} title={project.title} type={project.type} />
      <div className="wl-body">
        <div className="wl-cat">{project.category}</div>
        <h3 className="wl-title">{project.title}</h3>
        <p className="wl-desc">{project.description}</p>
        {project.placeholder && (
          <p className="wl-desc" style={{ opacity: 0.6 }}>{t.portfolio.projectPlaceholder}</p>
        )}
      </div>
    </article>
  );
}

function updateCaps() {
  const vh = window.innerHeight;
  document.querySelectorAll('.pl-row-cap').forEach((el) => {
    const el2 = el as HTMLElement;
    const top = el2.getBoundingClientRect().top;
    const progress = screenProgress(top, vh * 0.9, vh);
    el2.style.transform = `translate3d(0, ${Math.round(-213 * progress)}px, 0)`;
  });
}

export default function ProjectList({ onOpenProject, onNav }: ProjectListProps) {
  const { data, editing, updateCopy, addProject, updateProject, removeProject } = usePortfolio();
  const { cp, t, pageHeader, back } = usePageCopy('work');

  const workCopy = cp.work;

  const heading = pick(pageHeader.heading, t.work.heading);
  const addWorkBtn = pick(workCopy.addWork, t.work.addWork);

  const projects = useMemo(() => data.projects, [data.projects]);

  useScrollRaf(() => {
    if (prefersReducedMotion() || window.innerWidth <= 767) return;
    updateCaps();
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prefersReducedMotion()) return;
    if (window.innerWidth <= 767) return;
    updateCaps();
  }, []);

  return (
    <div className="page-view work-page">
      {/* No kicker here: the hairline carries the label position on its own. */}
      <PageHeader label="" title={heading} backLabel={back} />

      {editing && (
        <Field label={t.portfolio.groupWorkLabel} full>
          <TextField label={t.portfolio.filterAllLabel} value={workCopy.filterAll} onChange={(v) => updateCopy('work', { filterAll: v })} placeholder={t.work.filterAll} />
          <TextField label={t.portfolio.addButtonLabel} value={workCopy.addWork} onChange={(v) => updateCopy('work', { addWork: v })} placeholder={t.work.addWork} />
        </Field>
      )}

      {projects.length === 0 ? (
        <EmptyState message={t.work.empty} addLabel={addWorkBtn} onAdd={addProject} />
      ) : editing ? (
        <>
          <div className="wl-grid">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} onOpen={() => onOpenProject(p.id)} editing={editing} updateProject={updateProject} removeProject={removeProject} />
            ))}
          </div>
          <WlAddBar label={t.portfolio.addProject} onAdd={addProject} />
        </>
      ) : (
        <>
          <div className="pl-list">
            <div className="bg-list-grey" aria-hidden="true"></div>
            {projects.map((p, i) => (
              <a
                key={p.id}
                href="#"
                className={`pl-row ${i % 2 === 1 ? 'is-left' : ''} rfade`}
                data-delay={i * 80}
                onClick={preventNav(() => onOpenProject(p.id))}
              >
                <div className="pl-row-media">
                  {p.thumb ? (
                    <img src={p.thumb} alt={p.title} />
                  ) : (
                    <WlPlaceholder />
                  )}
                </div>
                <div className="pl-row-cap">
                  <div className="pl-row-kick">{p.category}</div>
                  <h3 className="pl-row-title">{p.title}</h3>
                  <p className="pl-row-desc">{p.description}</p>
                  <FoldCTA label={t.projects.viewProject} onDark />
                </div>
              </a>
            ))}
          </div>

          <div className="pl-cta rfade" data-delay="120">
            <a href="#about" className="upnext-card" onClick={preventNav(() => onNav('about'))}>
              <div className="upnext-label">{t.work.upNext}</div>
              <h3 className="upnext-title">{t.aboutPage.label}</h3>
              <ArrowLink label={t.nav.about} extraClass="btn-a" span />
            </a>
            <a href="#contact" className="upnext-card" onClick={preventNav(() => onNav('contact'))}>
              <div className="upnext-label">{t.contactPage.ctaTitle}</div>
              <h3 className="upnext-title">{t.contactPage.label}</h3>
              <ArrowLink label={t.contactPage.ctaLink} extraClass="btn-a" span />
            </a>
          </div>
        </>
      )}

    </div>
  );
}