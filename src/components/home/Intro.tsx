import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { CopyGroup, ListField, TextField, TextArea } from '../editing/EditFields';

export default function Intro() {
  const { t } = useLang();
  const { data, editing, updateCopy } = usePortfolio();
  const c = data.copy.intro;

  const before = c.before || t.intro.before;
  const text = c.text || t.intro.text;
  const words = c.words.length ? c.words : t.intro.typedWords;

  return (
    <>
      <section className="section is-home-intro">
        <div className="bg-intro-black"></div>
        <h2 className="intro-text rfade">
          {before} <span className="typed2">{words[0] || ''}</span><br />
          {text}
        </h2>
        <div id="text" hidden>
          {words.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
        {editing && (
          <div style={{ padding: '2rem 5vw' }}>
            <CopyGroup label={t.portfolio.groupIntroLabel}>
              <TextField label={t.portfolio.introBeforeLabel} value={c.before} onChange={(v) => updateCopy('intro', { before: v })} placeholder={t.intro.before} full />
              <TextArea label={t.portfolio.introTextLabel} value={c.text} onChange={(v) => updateCopy('intro', { text: v })} placeholder={t.intro.text} full rows={3} />
              <ListField
                label={t.portfolio.wordLinesLabel}
                value={c.words}
                onChange={(v) => updateCopy('intro', { words: v })}
                placeholder={t.intro.typedWords.join('\n')}
                rows={6}
              />
            </CopyGroup>
          </div>
        )}
      </section>
      <div className="divider-vertical intro-divider rfade"></div>
    </>
  );
}