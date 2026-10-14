import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { Field } from '../editing/EditFields';
import FoldCTA from '../editing/FoldCTA';
import { preventNav } from '../../utils/events';

interface JournalProps {
  onViewAll: () => void;
  onOpenArticle: (id: string) => void;
}

export default function Journal({ onViewAll, onOpenArticle }: JournalProps) {
  const { t } = useLang();
  const { data, editing, updateHome } = usePortfolio();
  const jc = data.home.journal;

  const label = jc.label || t.journal.label;
  const heading = jc.heading || t.journal.heading;
  const news = jc.news || t.journal.news;
  const readMore = jc.readMore || t.journal.readMore;
  const viewAll = jc.viewAll || t.journal.viewAll;

  const items = data.articles.slice(0, 3);
  const fallback = t.journalArticles.map((a) => ({ id: undefined as string | undefined, ...a }));
  const source = items.length ? items : fallback;

  return (
    <section className="section is-home__journal" id="journal">
      <div className="bg-journal-grey"></div>
      <div style={{ textAlign: 'center' }}>
        {editing ? (
          <div className="wl-fields" style={{ margin: '1rem 0' }}>
            <Field label={t.portfolio.homeJournalLabel} full>
              <div className="wl-row">
                <input className="wl-input wl-pair-input" value={jc.label} onChange={(e) => updateHome('journal', { label: e.target.value })} placeholder={t.journal.label} />
                <input className="wl-input wl-pair-input" value={jc.news} onChange={(e) => updateHome('journal', { news: e.target.value })} placeholder={t.journal.news} />
              </div>
              <textarea className="wl-textarea" rows={1} value={jc.heading} onChange={(e) => updateHome('journal', { heading: e.target.value })} placeholder={t.journal.heading} />
              <div className="wl-row">
                <input className="wl-input wl-pair-input" value={jc.readMore} onChange={(e) => updateHome('journal', { readMore: e.target.value })} placeholder={t.journal.readMore} />
                <input className="wl-input wl-pair-input" value={jc.viewAll} onChange={(e) => updateHome('journal', { viewAll: e.target.value })} placeholder={t.journal.viewAll} />
              </div>
            </Field>
          </div>
        ) : (
          <>
            <h6 className="rfade">{label}</h6>
            <h3 className="rfade" data-delay="100">{heading}</h3>
          </>
        )}
      </div>
      <div className="journal-list">
        {source.map((a, i) => (
          <div key={a.id ?? i} className="journal-item rfade" data-delay={i * 100}>
            <div className="j-left">
              <span>{news}</span>
              <span>-</span>
              <span>{a.date}</span>
            </div>
            {a.id ? (
              <a href="#journal" className="j-right" onClick={preventNav(() => onOpenArticle(a.id!))}>
                <h4>{a.title}</h4>
                <p className="j-excerpt">{a.excerpt}</p>
                <FoldCTA label={readMore} />
              </a>
            ) : (
              <a href="#journal" className="j-right" onClick={preventNav(() => onViewAll)}>
                <h4>{a.title}</h4>
                <p className="j-excerpt">{a.excerpt}</p>
                <FoldCTA label={readMore} />
              </a>
            )}
          </div>
        ))}
      </div>
      <div className="journal-btn rfade">
        <button className="button-background pink" onClick={onViewAll}>
          <span className="button-text">{viewAll}</span>
        </button>
      </div>
    </section>
  );
}