import { useCallback, useEffect, useRef, useState } from 'react';
import type { PortfolioWork } from '../../data/portfolio';
import { useLang } from '../../i18n/LanguageContext';
import { fmtViews, resolveMediaMode } from '../../utils/media';
import { prefersReducedMotion } from '../../utils/scroll';
import { WlPlaceholder } from '../common/WlMedia';
import ArrowLink from '../common/ArrowLink';

/**
 * Large featured player for the project showcase. Shares the site-wide player
 * presentation on the stage: curtain reveal on scroll-in, outline play icon
 * with pause glyph, dim shade, and exclusive play (only one plays at a time).
 */
interface ShowcasePlayerProps {
  work: PortfolioWork;
  intro?: string;
  result?: string;
  ctaLabel?: string;
  onCta?: () => void;
  feedId?: string;
  activeFeedId?: string | null;
  onPlayed?: (id: string) => void;
  staggerDelay?: number;
  /** Stage only: the editorial layout supplies its own caption around it. */
  bare?: boolean;
}

export default function ShowcasePlayer({ work, intro, result, ctaLabel, onCta, feedId, activeFeedId, onPlayed, staggerDelay = 0, bare = false }: ShowcasePlayerProps) {
  const { t } = useLang();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const curtainRevealed = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  const isVideo = resolveMediaMode(work) === 'video' && work.src;
  const views = fmtViews(work.views);
  const wid = feedId ?? work.id;
  const chipLabel = work.performa || work.jenis || undefined;

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => setPlaying(false));
    } else {
      v.pause();
    }
  }, []);

  // Exclusive play: pause whenever another showcase player starts.
  useEffect(() => {
    if (activeFeedId === undefined || activeFeedId === null) return;
    if (activeFeedId !== wid) {
      const v = videoRef.current;
      if (v && !v.paused) v.pause();
    }
  }, [activeFeedId, wid]);

  // Curtain reveal wipe on scroll-in (same as the case video player).
  useEffect(() => {
    if (!isVideo) return;
    const el = stageRef.current;
    const curtain = curtainRef.current;
    if (!el || !curtain || curtainRevealed.current) return;

    if (prefersReducedMotion()) {
      curtain.style.display = 'none';
      setReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !curtainRevealed.current) {
            curtainRevealed.current = true;
            observer.disconnect();
            setTimeout(() => {
              curtain.classList.add('grow');
              setTimeout(() => setReady(true), 400);
              setTimeout(() => {
                curtain.classList.add('shrink');
                setTimeout(() => {
                  if (curtain) curtain.style.display = 'none';
                }, 900);
              }, 550);
            }, staggerDelay);
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [isVideo, staggerDelay]);

  const stageClass = [
    'scp-stage',
    isVideo ? 'player' : '',
    ready ? 'is-ready' : '',
    playing ? 'is-playing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <figure className={bare ? 'scp is-bare' : 'scp'}>
      {bare ? null : (
        <div className="scp-mobile-head">
          <span className="scp-kicker">{work.jenis || work.category}</span>
          <h4 className="scp-title">{work.title}</h4>
          {views && <span className="scp-views">{views} {t.case.viewsWord}</span>}
        </div>
      )}

      <div
        ref={stageRef}
        className={stageClass}
        onClick={(e) => {
          if (!isVideo) return;
          if ((e.target as HTMLElement).closest('.play')) return;
          toggle();
        }}
        onKeyDown={
          isVideo
            ? (e) => {
                if (e.key === ' ' || e.key === 'k') {
                  e.preventDefault();
                  toggle();
                }
              }
            : undefined
        }
        role={isVideo ? 'button' : undefined}
        tabIndex={isVideo ? 0 : undefined}
        aria-label={isVideo ? work.title : undefined}
      >
        {isVideo ? (
          <video
            ref={videoRef}
            src={work.src}
            title={work.title}
            playsInline
            loop
            preload="metadata"
            poster={work.thumb}
            onPlay={() => {
              setPlaying(true);
              if (wid && onPlayed) onPlayed(wid);
            }}
            onPause={() => setPlaying(false)}
            onPlaying={() => setPlaying(true)}
          ></video>
        ) : work.thumb ? (
          <img src={work.thumb} alt={work.title} loading="lazy" />
        ) : (
          <WlPlaceholder />
        )}

        {isVideo && <div className="shade"></div>}
        {isVideo && <div ref={curtainRef} className="player-curtain" aria-hidden="true"></div>}
        {isVideo && chipLabel && <span className="chip">{chipLabel}</span>}

        {isVideo && (
          <button
            type="button"
            className="play"
            aria-label={playing ? t.case.playPause : t.case.playVideo}
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
          >
            <svg className="i-play" viewBox="0 0 24 24">
              <polygon points="6,3 20,12 6,21" />
            </svg>
            <svg className="i-pause" viewBox="0 0 24 24">
              <rect x="5" y="4" width="4.5" height="16" />
              <rect x="14.5" y="4" width="4.5" height="16" />
            </svg>
          </button>
        )}
      </div>

      {!bare && (
        <figcaption className="scp-cap">
          <div className="scp-desktop-head">
            <span className="scp-kicker">{work.jenis || work.category}</span>
            <h4 className="scp-title">{work.title}</h4>
            {views && <span className="scp-views">{views} {t.case.viewsWord}</span>}
          </div>
          {intro && <p className="psc-intro">{intro}</p>}
          {result && <p className="psc-result">{result}</p>}
          {ctaLabel && onCta && (
            <div className="psc-cta">
              <ArrowLink label={ctaLabel} onClick={onCta} extraClass="btn-a" />
            </div>
          )}
        </figcaption>
      )}
    </figure>
  );
}