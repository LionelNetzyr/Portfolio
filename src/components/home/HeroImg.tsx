import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { Field } from '../editing/EditFields';
import FoldCTA from '../editing/FoldCTA';
import { preventNav } from '../../utils/events';

interface HeroImgProps {
  onWorkClick: (id: string | null) => void;
}

export default function HeroImg({ onWorkClick }: HeroImgProps) {
  const { t } = useLang();
  const { data, editing, updateCopy } = usePortfolio();
  const hic = data.copy.heroImg;

  const fallback = t.projectsData['project-1'];
  const featured =
    data.projects.find((p) => p.id === hic.workId) || data.projects[0] || null;

  const cat = hic.cat || featured?.category || fallback.cat;
  const title = hic.title || featured?.title || fallback.title;
  const excerpt = hic.excerpt || featured?.description || fallback.excerpt;
  const image = hic.image || '/assets/hero.png';
  const viewProject = hic.viewProject || t.heroImg.viewProject;

  const setHic = (patch: Record<string, unknown>) => updateCopy('heroImg', patch);

  return (
    <section className="section heroimg-sec">
      <div className="heroimg-bg"></div>
      {editing && (
        <div className="wl-fields" style={{ margin: '2rem 5vw' }}>
          <Field label={t.portfolio.groupHeroLabel} full>
            <Field label={t.portfolio.heroProjectLinkLabel}>
              <select
                className="wl-input"
                value={hic.workId}
                onChange={(e) => setHic({ workId: e.target.value })}
              >
                <option value="">{t.portfolio.heroProjectAuto}</option>
                {data.projects.length === 0 && <option disabled>{t.portfolio.heroProjectEmpty}</option>}
                {data.projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </Field>
            <div className="wl-row">
              <input className="wl-input wl-pair-input" value={hic.cat} onChange={(e) => setHic({ cat: e.target.value })} placeholder={t.portfolio.heroImgCatLabel} />
              <input className="wl-input wl-pair-input" value={hic.title} onChange={(e) => setHic({ title: e.target.value })} placeholder={t.portfolio.heroImgTitleLabel} />
            </div>
            <input className="wl-input" value={hic.excerpt} onChange={(e) => setHic({ excerpt: e.target.value })} placeholder={t.portfolio.heroImgExcerptLabel} />
            <input className="wl-input" value={hic.image} onChange={(e) => setHic({ image: e.target.value })} placeholder={t.portfolio.heroImgImageLabel} />
            <input className="wl-input" value={hic.viewProject} onChange={(e) => setHic({ viewProject: e.target.value })} placeholder={viewProject} />
          </Field>
        </div>
      )}
      <div className="container is-home-heroimg">
        <a href="#" className="heroimg-wrap" onClick={preventNav(() => onWorkClick(featured?.id ?? null))}>
          <div className="homeimg-overflow" id="imgHolder">
            <img id="heroImg" src={image} alt={title} />
          </div>
        </a>
        <a href="#" className="is-work__project--hero" onClick={preventNav(() => onWorkClick(featured?.id ?? null))}>
          <h6>{cat}</h6>
          <h3>{title}</h3>
          <h4>{excerpt}</h4>
          <FoldCTA label={viewProject} onDark />
        </a>
      </div>
    </section>
  );
}