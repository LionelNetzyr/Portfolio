import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { useTypewriter } from '../../hooks/useTypewriter';

export default function IntroTyped() {
  const { lang, t } = useLang();
  const { data } = usePortfolio();
  const words = data.copy.intro.words.length ? data.copy.intro.words : t.intro.typedWords;
  const wordsKey = words.join('|');

  useTypewriter(
    words,
    (text) => {
      const el = document.querySelector<HTMLElement>('.typed2');
      if (el) el.textContent = text;
    },
    { typeMs: 100, deleteMs: 20, holdMs: 2000, gapMs: 300 },
    [lang, wordsKey]
  );

  return null;
}
