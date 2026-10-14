import { useMemo } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { pick } from '../../hooks/usePageCopy';
import { formatWorkKicker } from '../../utils/media';
import CaseDetail from './CaseDetail';

interface ProjectDetailProps {
  workId: string;
  onOpenWork: (id: string) => void;
  onOpenProject: (id: string) => void;
  onBack: () => void;
  onNavContact: () => void;
}

export default function ProjectDetail({ workId, onOpenWork, onOpenProject, onBack, onNavContact }: ProjectDetailProps) {
  const { t } = useLang();
  const { data } = usePortfolio();
  const ccase = data.copy.case;
  const back = pick(ccase.back, t.case.back);
  const aboutProject = ccase.aboutProject || t.case.aboutProject;
  const contribution = ccase.contribution || t.case.contribution;
  const ctaLink = data.copy.contactPage.ctaLink || t.contactPage.ctaLink;

  // legacy flat ids ("1".."140") resolve to nested works ("au-1"..)
  const resolvedId = /^\d+$/.test(workId) ? `au-${workId}` : workId;
  const allWorks = useMemo(
    () => data.projects.flatMap((p) => p.works),
    [data.projects]
  );
  const work = useMemo(() => {
    return allWorks.find((x) => x.id === resolvedId) ?? null;
  }, [allWorks, resolvedId]);

  // owner project of this work (for back-to-list + feed scope)
  const owner = useMemo(
    () => data.projects.find((p) => p.works.some((w) => w.id === resolvedId)) ?? null,
    [data.projects, resolvedId]
  );

  // works of the owner project (feed scope)
  const scopeWorks = useMemo(() => (owner ? owner.works : []), [owner]);

  // article feed: all videos of the same category, current video first
  const moreWorks = useMemo(() => {
    if (!work) return [];
    const cat = (work.category || '').trim();
    const same = scopeWorks.filter((w) => (w.category || '').trim() === cat);
    return [work, ...same.filter((w) => w.id !== work.id)];
  }, [work, scopeWorks]);

  return (
    <CaseDetail
      found={Boolean(work)}
      back={back}
      kicker={work ? formatWorkKicker(work) : ''}
      title={work?.title ?? '-'}
      media={work ? { mode: 'auto', src: work.src, thumb: work.thumb, views: work.views, url: work.url, type: work.type } : { mode: 'none' }}
      descLabel={aboutProject}
      desc={work?.description ?? ''}
      body={work?.process}
      processLabel={contribution}
      ctaLabel={ctaLink}
      moreLabel={t.case.moreVideos}
      moreWorks={moreWorks}
      onOpenWork={onOpenWork}
      onBack={owner ? () => onOpenProject(owner.id) : onBack}
      onNavContact={onNavContact}
    />
  );
}