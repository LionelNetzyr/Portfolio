import { useLang } from '../../i18n/LanguageContext';
import { preventNav } from '../../utils/events';
import LanguageToggle from './LanguageToggle';
import type { NavView } from '../../types';

interface MobileMenuProps {
  onNav: (view: NavView) => void;
}

export default function MobileMenu({ onNav }: MobileMenuProps) {
  const { t } = useLang();

  return (
    <div className="mobile-menu">
      <a className="mm-link" style={{ '--d': '.05s' } as React.CSSProperties} href="#work" onClick={preventNav(() => onNav('work'))}>{t.nav.work}</a>
      <a className="mm-link" style={{ '--d': '.15s' } as React.CSSProperties} href="#services" onClick={preventNav(() => onNav('services'))}>{t.nav.services}</a>
      <a className="mm-link" style={{ '--d': '.25s' } as React.CSSProperties} href="#about" onClick={preventNav(() => onNav('about'))}>{t.nav.about}</a>
      <a className="mm-link" style={{ '--d': '.35s' } as React.CSSProperties} href="#journal" onClick={preventNav(() => onNav('journal'))}>{t.nav.journal}</a>
      <a className="mm-link" style={{ '--d': '.45s' } as React.CSSProperties} href="#contact" onClick={preventNav(() => onNav('contact'))}>{t.nav.contact}</a>
      <div className="mm-divider" aria-hidden="true"></div>
      <div className="mm-foot">
        <LanguageToggle />
      </div>
    </div>
  );
}