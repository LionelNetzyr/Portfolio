import { useMemo, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { PortfolioProject, PortfolioWork } from '../../data/portfolio';
import { fmtViews } from '../../utils/media';
import ArrowLink from '../common/ArrowLink';
import ShowcasePlayer from './ShowcasePlayer';

interface ProjectEditorialProps {
  project: PortfolioProject;
  categories: string[];
  onSelectCategory: (cat: string) => void;
  onOpenWork: (id: string) => void;
}

/**
 * Editorial project layout — dark hero + vertical reel of top-performing
 * works. Each reel row: 9:16 video left, narrative copy right. Desktop
 * alternates left/right every other row. Only rendered at /work/<id> with
 * no category segment (project.layout === "editorial").
 */
export default function ProjectEditorial({ project, onOpenWork }: ProjectEditorialProps) {
  const { t, lang } = useLang();

  const works = useMemo(() => {
    const ids = project.featuredIds ?? [];
    const byId: Record<string, PortfolioWork> = {};
    for (const w of project.works) byId[w.id] = w;
    return ids.map((id) => byId[id]).filter((w): w is PortfolioWork => !!w);
  }, [project]);

  const [activeFeedId, setActiveFeedId] = useState<string | null>(null);

  const heroDesc =
    (lang === 'en' ? (project.companyDescEn ?? project.companyDesc) : project.companyDesc) ||
    project.description;

  return (
    <div className="pe">
      {/* ---- Hero ---- */}
      <section className="pe-hero">
        <div className="pe-hero-card" aria-hidden="true" />
        <div className="pe-hero-media">
          {project.photo ? (
            <img src={project.photo} alt={`${project.title} — foto produk`} loading="eager" />
          ) : (
            <span className="pe-hero-media-label">foto project</span>
          )}
        </div>
        <div className="pe-hero-copy">
          <h6 className="hero-meta pe-hero-kicker">{t.projectEditorial.role}</h6>
          <h1 className="pe-hero-title">{project.title}</h1>
          {heroDesc && (
            <div className="pe-hero-desc">
              <p className="psc-intro">{heroDesc}</p>
            </div>
          )}
        </div>
      </section>

      {/* ---- Kontribusi (geometri per device dari 7 kanvas XML) ---- */}
      <section className="pe-intro">
        <h6 className="pe-intro-kicker">{t.projectEditorial.contribution}</h6>
        <p className="pe-intro-copy">
          {(lang === 'en' ? (project.processEn ?? project.process) : project.process) || project.description}
        </p>
      </section>

      {/* ---- Top performing works ---- */}
      {works.length > 0 && (
        <section className="pe-reels">
          <header className="pe-reels-head">
            <p className="pe-reels-kicker">{t.projectEditorial.winsKicker}</p>
            <h2 className="pe-reels-title">{t.projectEditorial.winsTitle}</h2>
            <p className="pe-reels-sub">{t.projectEditorial.winsSub}</p>
          </header>

          <ol className="pe-reels-list" role="list">
            {works.map((w, i) => (
              <li key={w.id} className="pe-reel">
                <div className="pe-reel-media">
                  <ShowcasePlayer
                    work={w}
                    bare
                    feedId={`reel-${w.id}`}
                    activeFeedId={activeFeedId}
                    onPlayed={setActiveFeedId}
                    staggerDelay={0}
                  />
                </div>

                <div className="pe-reel-copy">
                  <div className="pe-reel-meta">
                    {w.jenis && <span className="pe-reel-chip">{w.jenis}</span>}
                    {w.views ? (
                      <span className="pe-reel-views">
                        {fmtViews(w.views)} {t.case.viewsWord}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="pe-reel-name">{w.title}</h3>

                  {w.goal && (
                    <p className="pe-reel-row">
                      <span className="pe-reel-label">{t.projectEditorial.goal}</span>
                      {w.goal}
                    </p>
                  )}
                  {w.problem && (
                    <p className="pe-reel-row">
                      <span className="pe-reel-label">{t.projectEditorial.problem}</span>
                      {w.problem}
                    </p>
                  )}
                  {w.solution && (
                    <p className="pe-reel-row">
                      <span className="pe-reel-label">{t.projectEditorial.process}</span>
                      {w.solution}
                    </p>
                  )}
                  {w.result && (
                    <p className="pe-reel-row">
                      <span className="pe-reel-label">{t.projectEditorial.result}</span>
                      {w.result}
                    </p>
                  )}

                  <div className="pe-reel-cta">
                    <span className="pe-reel-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {w.url ? (
                      <ArrowLink label={t.case.viewOriginal} href={w.url} newTab extraClass="btn-a" />
                    ) : (
                      <ArrowLink label={t.case.viewOriginal} onClick={() => onOpenWork(w.id)} extraClass="btn-a" />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
