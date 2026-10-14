import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { translations } from './translations';
import type { Lang, Translations } from './types';

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('nsrl.lang');
      if (saved === 'en' || saved === 'id') return saved;
    } catch { /* ignore storage error */ }
    return 'id';
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    document.documentElement.lang = l === 'en' ? 'en' : 'id';
    try {
      localStorage.setItem('nsrl.lang', l);
    } catch { /* ignore storage error */ }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = translations[lang] ?? translations.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}
