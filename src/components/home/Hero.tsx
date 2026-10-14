import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { CopyGroup, Field, TextField } from '../editing/EditFields';
import ArrowLink from '../common/ArrowLink';

interface HeroProps {
  onAnchorClick: (target: string) => void;
}

export default function Hero({ onAnchorClick }: HeroProps) {
  const { t } = useLang();
  const { data, editing, updateCopy } = usePortfolio();
  const c = data.copy.hero;

  const titleLines = (c.title || t.hero.title)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const subtitle = c.subtitle || t.hero.subtitle;
  const approach = c.approach || t.hero.approach;
  const servicesPurpose = c.servicesPurpose || t.hero.servicesPurpose;

  return (
    <section className="section container is-home-hero">
      {editing && (
        <CopyGroup label={t.portfolio.groupHeroLabel}>
          <TextField label={t.portfolio.heroSubtitleLabel} value={c.subtitle} onChange={(v) => updateCopy('hero', { subtitle: v })} placeholder={t.hero.subtitle} full />
          <Field label={t.portfolio.heroTitleLinesLabel} full>
            <textarea
              className="wl-textarea"
              rows={3}
              value={c.title}
              onChange={(e) => updateCopy('hero', { title: e.target.value })}
              placeholder={t.hero.title.split('\n').join('\n')}
            />
          </Field>
          <TextField label={t.portfolio.heroLinkAboutLabel} value={c.approach} onChange={(v) => updateCopy('hero', { approach: v })} placeholder={t.hero.approach} />
          <TextField label={t.portfolio.heroLinkServicesLabel} value={c.servicesPurpose} onChange={(v) => updateCopy('hero', { servicesPurpose: v })} placeholder={t.hero.servicesPurpose} />
        </CopyGroup>
      )}

      <div className="hero-col">
        <div className="hero-line-text">
          <div className="hero-divider-abs" aria-hidden="true"></div>
          <div className="hero-body">
            {subtitle && <h6 className="hero-meta">{subtitle}</h6>}
            <h1 className="hero-title">{titleLines.map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}</h1>
          </div>
        </div>
        <div className="hero-cta">
          <ArrowLink label={approach} href="#about" onClick={() => onAnchorClick('#about')} extraClass="btn-a" />
          <ArrowLink label={servicesPurpose} href="#services" onClick={() => onAnchorClick('#services')} extraClass="btn-b" />
        </div>
      </div>

    </section>
  );
}