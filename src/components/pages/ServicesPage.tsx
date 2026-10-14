import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { usePageCopy, pick } from '../../hooks/usePageCopy';
import PageHeader from './PageHeader';
import EmptyState from '../common/EmptyState';
import WlToolbar from '../common/WlToolbar';
import WlAddBar from '../common/WlAddBar';
import WlMedia from '../common/WlMedia';
import { CopyGroup, Field, PageHeaderEdit, TextField, TextArea } from '../editing/EditFields';
import CapList from '../editing/CapList';
import { Btn } from '../editing/Buttons';
import { handleCardKey } from '../../utils/events';
import ArrowLink from '../common/ArrowLink';
import { PILLAR_KEYS, type PortfolioService } from '../../data/portfolio';
import type { NavView } from '../../types';

interface ServicesPageProps {
  onHomeClick: () => void;
  onNav: (view: NavView) => void;
  onOpenService: (id: string) => void;
}

function ServiceCard({ service, onOpen, editing, updateService, removeService }: { service: PortfolioService; onOpen: () => void; editing: boolean; updateService: (id: string, patch: Partial<PortfolioService>) => void; removeService: (id: string) => void }) {
  const { t } = useLang();

  if (editing) {
    return (
      <div className="wl-fields">
        <TextField label={t.portfolio.workTitleLabel} value={service.title} onChange={(v) => updateService(service.id, { title: v })} placeholder={t.portfolio.workTitleLabel} />
        <TextArea label={t.portfolio.workDescLabel} value={service.description} onChange={(v) => updateService(service.id, { description: v })} placeholder={t.portfolio.workDescLabel} full />
        <TextArea label={t.portfolio.workProcessLabel} value={service.process} onChange={(v) => updateService(service.id, { process: v })} placeholder={t.portfolio.workProcessLabel} full rows={3} />
        <Field label={t.portfolio.workTypeLabel}>
          <select className="wl-input" value={service.type} onChange={(e) => updateService(service.id, { type: e.target.value as 'video' | 'image' })}>
            <option value="video">Video</option>
            <option value="image">Image</option>
          </select>
        </Field>
        <TextField label={t.portfolio.workThumbLabel} value={service.thumb ?? ''} onChange={(v) => updateService(service.id, { thumb: v })} placeholder={t.portfolio.workThumbLabel} />
        <TextField label={t.portfolio.workSrcLabel} value={service.src ?? ''} onChange={(v) => updateService(service.id, { src: v })} placeholder={t.portfolio.workSrcLabel} full />
        <Btn variant="danger" size="sm" onClick={() => removeService(service.id)}>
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
      <WlMedia thumb={service.thumb} title={service.title} type={service.type} />
      <div className="wl-body">
        <div className="wl-cat">{t.servicesPage.label}</div>
        <h3 className="wl-title">{service.title}</h3>
        <p className="wl-desc">{service.description}</p>
      </div>
    </article>
  );
}

export default function ServicesPage({ onHomeClick, onNav, onOpenService }: ServicesPageProps) {
  const { data, editing, updateCopy, addService, updateService, removeService } = usePortfolio();
  const { cp, t, pageHeader, back } = usePageCopy('services');

  const scp = cp.servicesPage;
  const label = pick(pageHeader.label, t.servicesPage.label);
  const heading = pick(pageHeader.heading, t.servicesPage.heading);
  const capLabel = pick(scp.capLabel, t.servicesPage.capLabel);
  const capLead = pick(scp.capLead, t.servicesPage.capLead);
  const ctaTitle = pick(scp.ctaTitle, t.servicesPage.ctaTitle);
  const ctaLink = pick(scp.ctaLink, t.servicesPage.ctaLink);

  return (
    <div className="page-view">
      <PageHeader label={label} title={heading} onBack={onHomeClick} backLabel={back} />

      {editing && (
        <Field label={t.portfolio.groupServicesLabel} full>
          <PageHeaderEdit pageKey="services" />
          <CopyGroup label={t.portfolio.groupServicesLabel}>
            <TextArea label={t.portfolio.capLeadLabel} value={scp.capLead} onChange={(v) => updateCopy('servicesPage', { capLead: v })} placeholder={t.servicesPage.capLead} full />
            <Field label={t.portfolio.homePillarsLabel}>
              {PILLAR_KEYS.map((k) => (
                <input key={k} className="wl-input" style={{ marginBottom: '0.35rem' }} value={scp.pillars[k]} onChange={(e) => updateCopy('servicesPage', { pillars: { ...scp.pillars, [k]: e.target.value } })} placeholder={t.servicesPage.pillars[k]} />
              ))}
            </Field>
            <TextField label={t.portfolio.ctaTitleLabel} value={scp.ctaTitle} onChange={(v) => updateCopy('servicesPage', { ctaTitle: v })} placeholder={t.servicesPage.ctaTitle} />
            <TextField label={t.portfolio.ctaLinkLabel} value={scp.ctaLink} onChange={(v) => updateCopy('servicesPage', { ctaLink: v })} placeholder={t.servicesPage.ctaLink} />
          </CopyGroup>
        </Field>
      )}

      {data.services.length === 0 ? (
        <EmptyState message={t.portfolio.emptyServices} addLabel={t.portfolio.addService} onAdd={addService} />
      ) : (
        <>
          <WlToolbar count={data.services.length} editing={editing} hint={t.portfolio.hint} />
          <div className="wl-grid">
            {data.services.map((s) => (
              <ServiceCard key={s.id} service={s} onOpen={() => onOpenService(s.id)} editing={editing} updateService={updateService} removeService={removeService} />
            ))}
          </div>
          {editing && (
            <WlAddBar label={t.portfolio.addService} onAdd={addService} filled />
          )}
        </>
      )}

      <div className="services-cap" id="services-page-cap">
        <div className="cap-block">
          <div className="cap-left rfade">
            {editing ? (
              <div className="wl-fields" style={{ margin: '0 0 1rem' }}>
                <TextField label={t.portfolio.homeCapServiceLabel} value={capLabel} onChange={(v) => updateCopy('servicesPage', { capLabel: v })} placeholder={t.servicesPage.capLabel} />
              </div>
            ) : (
              <h6 style={{ color: 'var(--muted)' }}>{capLabel}</h6>
            )}
            <p>{capLead}</p>
          </div>
          <div className="cap-right">
            <CapList grouped />
          </div>
        </div>
      </div>

      <div className="wl-cta rfade">
        <div className="upnext-card">
          <div className="upnext-label">{label}</div>
          <h3 className="upnext-title">{ctaTitle}</h3>
          <ArrowLink label={ctaLink} href="#work" onClick={() => onNav('work')} extraClass="btn-a" />
        </div>
      </div>

    </div>
  );
}