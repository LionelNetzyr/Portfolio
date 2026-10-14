import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import LanguageToggle from './LanguageToggle';
import SocialLink from '../common/SocialLink';
import ArrowLink from '../common/ArrowLink';
import { CopyGroup, Field, ListField, TextField } from '../editing/EditFields';
import { preventNav } from '../../utils/events';
import { waLink } from '../../utils/contact';
import type { NavView } from '../../types';

interface FooterProps {
  onToTop: () => void;
  onNav: (view: NavView) => void;
}

export default function Footer({ onToTop, onNav }: FooterProps) {
  const { t } = useLang();
  const { data, editing, updateCopy } = usePortfolio();
  const c = data.copy.footer;

  const letChat = c.letChat || t.footer.letChat;
  const slides = c.slides.length ? c.slides : t.footer.slides;
  const email = c.email;
  const phone = c.phone;
  const instagram = c.social.instagram || t.footer.instagram;
  const behance = c.social.behance || t.footer.behance;
  const linkedin = c.social.linkedin || t.footer.linkedin;
  const urlIg = c.urls.instagram;
  const urlBe = c.urls.behance;
  const urlIn = c.urls.linkedin;

  const set = (patch: Record<string, unknown>) => updateCopy('footer', patch);
  const setMenu = (k: string, v: string) =>
    updateCopy('footer', { menu: { work: c.menu.work || t.footer.menu.work, services: c.menu.services || t.footer.menu.services, about: c.menu.about || t.footer.menu.about, journal: c.menu.journal || t.footer.menu.journal, contact: c.menu.contact || t.footer.menu.contact, [k]: v } });
  const menuLabel = (k: keyof typeof t.footer.menu) => c.menu[k] || t.footer.menu[k];

  return (
    <footer className="element-footer" id="contact">
      {editing && (
        <div style={{ padding: '2rem 5vw' }}>
          <CopyGroup label={t.portfolio.groupFooterLabel}>
            <TextField label={t.portfolio.footerWhoLabel} value={c.who} onChange={(v) => set({ who: v })} placeholder={t.footer.who} full dark />
            <TextField label={t.portfolio.footerLetChatLabel} value={c.letChat} onChange={(v) => set({ letChat: v })} placeholder={t.footer.letChat} full dark />
            <ListField
              label={t.portfolio.footerSlidesLabel}
              value={c.slides}
              onChange={(v) => set({ slides: v })}
              placeholder={t.footer.slides.join('\n')}
              rows={4}
            />
            <TextField label={t.portfolio.footerEmailLabel} value={c.email} onChange={(v) => set({ email: v })} placeholder={t.footer.email} full dark />
            <TextField label={t.portfolio.footerPhoneLabel} value={c.phone} onChange={(v) => set({ phone: v })} placeholder={t.footer.phone} full dark />
            <div className="auto-grid">
              <TextField label={t.portfolio.footerCopyrightLabel} value={c.copyright} onChange={(v) => set({ copyright: v })} placeholder={t.footer.copyright} dark />
              <TextField label={t.portfolio.footerLegalLabel} value={c.legal} onChange={(v) => set({ legal: v })} placeholder={t.footer.legal} dark />
              <TextField label={t.portfolio.footerPrivacyLabel} value={c.privacy} onChange={(v) => set({ privacy: v })} placeholder={t.footer.privacy} dark />
            </div>
            <div className="auto-grid">
              <TextField label={`${t.portfolio.footerSocialLabel} (Instagram)`} value={c.social.instagram} onChange={(v) => set({ social: { ...c.social, instagram: v } })} placeholder={t.footer.instagram} dark />
              <TextField label={`${t.portfolio.footerSocialLabel} (Behance)`} value={c.social.behance} onChange={(v) => set({ social: { ...c.social, behance: v } })} placeholder={t.footer.behance} dark />
              <TextField label={`${t.portfolio.footerSocialLabel} (LinkedIn)`} value={c.social.linkedin} onChange={(v) => set({ social: { ...c.social, linkedin: v } })} placeholder={t.footer.linkedin} dark />
            </div>
            <div className="auto-grid">
              <TextField label={`${t.portfolio.footerSocialLabel} URL (Instagram)`} value={c.urls.instagram} onChange={(v) => set({ urls: { ...c.urls, instagram: v } })} placeholder="https://instagram.com/..." dark />
              <TextField label={`${t.portfolio.footerSocialLabel} URL (Behance)`} value={c.urls.behance} onChange={(v) => set({ urls: { ...c.urls, behance: v } })} placeholder="https://behance.net/..." dark />
              <TextField label={`${t.portfolio.footerSocialLabel} URL (LinkedIn)`} value={c.urls.linkedin} onChange={(v) => set({ urls: { ...c.urls, linkedin: v } })} placeholder="https://linkedin.com/in/..." dark />
            </div>
            <div className="auto-grid">
              {(Object.keys(t.footer.menu) as (keyof typeof t.footer.menu)[]).map((k) => (
                <Field key={k} label={t.portfolio.navLinkLabel}>
                  <input className="wl-input is-dark" value={c.menu[k]} onChange={(e) => setMenu(k, e.target.value)} placeholder={t.footer.menu[k]} />
                </Field>
              ))}
            </div>
          </CopyGroup>
          <CopyGroup label={t.portfolio.groupPreloaderLabel}>
            <ListField
              label={t.portfolio.namesLinesLabel}
              value={data.copy.preloader.names}
              onChange={(v) => updateCopy('preloader', { names: v })}
              placeholder={t.preloader.names.join('\n')}
              rows={6}
            />
          </CopyGroup>
        </div>
      )}

      <div className="footer-top">
        <div className="footer-left rfade">
          <SocialLink url={urlIg} label={instagram} onDark />
          <SocialLink url={urlBe} label={behance} onDark />
          <SocialLink url={urlIn} label={linkedin} onDark />
        </div>
        <div className="footer-text">
          <p className="footer-title rfade">{letChat}</p>
          <div className="footer-fadeslider rfade" data-delay="100">
            {slides.map((s, i) => (
              <div className="fade-slide" key={i}><h2 className="footer-header">{s}</h2></div>
            ))}
          </div>
          <div className="footer-contact-links rfade" data-delay="200">
            <ArrowLink label={email} href={`mailto:${email}`} onDark />
            <ArrowLink label={phone} href={waLink(phone)} newTab onDark />
          </div>
        </div>
        <div className="footer-right-spacer" />
        <div className="footer-btn rfade">
          <button className="megaarrow" onClick={onToTop} aria-label={t.footer.topAria}>
            <span className="mega-icn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
              </svg>
            </span>
          </button>
        </div>
      </div>
      <div className="footer-bottom">
        <ul className="footer-menu">
          {(['work', 'services', 'about', 'journal', 'contact'] as NavView[]).map((k) => (
            <li key={k}><a href={`#${k}`} onClick={preventNav(() => onNav(k))}>{menuLabel(k)}</a></li>
          ))}
          <li>
            <LanguageToggle />
          </li>
        </ul>
      </div>
    </footer>
  );
}