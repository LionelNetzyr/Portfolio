import BackLink from './BackLink';

interface NotFoundViewProps {
  back: string;
  onBack: () => void;
  /** Route-level 404 passes a code and an explanation; inner misses keep the dash. */
  code?: string;
  note?: string;
}

export default function NotFoundView({ back, onBack, code, note }: NotFoundViewProps) {
  return (
    <div className="page-view">
      <div className="case-col" style={{ paddingTop: '16vw' }}>
        <BackLink label={back} onBack={onBack} />
        <h1 className="case-title p-anim d1">{code ?? '-'}</h1>
        {note && <p className="case-note p-anim d2">{note}</p>}
      </div>
    </div>
  );
}
