import { useMemo } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { pick } from '../../hooks/usePageCopy';
import CaseDetail from './CaseDetail';

interface JournalDetailProps {
  articleId: string;
  onBack: () => void;
  onNavContact: () => void;
}

export default function JournalDetail({ articleId, onBack, onNavContact }: JournalDetailProps) {
  const { t } = useLang();
  const { data } = usePortfolio();
  const back = pick(data.copy.case.back, t.case.back);
  const news = data.copy.journalPage.news || t.journalPage.news;
  const ctaLink = data.copy.contactPage.ctaLink || t.contactPage.ctaLink;

  const article = useMemo(() => data.articles.find((a) => a.id === articleId) ?? null, [data.articles, articleId]);
  const paragraphs = article?.body ? article.body.split('\n') : undefined;

  return (
    <CaseDetail
      found={Boolean(article)}
      back={back}
      kicker={
        article ? (
          <>
            {article.category || news} <span className="pd-meta">{article.date}</span>
          </>
        ) : (
          ''
        )
      }
      title={article?.title ?? '-'}
      media={article ? { mode: 'cover', src: article.cover } : { mode: 'none' }}
      desc={article?.excerpt ?? ''}
      paragraphs={paragraphs && paragraphs.length ? paragraphs : undefined}
      ctaLabel={ctaLink}
      onBack={onBack}
      onNavContact={onNavContact}
      blackAnim="p-anim d2"
      processAnim="p-anim d4"
    />
  );
}