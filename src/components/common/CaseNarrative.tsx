import { useLang } from '../../i18n/LanguageContext';
import { isFlagship } from '../../data/portfolio';
import type { PortfolioWork } from '../../data/portfolio';

/** Problem → Goal → Solution → Result narrative. Renders nothing unless flagship. */
export default function CaseNarrative({ work }: { work: PortfolioWork }) {
  const { t } = useLang();
  if (!isFlagship(work)) return null;
  const rows: [string, string][] = [
    [t.case.problem, work.problem!],
    [t.case.goal, work.goal!],
    [t.case.solution, work.solution!],
    [t.case.result, work.result!],
  ];
  return (
    <div>
      {rows.map(([label, text]) => (
        <p key={label} className="reel-desc">
          <b>{label}: </b>
          {text}
        </p>
      ))}
    </div>
  );
}
