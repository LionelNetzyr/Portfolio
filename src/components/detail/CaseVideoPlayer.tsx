import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { fmtViews } from '../../utils/media';
import { prefersReducedMotion } from '../../utils/scroll';

interface CaseVideoPlayerProps {
  src: string;
  title: string;
  thumb?: string;
  views?: number;
  chipLabel?: string;
  staggerDelay?: number;
  onProbe?: (videoWidth: number, videoHeight: number) => void;
  preload?: 'none' | 'metadata' | 'auto';
  feedId?: string;
  activeFeedId?: string | null;
  onPlayed?: (id: string) => void;
  fit?: 'cover' | 'contain';
  aspectRatio?: string;
}

function fmt(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function CaseVideoPlayer({
  src,
  title,
  thumb,
  views,
  chipLabel,
  staggerDelay = 0,
  onProbe,
  preload = 'metadata',
  feedId,
  activeFeedId,
  onPlayed,
  fit = 'cover',
  aspectRatio = '9 / 16',
}: CaseVideoPlayerProps) {
  const { t } = useLang();
  const playerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const curtainRevealed = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  useEffect(() => {
    if (feedId === undefined || activeFeedId === undefined || activeFeedId === null) return;
    if (activeFeedId !== feedId) {
      const v = videoRef.current;
      if (v && !v.paused) v.pause();
    }
  }, [activeFeedId, feedId]);

  // Curtain reveal wipe on scroll (staggered 1 -> 2 -> 3 bertahap)
  useEffect(() => {
    const el = playerRef.current;
    const curtain = curtainRef.current;
    if (!el || !curtain || curtainRevealed.current) return;

    if (prefersReducedMotion()) {
      curtain.style.display = 'none';
      setMediaReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !curtainRevealed.current) {
            curtainRevealed.current = true;
            observer.disconnect();

            const delay = staggerDelay || 0;
            setTimeout(() => {
              // Tirai meluncur turun dari atas secara smooth
              curtain.classList.add('grow');
              setTimeout(() => {
                setMediaReady(true);
              }, 400);
              setTimeout(() => {
                // Tirai membuka ke bawah secara smooth
                curtain.classList.add('shrink');
                setTimeout(() => {
                  if (curtain) curtain.style.display = 'none';
                }, 900);
              }, 550);
            }, delay);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [staggerDelay]);

  const seekFromEvent = useCallback(
    (clientX: number) => {
      const bar = barRef.current;
      const v = videoRef.current;
      if (!bar || !v || !duration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const newTime = ratio * duration;
      v.currentTime = newTime;
      setCurrent(newTime);
    },
    [duration]
  );

  const handleBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    seekFromEvent(e.clientX);
  };

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    seekFromEvent(e.clientX);
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const onMove = (pe: PointerEvent) => seekFromEvent(pe.clientX);
    const onUp = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
    };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
  };

  const pct = duration ? Math.min(Math.max((current / duration) * 100, 0), 100) : 0;
  const formattedViews = fmtViews(views);
  const badge = chipLabel || (formattedViews ? `${formattedViews} ${t.case.viewsWord}` : '');

  const classes = [
    'player',
    'cp-player',
    playing ? 'is-playing' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <figure
      ref={playerRef}
      className={classes}
      data-fit={fit}
      style={{ aspectRatio }}
      tabIndex={0}
      aria-label={title}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('.bar') || (e.target as HTMLElement).closest('.play')) return;
        togglePlay();
      }}
      onKeyDown={(e) => {
        const k = e.key;
        if (k === ' ' || k === 'k') {
          e.preventDefault();
          togglePlay();
        } else if (k === 'ArrowRight') {
          e.preventDefault();
          const v = videoRef.current;
          if (v) v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
        } else if (k === 'ArrowLeft') {
          e.preventDefault();
          const v = videoRef.current;
          if (v) v.currentTime = Math.max(0, v.currentTime - 5);
        } else if (k === 'm') {
          toggleMute();
        }
      }}
    >
      <div className={`media ${mediaReady ? 'is-ready' : ''}`}>
        <video
          ref={videoRef}
          src={src}
          title={title}
          playsInline
          preload={preload}
          poster={thumb}
          onPlay={() => {
            setPlaying(true);
            if (feedId !== undefined && onPlayed) onPlayed(feedId);
          }}
          onPause={() => {
            setPlaying(false);
          }}
          onEnded={() => setPlaying(false)}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setDuration(v.duration);
            setCurrent(v.currentTime);
            if (v.videoWidth && v.videoHeight && onProbe) {
              onProbe(v.videoWidth, v.videoHeight);
            }
          }}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        ></video>
      </div>

      <div className="shade"></div>
      <div ref={curtainRef} className="player-curtain" aria-hidden="true"></div>

      {badge && <span className="chip">{badge}</span>}

      <button
        type="button"
        className="play"
        aria-label={playing ? t.case.playPause : t.case.playVideo}
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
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

      <div className="hud">
        <div
          ref={barRef}
          className="bar"
          onClick={handleBarClick}
          onPointerDown={handleBarPointerDown}
        >
          <i className="bar-fill" style={{ width: `${pct}%` }}></i>
        </div>
        <div className="hud-row">
          <span>{fmt(current)}</span>
          <div className="hud-end">
            <span>{fmt(duration)}</span>
            <button type="button" className="hud-btn" aria-label={t.case.muteToggle} onClick={(e) => { e.stopPropagation(); toggleMute(); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none" />
                {muted
                  ? (<><line x1="16" y1="9" x2="22" y2="15" /><line x1="22" y1="9" x2="16" y2="15" /></>)
                  : (<><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>)}
              </svg>
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}
