import { useLang } from '../../i18n/LanguageContext';
import { isFlagship } from '../../data/portfolio';
import type { PortfolioWork } from '../../data/portfolio';
import { formatWorkKicker } from '../../utils/media';
import CaseNarrative from '../common/CaseNarrative';
import CaseModuleCard from './CaseModuleCard';

interface ProjectFlagshipsProps {
  works: PortfolioWork[];
  onOpen: (id: string) => void;
}

/** Flagship case studies of one project, as case study modules. Renders nothing when none. */
export default function ProjectFlagships({ works, onOpen }: ProjectFlagshipsProps) {
  const { t } = useLang();
  const items = works.filter(isFlagship);
  if (items.length === 0) return null;
  return (
    <section className="project-flagships">
      {items.map((w, i) => (
        <CaseModuleCard
          key={w.id}
          label={t.flagship.label}
          title={w.title}
          body={<CaseNarrative work={w} />}
          meta={formatWorkKicker(w)}
          thumb={w.thumb}
          cta={t.flagship.openCase}
          index={i}
          onOpen={() => onOpen(w.id)}
        />
      ))}
    </section>
  );
}
