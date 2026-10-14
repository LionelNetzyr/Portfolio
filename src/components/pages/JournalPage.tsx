import { useMemo, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { usePageCopy, pick } from '../../hooks/usePageCopy';
import PageHeader from './PageHeader';
import PageCta from '../common/PageCta';
import EmptyState from '../common/EmptyState';
import WlToolbar from '../common/WlToolbar';
import WlAddBar from '../common/WlAddBar';
import { CopyGroup, Field, PageHeaderEdit, TextField, TextArea } from '../editing/EditFields';
import { Chip, Btn } from '../editing/Buttons';
import FoldCTA from '../editing/FoldCTA';
import { handleCardKey } from '../../utils/events';
import type { PortfolioArticle } from '../../data/portfolio';
import type { NavView } from '../../types';

const PER_PAGE = 3;

interface JournalPageProps {
  onHomeClick: () => void;
  onNav: (view: NavView) => void;
  onOpenArticle: (id: string) => void;
}

function ArticleRow({ article, news, readMore, onOpen, editing, updateArticle, removeArticle }: { article: PortfolioArticle; news: string; readMore: string; onOpen: () => void; editing: boolean; updateArticle: (id: string, patch: Partial<PortfolioArticle>) => void; removeArticle: (id: string) => void }) {
  const { t } = useLang();

  if (editing) {
    return (
      <div className="wl-fields" style={{ margin: '1rem 0' }}>
        <TextField label={t.portfolio.workTitleLabel} value={article.title} onChange={(v) => updateArticle(article.id, { title: v })} placeholder={t.portfolio.workTitleLabel} />
        <TextField label={t.portfolio.workCategoryLabel} value={article.category} onChange={(v) => updateArticle(article.id, { category: v })} placeholder={t.portfolio.workCategoryLabel} />
        <TextField label={t.journalPage.dateLabel} value={article.date} onChange={(v) => updateArticle(article.id, { date: v })} placeholder={t.journalPage.dateLabel} />
        <TextField label={t.journalPage.coverLabel} value={article.cover ?? ''} onChange={(v) => updateArticle(article.id, { cover: v })} placeholder={t.journalPage.coverLabel} />
        <TextArea label={t.journalPage.excerptLabel} value={article.excerpt} onChange={(v) => updateArticle(article.id, { excerpt: v })} placeholder={t.journalPage.excerptLabel} full />
        <TextArea label={t.journalPage.bodyLabel} value={article.body} onChange={(v) => updateArticle(article.id, { body: v })} placeholder={t.journalPage.bodyLabel} full rows={5} />
        <Btn variant="danger" size="sm" onClick={() => removeArticle(article.id)}>
          {t.portfolio.remove}
        </Btn>
      </div>
    );
  }

  return (
    <div
      className="journal-item rfade"
      role="button"
      tabIndex={0}
      style={{ cursor: 'pointer' }}
      onClick={onOpen}
      onKeyDown={handleCardKey(onOpen)}
    >
      <div className="j-left">
        <span>{article.category || news}</span>
        <span>-</span>
        <span>{article.date}</span>
      </div>
        <div className="j-right">
        <h4>{article.title}</h4>
        <p className="j-excerpt">{article.excerpt}</p>
        <FoldCTA label={readMore} />
      </div>
    </div>
  );
}

export default function JournalPage({ onHomeClick, onNav, onOpenArticle }: JournalPageProps) {
  const { data, editing, updateCopy, addArticle, updateArticle, removeArticle } = usePortfolio();
  const { cp, t, pageHeader, back } = usePageCopy('journal');
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(PER_PAGE);

  const label = pick(pageHeader.label, t.journalPage.label);
  const heading = pick(pageHeader.heading, t.journalPage.heading);
  const filterAll = pick(cp.journalPage.filterAll, t.journalPage.filterAll);
  const news = pick(cp.journalPage.news, t.journalPage.news);
  const loadMore = pick(cp.journalPage.loadMore, t.journalPage.loadMore);
  const ctaTitle = pick(cp.contactPage.ctaTitle, t.contactPage.ctaTitle);
  const ctaLink = pick(cp.contactPage.ctaLink, t.contactPage.ctaLink);
  const readMore = pick(data.home.journal.readMore, t.journal.readMore);

  const categories = useMemo(() => {
    return data.articles.reduce<string[]>((acc, a) => {
      const c = a.category.trim();
      if (c && !acc.includes(c)) acc.push(c);
      return acc;
    }, []);
  }, [data.articles]);

  const filtered = useMemo(() => {
    return filter === 'all' ? data.articles : data.articles.filter((a) => a.category === filter);
  }, [data.articles, filter]);

  const resetLimit = (next: string) => {
    setFilter(next);
    setLimit(PER_PAGE);
  };

  const visible = filtered.slice(0, limit);
  const showChips = editing || categories.length > 0;

  return (
    <div className="page-view">
      <PageHeader label={label} title={heading} onBack={onHomeClick} backLabel={back} />

      {editing && (
        <Field label={t.portfolio.groupJournalLabel} full>
          <PageHeaderEdit pageKey="journal" />
          <CopyGroup label={t.portfolio.groupJournalLabel}>
            <TextField label={t.portfolio.filterAllLabel} value={cp.journalPage.filterAll} onChange={(v) => updateCopy('journalPage', { filterAll: v })} placeholder={t.journalPage.filterAll} />
            <TextField label={t.portfolio.newsLabel} value={cp.journalPage.news} onChange={(v) => updateCopy('journalPage', { news: v })} placeholder={t.journalPage.news} />
            <TextField label={t.portfolio.loadMoreLabel} value={cp.journalPage.loadMore} onChange={(v) => updateCopy('journalPage', { loadMore: v })} placeholder={t.journalPage.loadMore} />
            <TextField label={t.portfolio.ctaTitleLabel} value={cp.contactPage.ctaTitle} onChange={(v) => updateCopy('contactPage', { ctaTitle: v })} placeholder={t.contactPage.ctaTitle} />
            <TextField label={t.portfolio.ctaLinkLabel} value={cp.contactPage.ctaLink} onChange={(v) => updateCopy('contactPage', { ctaLink: v })} placeholder={t.contactPage.ctaLink} />
          </CopyGroup>
        </Field>
      )}

      {showChips && (
        <div className="wl-chips rfade">
          <Chip active={filter === 'all'} onClick={() => resetLimit('all')}>
            {filterAll}
          </Chip>
          {categories.map((c) => (
            <Chip key={c} active={filter === c} onClick={() => resetLimit(c)}>
              {c}
            </Chip>
          ))}
        </div>
      )}

      <WlToolbar count={filtered.length} editing={editing} hint={t.portfolio.hint} />

      {data.articles.length === 0 ? (
        <EmptyState message={t.portfolio.emptyArticles} addLabel={t.portfolio.addArticle} onAdd={addArticle} />
      ) : (
        <>
          <div className="journal-list">
            {visible.map((a) => (
              <ArticleRow key={a.id} article={a} news={news} readMore={readMore} onOpen={() => onOpenArticle(a.id)} editing={editing} updateArticle={updateArticle} removeArticle={removeArticle} />
            ))}
          </div>

          {editing && (
            <WlAddBar label={t.portfolio.addArticle} onAdd={addArticle} />
          )}

          {!editing && visible.length < filtered.length && (
            <div className="journal-btn rfade">
              <button type="button" className="button-background transparent" onClick={() => setLimit((l) => l + PER_PAGE)}>
                <span className="button-text">{loadMore}</span>
              </button>
            </div>
          )}
        </>
      )}

      <PageCta title={ctaTitle} label={ctaLink} onClick={() => onNav('contact')} />

    </div>
  );
}