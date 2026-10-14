import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import type { Copy } from '../../data/portfolio';

type PageKey = keyof Copy['pages'];

export function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <label className={`wl-field${full ? ' is-full' : ''}`}>
      <span className="wl-label">{label}</span>
      {children}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  full,
  pair,
  dark,
  style,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  full?: boolean;
  pair?: boolean;
  dark?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <Field label={label} full={full}>
      <input
        className={['wl-input', pair && 'wl-pair-input', dark && 'is-dark'].filter(Boolean).join(' ')}
        style={style}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  full,
  rows = 2,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  full?: boolean;
  rows?: number;
}) {
  return (
    <Field label={label} full={full}>
      <textarea
        className="wl-textarea"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </Field>
  );
}

export function ListField({  label,
  value,
  onChange,
  placeholder,
  rows = 8,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  rows?: number;
}) {
  const toLines = (v: string[]) => v.join('\n');
  const toArray = (s: string) => s.split('\n').filter((l) => l.length > 0);

  return (
    <Field label={label} full>
      <textarea
        className="wl-textarea"
        rows={rows}
        value={toLines(value)}
        placeholder={placeholder}
        onChange={(e) => onChange(toArray(e.target.value))}
      />
    </Field>
  );
}

export function CopyGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="wl-section">
      <div className="wl-section-head">
        <span>{label}</span>
      </div>
      {children}
    </div>
  );
}

const PAGE_PLACEHOLDERS: Record<PageKey, 'work' | 'servicesPage' | 'aboutPage' | 'journalPage' | 'contactPage'> = {
  work: 'work',
  services: 'servicesPage',
  about: 'aboutPage',
  journal: 'journalPage',
  contact: 'contactPage',
};

export function PageHeaderEdit({ pageKey }: { pageKey: PageKey }) {
  const { t } = useLang();
  const { data, updateCopy } = usePortfolio();
  const ph = data.copy.pages[pageKey];
  const phKey = PAGE_PLACEHOLDERS[pageKey];
  const phText = t[phKey];

  const patch = (field: 'label' | 'heading', value: string) =>
    updateCopy('pages', { [pageKey]: { ...ph, [field]: value } });

  return (
    <>
      <CopyGroup label={t.portfolio.groupPagesLabel}>
        <TextField label={t.portfolio.pageLabelLabel} value={ph.label} onChange={(v) => patch('label', v)} placeholder={phText.label} />
        <TextField label={t.portfolio.pageHeadingLabel} value={ph.heading} onChange={(v) => patch('heading', v)} placeholder={phText.heading} full />
      </CopyGroup>
      <CopyGroup label={t.portfolio.groupCaseLabel}>
        <TextField label={t.portfolio.caseBackLabel} value={data.copy.case.back} onChange={(v) => updateCopy('case', { back: v })} placeholder={t.case.back} />
      </CopyGroup>
    </>
  );
}
