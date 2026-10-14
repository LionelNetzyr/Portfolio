import { usePortfolio } from '../../store/PortfolioContext';
import { usePageCopy, pick } from '../../hooks/usePageCopy';
import PageHeader from './PageHeader';
import PageCta from '../common/PageCta';
import SocialLink from '../common/SocialLink';
import ArrowLink from '../common/ArrowLink';
import { CopyGroup, Field, PageHeaderEdit, TextField } from '../editing/EditFields';
import { waLink } from '../../utils/contact';

interface ContactPageProps {
  onHomeClick: () => void;
}

export default function ContactPage({ onHomeClick }: ContactPageProps) {
  const { editing, updateCopy } = usePortfolio();
  const { cp, t, pageHeader, back } = usePageCopy('contact');

  const label = pick(pageHeader.label, t.contactPage.label);
  const heading = pick(pageHeader.heading, t.contactPage.heading);
  const emailLabel = pick(cp.contactPage.emailLabel, t.contactPage.emailLabel);
  const phoneLabel = pick(cp.contactPage.phoneLabel, t.contactPage.phoneLabel);
  const socialLabel = pick(cp.contactPage.socialLabel, t.contactPage.socialLabel);
  const ctaLink = pick(cp.contactPage.ctaLink, t.contactPage.ctaLink);
  const letChat = pick(cp.footer.letChat, t.footer.letChat);

  const email = cp.footer.email;
  const phone = cp.footer.phone;
  const instagram = pick(cp.footer.social.instagram, t.footer.instagram);
  const behance = pick(cp.footer.social.behance, t.footer.behance);
  const linkedin = pick(cp.footer.social.linkedin, t.footer.linkedin);
  const urlIg = cp.footer.urls.instagram;
  const urlBe = cp.footer.urls.behance;
  const urlIn = cp.footer.urls.linkedin;

  const setCp = (patch: Record<string, unknown>) => updateCopy('contactPage', patch);

  return (
    <div className="page-view">
      <PageHeader label={label} title={heading} onBack={onHomeClick} backLabel={back} />

      {editing && (
        <Field label={t.portfolio.groupContactLabel} full>
          <PageHeaderEdit pageKey="contact" />
          <CopyGroup label={t.portfolio.groupContactLabel}>
            <TextField label={t.portfolio.contactEmailLabel} value={cp.contactPage.emailLabel} onChange={(v) => setCp({ emailLabel: v })} placeholder={t.contactPage.emailLabel} />
            <TextField label={t.portfolio.contactPhoneLabel} value={cp.contactPage.phoneLabel} onChange={(v) => setCp({ phoneLabel: v })} placeholder={t.contactPage.phoneLabel} />
            <TextField label={t.portfolio.contactSocialLabel} value={cp.contactPage.socialLabel} onChange={(v) => setCp({ socialLabel: v })} placeholder={t.contactPage.socialLabel} />
            <TextField label={t.portfolio.ctaTitleLabel} value={cp.contactPage.ctaTitle} onChange={(v) => setCp({ ctaTitle: v })} placeholder={t.contactPage.ctaTitle} />
            <TextField label={t.portfolio.ctaLinkLabel} value={cp.contactPage.ctaLink} onChange={(v) => setCp({ ctaLink: v })} placeholder={t.contactPage.ctaLink} />
            <TextField label={t.portfolio.footerEmailLabel} value={cp.footer.email} onChange={(v) => updateCopy('footer', { email: v })} placeholder={t.footer.email} full />
            <TextField label={t.portfolio.footerPhoneLabel} value={cp.footer.phone} onChange={(v) => updateCopy('footer', { phone: v })} placeholder={t.footer.phone} full />
            <TextField label={`${t.portfolio.footerSocialLabel} (Instagram)`} value={cp.footer.social.instagram} onChange={(v) => updateCopy('footer', { social: { instagram: v, behance: cp.footer.social.behance, linkedin: cp.footer.social.linkedin } })} placeholder={t.footer.instagram} />
            <TextField label={`${t.portfolio.footerSocialLabel} (Behance)`} value={cp.footer.social.behance} onChange={(v) => updateCopy('footer', { social: { instagram: cp.footer.social.instagram, behance: v, linkedin: cp.footer.social.linkedin } })} placeholder={t.footer.behance} />
            <TextField label={`${t.portfolio.footerSocialLabel} (LinkedIn)`} value={cp.footer.social.linkedin} onChange={(v) => updateCopy('footer', { social: { instagram: cp.footer.social.instagram, behance: cp.footer.social.behance, linkedin: v } })} placeholder={t.footer.linkedin} />
          </CopyGroup>
        </Field>
      )}

      <div className="contact-grid">
        <div className="contact-col rfade">
          <div className="contact-label">{emailLabel}</div>
          <ArrowLink label={email} href={`mailto:${email}`} extraClass="big-mail" />
        </div>
        <div className="contact-col rfade" data-delay="100">
          <div className="contact-label">{phoneLabel}</div>
          <ArrowLink label={phone} href={waLink(phone)} newTab extraClass="big-mail" />
        </div>
      </div>

      <div className="contact-grid">
        <div className="contact-col rfade">
          <div className="contact-label">{socialLabel}</div>
          <div className="footer-left" style={{ width: 'auto', minWidth: 0, flexDirection: 'row', gap: 22 }}>
            <SocialLink url={urlIg} label={instagram} />
            <SocialLink url={urlBe} label={behance} />
            <SocialLink url={urlIn} label={linkedin} />
          </div>
        </div>
      </div>

      <PageCta title={letChat} label={ctaLink} href={`mailto:${email}`} />

    </div>
  );
}