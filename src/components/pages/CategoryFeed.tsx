import { useMemo, useRef, useState } from 'react';
import type { PortfolioWork } from '../../data/portfolio';
import { CAMPAIGN_DESCS } from '../../data/seed';
import { workTema } from '../../data/themes';
import { useLang } from '../../i18n/LanguageContext';
import { usePortfolio } from '../../store/PortfolioContext';
import { formatWorkKicker, resolveMediaMode } from '../../utils/media';
import { useMediaProbe } from '../../hooks/useMediaProbe';
import CaseVideoPlayer from '../detail/CaseVideoPlayer';
import { WlPlaceholder } from '../common/WlMedia';
import CaseNarrative from '../common/CaseNarrative';
import { preventNav } from '../../utils/events';

interface FeedMediaProps {
  work: PortfolioWork;
  index: number;
  activeFeedId: string | null;
  onPlayed: (id: string) => void;
  onProbe?: (w: number, h: number) => void;
  fit?: 'cover' | 'contain';
  aspectRatio?: string;
}

function FeedMedia({ work, index, aspectRatio = '9 / 16', activeFeedId, onPlayed, onProbe, fit = 'cover' }: FeedMediaProps) {
  const { driveEmbed } = usePortfolio();
  const chipLabel = work.performa || work.jenis || undefined;

  // Stagger reveal delay: column 0 = 0ms, column 1 = 220ms, column 2 = 440ms
  const staggerDelay = (index % 3) * 220;

  if (resolveMediaMode(work) === 'video' && work.src) {
    return (
      <CaseVideoPlayer
        src={work.src}
        title={work.title}
        thumb={work.thumb}
        views={work.views}
        chipLabel={chipLabel}
        staggerDelay={staggerDelay}
        preload="metadata"
        feedId={work.id}
        activeFeedId={activeFeedId}
        onPlayed={onPlayed}
        onProbe={onProbe}
        fit={fit}
        aspectRatio={aspectRatio}
      />
    );
  }
  if (resolveMediaMode(work) === 'iframe' && work.src) {
    return (
      <figure className="player cp-player" data-fit={fit} style={{ aspectRatio }}>
        <div className="media">
          <iframe
            src={driveEmbed(work.src)}
            title={work.title}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        {chipLabel && <span className="chip">{chipLabel}</span>}
      </figure>
    );
  }
  if (work.thumb) {
    return (
      <figure className="player cp-player" data-fit={fit} style={{ aspectRatio }}>
        <div className="media">
          <img src={work.thumb} alt={work.title} loading="lazy" />
        </div>
        {chipLabel && <span className="chip">{chipLabel}</span>}
      </figure>
    );
  }
  return (
    <figure className="player cp-player">
      <WlPlaceholder />
    </figure>
  );
}

interface ReelCardProps {
  work: PortfolioWork;
  index: number;
  activeFeedId: string | null;
  onPlayed: (id: string) => void;
  onOpen: () => void;
}

function ReelCard({ work, index, activeFeedId, onPlayed, onOpen }: ReelCardProps) {
  const { t } = useLang();
  const { aspect, onProbe, fit } = useMediaProbe('portrait');
  // Rasio awal = tema default vertikal; hanya diubah oleh dimensi video ASLI (probe).

  const kicker = formatWorkKicker(work);

  return (
    <article className="reel">
      <FeedMedia
        work={work}
        index={index}
        aspectRatio={aspect}
        activeFeedId={activeFeedId}
        onPlayed={onPlayed}
        fit={fit}
        onProbe={onProbe}
      />
      {kicker && <span className="reel-label">{kicker}</span>}
      <h3 className="reel-title">
        <a href="#" onClick={preventNav(onOpen)}>
          {work.title}
        </a>
      </h3>
      <CaseNarrative work={work} />
      {work.description && <p className="reel-desc">{work.description}</p>}
      {work.url ? (
        <a
          className="text-link reel-link"
          href={work.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.case.viewOriginal} <span className="cp-arr">↗</span>
        </a>
      ) : (
        <a
          className="text-link reel-link"
          href="#"
          onClick={preventNav(onOpen)}
        >
          {t.case.viewOriginal} <span>→</span>
        </a>
      )}
    </article>
  );
}

