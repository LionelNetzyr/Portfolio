import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { Btn } from './Buttons';
import { preventNav } from '../../utils/events';

interface CapListProps {
  asLink?: boolean;
  listId?: string;
  onLinkClick?: () => void;
  grouped?: boolean;
}

export default function CapList({ asLink, listId, onLinkClick, grouped }: CapListProps) {
  const { t } = useLang();
  const { data, editing, setHomeServicesList } = usePortfolio();

  const list = data.home.services.list.length ? data.home.services.list : t.services.list;

  const patch = (index: number, key: 'title' | 'service', value: string) => {
    const base = data.home.services.list.length ? data.home.services.list : t.services.list;
    const next = base.map((item, i) => (i === index ? { ...item, [key]: value } : item));
    setHomeServicesList(next);
  };

  const add = () => {
    const base = data.home.services.list.length ? data.home.services.list : t.services.list;
    setHomeServicesList([...base.map((s) => ({ ...s })), { title: '', service: '' }]);
  };

  const remove = (index: number) => {
    setHomeServicesList(list.filter((_, i) => i !== index));
  };

  if (editing) {
    return (
      <div className="cap-edit">
        {list.map((s, i) => (
          <div key={i} className="cap-edit-row">
            <input className="wl-input" style={{ flex: 2 }} value={s.title} onChange={(e) => patch(i, 'title', e.target.value)} placeholder={t.portfolio.workTitleLabel} />
            <input className="wl-input" style={{ flex: 1 }} value={s.service} onChange={(e) => patch(i, 'service', e.target.value)} placeholder={t.portfolio.homeCapServiceLabel} />
            <Btn variant="danger" size="sm" onClick={() => remove(i)}>{t.portfolio.remove}</Btn>
          </div>
        ))}
        <Btn variant="filled" onClick={add}>+ {t.portfolio.addCap}</Btn>
      </div>
    );
  }

  if (grouped) {
    return <GroupedCapList list={list} />;
  }

  return (
    <div className="cap-list" id={listId}>
      {list.map((s, i) =>
        asLink ? (
          <a key={i} href="#services" className="cap-item" onClick={preventNav(onLinkClick)}>
            <span className="cap-title">{s.title}</span>
          </a>
        ) : (
          <div key={i} className="cap-item">
            <span className="cap-title">{s.title}</span>
          </div>
        ),
      )}
    </div>
  );
}

function GroupedCapList({ list }: { list: { title: string; service: string }[] }) {
  const groups: { name: string; titles: string[] }[] = [];
  for (const s of list) {
    const g = groups.find((g) => g.name === s.service);
    if (g) g.titles.push(s.title);
    else groups.push({ name: s.service, titles: [s.title] });
  }
  return (
    <div className="cap-list grouped">
      {groups.map((g) => (
        <div key={g.name} className="cap-group">
          {g.titles.map((t, i) => (
            <div key={i} className="cap-item">
              <span className="cap-title">{t}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}