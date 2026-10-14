import { useLang } from '../../i18n/LanguageContext';
import { IMG } from '../../data/images';
import { usePortfolio } from '../../store/PortfolioContext';
import { Field, TextField, TextArea } from '../editing/EditFields';
import FoldCTA from '../editing/FoldCTA';
import { Btn } from '../editing/Buttons';
import { preventNav } from '../../utils/events';

interface ProjectsProps {
  onViewAll: () => void;
  onOpenProject: (id: string) => void;
}

interface CardItem {
  img: string;
  sub: string;
  title: string;
  desc: string;
  id: string;
}

export default function Projects({ onViewAll, onOpenProject }: ProjectsProps) {
  const { t } = useLang();
  const { data, editing, updateHome, updateProject, removeProject } = usePortfolio();
  const pc = data.home.projects;

  const heading = pc.heading || t.projects.heading;
  const viewAll = pc.viewAll || t.projects.viewAll;

  const heroId = data.copy.heroImg.workId || data.projects[0]?.id || '';
  const featured = data.projects
    .filter((p) => p.id !== heroId)
    .slice(0, 3);

  const defs = [t.projectsData['project-1'], t.projectsData['project-2'], t.projectsData['project-3']];
  const images = [IMG['project-1'], IMG['project-2'], IMG['project-3']];

  const cards: CardItem[] = featured.length
    ? featured.map((p, i) => ({
        img: images[i] || p.thumb || images[0],
        sub: p.category,
        title: p.title,
        desc: p.description,
        id: p.id,
      }))
    : defs.map((d, i) => ({
        img: images[i],
        sub: d.cat,
        title: d.title,
        desc: d.excerpt,
        id: `ph-${i}`,
      }));

  const [big, ...small] = cards;

  const open = (item: CardItem) => {
    if (!item.id.startsWith('ph-')) onOpenProject(item.id);
    else onViewAll();
  };

  return (
    <section className="section is-home__projects" id="work">
      {editing && (
        <div className="wl-fields" style={{ margin: '2rem 5vw' }}>
          <Field label={t.portfolio.homeProjectsLabel} full>
            <div className="wl-row">
              <input className="wl-input wl-pair-input" value={pc.label} onChange={(e) => updateHome('projects', { label: e.target.value })} placeholder={t.projects.label} />
              <input className="wl-input wl-pair-input" value={pc.viewAll} onChange={(e) => updateHome('projects', { viewAll: e.target.value })} placeholder={t.projects.viewAll} />
            </div>
            <textarea className="wl-textarea" rows={1} value={pc.heading} onChange={(e) => updateHome('projects', { heading: e.target.value })} placeholder={t.projects.heading} />
          </Field>
        </div>
      )}

      <div className="projects-head">
        <h6 className="projects-label">{pc.label || t.projects.label}</h6>
        <h3 className="rfade">{heading}</h3>
      </div>

      <div className="projects-body">
        <div className="bg-work-grey"></div>

        {editing ? (
          <div className="project-edit-list rfade" data-delay="150">
            {featured.map((p, i) => (
              <div key={p.id} className="project-edit-card">
                <div className="project-edit-thumb">
                  {p.thumb ? <img className="img-fill" src={p.thumb} alt="" /> : <span className="wl-play"></span>}
                </div>
                <div className="wl-fields" style={{ flex: 1 }}>
                  <TextField label={t.portfolio.workCategoryLabel} value={p.category} onChange={(v) => updateProject(p.id, { category: v })} placeholder={t.portfolio.workCategoryLabel} />
                  <TextField label={t.portfolio.workTitleLabel} value={p.title} onChange={(v) => updateProject(p.id, { title: v })} placeholder={t.portfolio.workTitleLabel} />
                  <TextField label={t.portfolio.workThumbLabel} value={p.thumb ?? ''} onChange={(v) => updateProject(p.id, { thumb: v })} placeholder={t.portfolio.workThumbLabel} full />
                  <TextArea label={t.portfolio.workDescLabel} value={p.description} onChange={(v) => updateProject(p.id, { description: v })} placeholder={t.portfolio.workDescLabel} full />
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <Btn variant="ghost" onClick={() => onOpenProject(p.id)}>{t.portfolio.editDetail}</Btn>
                    <Btn variant="danger" size="sm" onClick={() => removeProject(p.id)}>{t.portfolio.remove}</Btn>
                  </div>
                </div>
                <span className="project-edit-idx">{String(i + 1).padStart(2, '0')}</span>
              </div>
            ))}
          </div>
        ) : (
        <div className="projects-wrap">
          <div className="rowleft">
            {big && (
              <a href="#" className="is-thumb is-thumb__big rfade" onClick={preventNav(() => open(big))}>
                <div className="thumb-ratio">
                  <div className="inthumb-img"><img className="img-fill" src={big.img} alt={big.title} /></div>
                  <div className="inthumb-cap">
                    <div className="inthumb-sub">{big.sub}</div>
                    <h3 className="inthumb-title">{big.title}</h3>
                    <FoldCTA label={t.projects.viewProject} onDark thumb />
                  </div>
                </div>
              </a>
            )}
          </div>
          <div className="rowright">
            {small.map((item, i) => (
              <a key={item.id} href="#" className="is-thumb is-thumb__small rfade" data-delay={(i + 1) * 120} onClick={preventNav(() => open(item))}>
                <div className="thumb-ratio">
                  <div className="inthumb-img"><img className="img-fill" src={item.img} alt={item.title} /></div>
                  <div className="inthumb-cap">
                    <div className="inthumb-sub">{item.sub}</div>
                    <h3 className="inthumb-title">{item.title}</h3>
                    <FoldCTA label={t.projects.viewProject} onDark thumb />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
        )}

        <div className="projects-btn">
          <div className="divider-vertical rfade"></div>
          <div className="rfade" data-delay="200">
            <a href="#work" className="button-background transparent" onClick={preventNav(onViewAll)}>
              <span className="button-text">{viewAll}</span>
            </a>
          </div>
        </div>
      </div>

    </section>
  );
}