interface ReelGroupProps {
  name: string;
  items: PortfolioWork[];
  activeFeedId: string | null;
  onPlayed: (id: string) => void;
  onOpenWork: (id: string) => void;
}

function ReelGroup({ name, items, activeFeedId, onPlayed, onOpenWork }: ReelGroupProps) {
  const { t } = useLang();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const syncCarousel = () => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.reel'));
    if (cards.length === 0) return;
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
    const idx = Math.min(Math.max(Math.round(track.scrollLeft / step), 0), cards.length - 1);
    setActiveIdx(idx);
  };

  const scrollToCard = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.reel'));
    if (cards[idx]) {
      track.scrollTo({ left: cards[idx].offsetLeft - track.offsetLeft - 18, behavior: 'smooth' });
    }
  };

  const currentCountStr = String(activeIdx + 1).padStart(2, '0');
  const totalCountStr = String(items.length).padStart(2, '0');
  const sharedDesc =
    CAMPAIGN_DESCS[name]
    || CAMPAIGN_DESCS[(items[0]?.campaign || '').trim()]
    || CAMPAIGN_DESCS[(items[0]?.category || '').trim()]
    || '';

  return (
    <section className="reels" id={name ? `group-${name.toLowerCase().replace(/\s+/g, '-')}` : undefined}>
      <div className="reels-head">
        <div>
          <span className="kicker">reels / portrait 9:16</span>
          <h2>{name || t.case.selectedReels}</h2>
        </div>
        <div className="reels-head-right">
          <span className="counter">{currentCountStr} / {totalCountStr}</span>
        </div>
      </div>

      <div
        ref={trackRef}
        className="reels-track"
        onScroll={syncCarousel}
      >
        {items.map((w, idx) => (
          <ReelCard
            key={w.id}
            work={w}
            index={idx}
            activeFeedId={activeFeedId}
            onPlayed={onPlayed}
            onOpen={() => onOpenWork(w.id)}
          />
        ))}
      </div>

      {items.length > 1 && (
        <div className="reels-dots">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              className={i === activeIdx ? 'on' : ''}
              aria-label={`Reel ${i + 1}`}
              onClick={() => scrollToCard(i)}
            />
          ))}
        </div>
      )}

      {items.length > 1 && <p className="swipe-hint">{t.case.swipeHint}</p>}

      {sharedDesc && <p className="article-desc" style={{ marginTop: '24px' }}>{sharedDesc}</p>}
    </section>
  );
}

interface CategoryFeedProps {
  works: PortfolioWork[];
  groupBy?: 'category' | 'campaign' | 'tema' | 'none';
  onOpenWork: (id: string) => void;
  activeFeedId?: string | null;
  onPlayed?: (id: string) => void;
}

export default function CategoryFeed({ works, groupBy, onOpenWork, activeFeedId: controlledId, onPlayed: controlledPlayed }: CategoryFeedProps) {
  const [internalId, setInternalId] = useState<string | null>(null);
  const activeFeedId = controlledId !== undefined ? controlledId : internalId;
  const handlePlayed = controlledPlayed ?? setInternalId;

  const mode = groupBy ?? 'none';

  const groups = useMemo(() => {
    if (mode === 'none') return [{ name: '', items: works }];
    const order: string[] = [];
    const map = new Map<string, PortfolioWork[]>();
    for (const w of works) {
      const key = mode === 'tema'
        ? workTema(w)
        : mode === 'campaign'
          ? ((w.campaign || '').trim() || (w.category || '').trim() || 'Lainnya')
          : ((w.category || '').trim() || 'Lainnya');
      if (!map.has(key)) {
        map.set(key, []);
        order.push(key);
      }
      map.get(key)!.push(w);
    }
    return order.map((name) => ({ name, items: map.get(name)! }));
  }, [works, mode]);

  return (
    <div>
      {groups.map((g) => (
        <ReelGroup
          key={g.name || 'all'}
          name={g.name}
          items={g.items}
          activeFeedId={activeFeedId}
          onPlayed={handlePlayed}
          onOpenWork={onOpenWork}
        />
      ))}
    </div>
  );
}
