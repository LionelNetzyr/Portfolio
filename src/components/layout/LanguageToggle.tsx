import { useLang } from '../../i18n/LanguageContext';

export default function LanguageToggle() {
  const { lang, setLang } = useLang();

  return (
    <span className="lang" data-lang-toggle onClick={(e) => e.stopPropagation()}>
      <b
        className={`lang-en${lang === 'en' ? ' active' : ''}`}
        onClick={(e) => { e.stopPropagation(); setLang('en'); }}
      >en</b>
      <b
        className={`lang-id${lang === 'id' ? ' active' : ''}`}
        onClick={(e) => { e.stopPropagation(); setLang('id'); }}
      >id</b>
    </span>
  );
}
