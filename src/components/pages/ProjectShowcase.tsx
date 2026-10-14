import { useMemo, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { PortfolioWork } from '../../data/portfolio';
import { CATEGORY_SHOWCASE } from '../../data/seed';
import { resolveMediaMode } from '../../utils/media';
import ShowcasePlayer from './ShowcasePlayer';

interface ProjectShowcaseProps {
  works: PortfolioWork[];
  categories: string[];
  onSelectCategory: (cat: string) => void;
  moreLabel: string;
}

/** Best video of a category = highest views, fallback to the first work. */
function bestOf(works: PortfolioWork[], category: string): PortfolioWork | undefined {
  const pool = works.filter((w) => w.category === category);
  if (pool.length === 0) return undefined;
  return pool.reduce((best, w) => ((w.views ?? 0) > (best.views ?? 0) ? w : best), pool[0]);
}

export default function ProjectShowcase({ works, categories, onSelectCategory, moreLabel }: ProjectShowcaseProps) {
  // Only categories that have showcase copy AND a playable/visual work render.
  const blocks = useMemo(
    () =>
      categories
        .map((c) => ({ category: c, copy: CATEGORY_SHOWCASE[c], work: bestOf(works, c) }))
        .filter((b): b is { category: string; copy: { heading: string; intro: string; result: string; headingEn?: string; introEn?: string; resultEn?: string }; work: PortfolioWork } =>
          Boolean(b.copy && b.work && (b.work.thumb || resolveMediaMode(b.work) === 'video'))
        ),
    [works, categories]
  );

  const [activeFeedId, setActiveFeedId] = useState<string | null>(null);
  const { lang } = useLang();
  const handlePlayed = (id: string) => setActiveFeedId(id);

  if (blocks.length === 0) return null;

  return (
    <div className="psc">
      {blocks.map(({ category, copy, work }, i) => (
        <section key={category} className="psc-block rfade" data-delay={i * 80}>
          <header className="psc-head">
            <h6 className="psc-kicker">{category}</h6>
            <span className="psc-rule" />
          </header>

          <ShowcasePlayer
            work={work}
            intro={lang === 'en' ? (copy.introEn ?? copy.intro) : copy.intro}
            result={lang === 'en' ? (copy.resultEn ?? copy.result) : copy.result}
            ctaLabel={`${moreLabel} · ${category}`}
            onCta={() => onSelectCategory(category)}
            feedId={`showcase-${work.id}`}
            activeFeedId={activeFeedId}
            onPlayed={handlePlayed}
            staggerDelay={i * 120}
          />
        </section>
      ))}
    </div>
  );
}
