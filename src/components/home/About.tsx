import { useLang } from '../../i18n/LanguageContext';
import { IMG } from '../../data/images';
import { usePortfolio } from '../../store/PortfolioContext';
import { Field } from '../editing/EditFields';
import ArrowLink from '../common/ArrowLink';

interface AboutProps {
  onNavPreviews: (target: 'about' | 'services') => void;
}

export default function About({ onNavPreviews }: AboutProps) {
  const { t } = useLang();
  const { data, editing, updateHome } = usePortfolio();
  const ac = data.home.about;

  const label = ac.label || t.about.label;
  const intro = ac.body || ac.heading || t.about.body || t.about.heading;
  const lead = ac.lead || t.about.lead;
  const approach = ac.approach || t.about.approach;
  const servicesPurpose = ac.servicesPurpose || t.about.servicesPurpose;

  return (
    <section className="section container is-home__aboutus" id="about">
      <h6 className="about-kicker rfade">{label}</h6>
      <div className="about-row">
      <div className="about-img rfade">
        <div className="about-wrap" id="aboutWrap">
          <img className="img-abs" src={IMG.about} alt="Nasrul" />
          <div className="about-color" id="aboutColor"></div>
        </div>
      </div>
      <div className="about-text">
        {editing ? (
          <div className="wl-fields" style={{ margin: '0 0 1rem' }}>
            <Field label={t.portfolio.homeAboutLabel} full>
              <div className="wl-row">
                <input className="wl-input wl-pair-input" value={ac.label} onChange={(e) => updateHome('about', { label: e.target.value })} placeholder={t.about.label} />
                <input className="wl-input wl-pair-input" value={ac.approach} onChange={(e) => updateHome('about', { approach: e.target.value })} placeholder={t.about.approach} />
              </div>
              <input className="wl-input wl-pair-input" value={ac.servicesPurpose} onChange={(e) => updateHome('about', { servicesPurpose: e.target.value })} placeholder={t.about.servicesPurpose} />
              <input className="wl-input" value={ac.lead} onChange={(e) => updateHome('about', { lead: e.target.value })} placeholder={t.about.lead} />
              <textarea className="wl-textarea" rows={4} value={ac.body} onChange={(e) => updateHome('about', { body: e.target.value })} placeholder={t.about.body} />
            </Field>
          </div>
        ) : (
          <>
            <p className="about-lead rfade">{lead}</p>
            <p className="about-intro rfade" data-delay="100">{intro}</p>
          </>
        )}
        <div className="hero-cta rfade" data-delay="250" style={{ marginTop: 0 }}>
          <ArrowLink label={approach} href="#about" onClick={() => onNavPreviews('about')} />
          <ArrowLink label={servicesPurpose} href="#services" onClick={() => onNavPreviews('services')} />
        </div>
      </div>
      </div>
    </section>
  );
}