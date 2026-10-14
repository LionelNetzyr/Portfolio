import BackLink from '../common/BackLink';

interface PageHeaderProps {
  label: string;
  title: string;
  onBack?: () => void;
  backLabel?: string;
}

export default function PageHeader({ label, title, onBack, backLabel }: PageHeaderProps) {
  // Same multi-line handling as the home hero: a newline in the copy becomes a
  // <br>, so authors control where the heading breaks.
  const titleLines = title.split('\n').map((s) => s.trim()).filter(Boolean);
  return (
    <div className="page-head-wrap">
      {onBack && (
        <div className="page-back">
          <BackLink label={backLabel} onBack={onBack} />
        </div>
      )}
      <div className="page-head">
        <h6 className="rfade">{label}</h6>
        <h1 className="page-title rfade" data-delay="100">
          {titleLines.map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}
