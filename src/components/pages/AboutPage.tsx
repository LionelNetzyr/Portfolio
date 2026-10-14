import { IMG } from '../../data/images';
import { usePortfolio } from '../../store/PortfolioContext';
import { usePageCopy, pick } from '../../hooks/usePageCopy';
import PageHeader from './PageHeader';
import PageCta from '../common/PageCta';
import { CopyGroup, Field, PageHeaderEdit, TextField, TextArea } from '../editing/EditFields';
import { preventNav } from '../../utils/events';
import type { NavView } from '../../types';

interface AboutPageProps {
  onHomeClick: () => void;
  onNav: (view: NavView) => void;
}

export default function AboutPage({ onHomeClick, onNav }: AboutPageProps) {
  const { data, editing, updateCopy } = usePortfolio();
  const { cp, t, pageHeader, back } = usePageCopy('about');

  const label = pick(pageHeader.label, t.aboutPage.label);
  const heading = pick(pageHeader.heading, t.aboutPage.heading);
  const body = pick(cp.aboutPage.body, t.aboutPage.body);
  const ctaLink = pick(cp.aboutPage.ctaLink, t.aboutPage.ctaLink);

  const ph = data.home.pillars;
  const approachTitle = ph.title || t.pillars.approachTitle;
  const approachBody = ph.body || t.pillars.approachBody;
  const joinTitle = ph.joinTitle || t.pillars.joinTitle;
  const joinBody = ph.joinBody || t.pillars.joinBody;

  const contactCtaTitle = cp.contactPage.ctaTitle || t.contactPage.ctaTitle;
  const contactCtaLink = cp.contactPage.ctaLink || t.contactPage.ctaLink;

  return (
    <div className="page-view">
      <PageHeader label={label} title={heading} onBack={onHomeClick} backLabel={back} />

      {editing && (
        <Field label={t.portfolio.groupAboutLabel} full>
          <PageHeaderEdit pageKey="about" />
          <CopyGroup label={t.portfolio.groupAboutLabel}>
            <TextArea label={t.portfolio.aboutBodyLabel} value={cp.aboutPage.body} onChange={(v) => updateCopy('aboutPage', { body: v })} placeholder={t.aboutPage.body} full rows={3} />
            <TextField label={t.portfolio.ctaLinkLabel} value={cp.aboutPage.ctaLink} onChange={(v) => updateCopy('aboutPage', { ctaLink: v })} placeholder={t.aboutPage.ctaLink} />
          </CopyGroup>
        </Field>
      )}

      <div className="about-page-grid">
        <div className="about-page-img rfade">
          <div className="about-wrap">
            <img
              src={IMG.about}
              alt={label}
            />
          </div>
        </div>
        <div className="about-page-text">
          <h3 className="rfade">{t.about.label}</h3>
          <p className="rfade" data-delay="100">{body}</p>
          <div className="rfade" data-delay="200">
            <a href="#work" className="button-background" onClick={preventNav(() => onNav('work'))}>
              <span className="button-text">{ctaLink}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="about-page-add">
        <div className="upnext-card rfade">
          <div>
            <div className="upnext-label">{approachTitle}</div>
            <p style={{ marginTop: 18, color: 'var(--muted)', lineHeight: 1.6 }}>{approachBody}</p>
          </div>
        </div>
        <div className="upnext-card rfade" data-delay="100">
          <div className="upnext-label">{joinTitle}</div>
          <h3 className="upnext-title">{joinBody}</h3>
        </div>
      </div>

      <PageCta title={contactCtaTitle} label={contactCtaLink} onClick={() => onNav('contact')} />

    </div>
  );
}