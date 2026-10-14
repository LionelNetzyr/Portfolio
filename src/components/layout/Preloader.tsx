import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';

export default function Preloader() {
  const { t } = useLang();
  const { data } = usePortfolio();
  const names = data.copy.preloader.names.length ? data.copy.preloader.names : t.preloader.names;

  return (
    <>
      <div id="preGrey" aria-hidden="true">
        <div id="preBlack"></div>
        <h3 id="preTitle">
          Who is <span className="circ">Nasrul </span>
          <span className="typed-pre"></span>?
        </h3>
      </div>
      <div id="names-pre" hidden>
        {names.map((n, i) => (
          <p key={i}>{n}</p>
        ))}
      </div>
    </>
  );
}