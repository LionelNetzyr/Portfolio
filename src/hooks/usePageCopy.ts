import { useLang } from '../i18n/LanguageContext';
import { usePortfolio } from '../store/PortfolioContext';
import type { Copy } from '../data/portfolio';

type PageCopyKey = keyof Copy['pages'];

/** "override else translation" fallback used all over page components. */
export function pick(copyVal: string, tVal: string): string {
  return copyVal || tVal;
}

/** Shared page prologue: copy root, page header copy, translated back label. */
export function usePageCopy(page: PageCopyKey) {
  const { t } = useLang();
  const { data } = usePortfolio();
  const cp = data.copy;
  return {
    cp,
    t,
    pageHeader: cp.pages[page],
    back: pick(cp.case.back, t.case.back),
  };
}
