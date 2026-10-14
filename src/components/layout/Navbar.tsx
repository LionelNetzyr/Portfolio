import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import LanguageToggle from './LanguageToggle';
import { CopyGroup, Field } from '../editing/EditFields';
import { preventNav } from '../../utils/events';
import type { NavView } from '../../types';

interface NavbarProps {
  onToggleMenu: () => void;
  onNav: (view: NavView) => void;
  onLogoClick: () => void;
  menuOpen: boolean;
}

const LINKS: NavView[] = ['work', 'services', 'about', 'journal', 'contact'];

export default function Navbar({ onToggleMenu, onNav, onLogoClick, menuOpen }: NavbarProps) {
  const { t } = useLang();
  const { data, editing, updateCopy } = usePortfolio();
  const c = data.copy.nav;

  const label = (k: NavView) => (c[k] || t.nav[k]);

  return (
    <>
      <div id="menuBar">
        <div className="menu-inner">
          <a href="#" className="logo" onClick={preventNav(onLogoClick)}>
            Nasrul<b>.</b>
          </a>
          <ul className="nav-ul">
            {LINKS.map((k) => (
              <li key={k}><a href={`#${k}`} onClick={preventNav(() => onNav(k))}>{label(k)}</a></li>
            ))}
          </ul>
          <div className="menu-right">
            <LanguageToggle />
            <button className="menu-btn" onClick={onToggleMenu} aria-label="Menu" aria-expanded={menuOpen}>
              <i></i><i></i>
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <div className="nav-edit">
          <CopyGroup label={t.portfolio.groupNavLabel}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem 1rem' }}>
              {LINKS.map((k) => (
                <Field key={k} label={t.portfolio.navLinkLabel}>
                  <input className="wl-input" value={c[k]} onChange={(e) => updateCopy('nav', { [k]: e.target.value })} placeholder={t.nav[k]} />
                </Field>
              ))}
            </div>
          </CopyGroup>
        </div>
      )}
    </>
  );
}
