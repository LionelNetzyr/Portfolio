import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import CapList from '../editing/CapList';
import { Field, TextField } from '../editing/EditFields';
import { preventNav } from '../../utils/events';
import { PILLAR_KEYS, type PillarKey } from '../../data/portfolio';

interface ServicesProps {
  onAnchorClick: (target: string) => void;
  onViewAll: () => void;
}

export default function Services({ onAnchorClick, onViewAll }: ServicesProps) {
  const { t } = useLang();
  const { data, editing, updateHome } = usePortfolio();
  const sc = data.home.services;

  const label = sc.label || t.services.label;
  const heading = sc.heading || t.services.heading;
  const capLabel = sc.capLabel || t.services.capLabel;
  const capLead = sc.capLead || t.services.capLead;
  const viewAll = sc.viewAll || t.services.viewAll;

  const pillarOf = (key: PillarKey) => sc.pillars[key] || t.services.pillars[key];

  return (
    <section className="section" id="services">
      <div className="bg-services-grey"></div>
      <div className="container is-home__wwd">
        <div className="wwd-col">
          {editing ? (
            <div className="wl-fields" style={{ margin: '2rem 0' }}>
              <Field label={t.portfolio.homeServicesLabel} full>
                <div className="wl-row">
                  <input className="wl-input wl-pair-input" value={sc.label} onChange={(e) => updateHome('services', { label: e.target.value })} placeholder={t.services.label} />
                  <input className="wl-input wl-pair-input" value={sc.viewAll} onChange={(e) => updateHome('services', { viewAll: e.target.value })} placeholder={t.services.viewAll} />
                </div>
                <textarea className="wl-textarea" rows={2} value={sc.heading} onChange={(e) => updateHome('services', { heading: e.target.value })} placeholder={t.services.heading} />
              </Field>
            </div>
          ) : (
            <>
              <h6 className="rfade">{label}</h6>
              <h3 className="rfade" data-delay="100">{heading}</h3>
            </>
          )}
        </div>
        <div className="divider-vertical wwd-divider rfade" data-delay="200"></div>
      </div>

      <div className="cap-block" id="capBlock">
        <div className="cap-left rfade">
          {editing ? (
            <div className="wl-fields" style={{ margin: '0 0 1rem' }}>
              <TextField label={t.portfolio.homeCapServiceLabel} value={sc.capLabel} onChange={(v) => updateHome('services', { capLabel: v })} placeholder={t.services.capLabel} />
              <Field label={t.portfolio.homePillarsLabel}>
                {PILLAR_KEYS.map((k) => (
                  <input key={k} className="wl-input" style={{ marginBottom: '0.35rem' }} value={sc.pillars[k]} onChange={(e) => updateHome('services', { pillars: { ...sc.pillars, [k]: e.target.value } })} placeholder={t.services.pillars[k]} />
                ))}
              </Field>
            </div>
          ) : (
            <>
              <h6>{capLabel}</h6>
              <p>{capLead}</p>
              <div className="cap-skills">
                {PILLAR_KEYS.map((k) => (
                  <a key={k} href="#services" className="pillar-link" onClick={preventNav(() => onAnchorClick('#services'))}>{pillarOf(k)}</a>
                ))}
              </div>
            </>
          )}
          <button className="button-background on-dark" onClick={onViewAll}>
            <span className="button-text">{viewAll}</span>
          </button>
        </div>

        <div className="cap-right">
          <CapList asLink listId="capList" onLinkClick={() => onAnchorClick('#services')} />
        </div>
      </div>

    </section>
  );
}