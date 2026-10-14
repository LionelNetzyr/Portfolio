import { useEffect, useMemo } from 'react';
import { usePortfolio } from '../../store/PortfolioContext';
import { isLocalVideo, type MediaOrientation } from '../../utils/media';
import { useMediaProbe } from '../../hooks/useMediaProbe';
import CaseVideoPlayer from './CaseVideoPlayer';

type CanvasMediaMode = 'video' | 'iframe' | 'image';

interface CaseDetailCanvasProps {
  mode: CanvasMediaMode;
  src: string;
  thumb?: string;
  views?: number;
  meta?: string;
  url?: string;
  title: string;
  desc: string;
  linkLabel: string;
  feedId?: string;
  activeFeedId?: string | null;
  onPlayed?: (id: string) => void;
}

function defaultOrientation(mode: CanvasMediaMode, src: string): MediaOrientation {
  if (mode === 'video' && isLocalVideo(src)) return 'portrait';
  return 'landscape';
}

export default function CaseDetailCanvas({
  mode,
  src,
  thumb,
  views,
  meta,
  url,
  title,
  desc,
  linkLabel,
  feedId,
  activeFeedId,
  onPlayed,
}: CaseDetailCanvasProps) {
  const { driveEmbed } = usePortfolio();
  const { orientation, setOrientation, isCustomRatio, setIsCustomRatio, onProbe, fit } =
    useMediaProbe(defaultOrientation(mode, src));

  useEffect(() => {
    setOrientation(defaultOrientation(mode, src));
    setIsCustomRatio(false);
  }, [mode, src]);

  const blockClass = orientation === 'portrait' ? 'cp-block-v' : orientation === 'square' ? 'cp-block-s' : 'cp-block-h';
  const href = url || src;

  const media = useMemo(() => {
    switch (mode) {
      case 'video':
        return (
          <CaseVideoPlayer
            src={src}
            title={title}
            thumb={thumb}
            views={views}
            feedId={feedId}
            activeFeedId={activeFeedId}
            onPlayed={onPlayed}
            fit={fit}
            aspectRatio={orientation === 'portrait' ? '9 / 16' : orientation === 'square' ? '1 / 1' : '16 / 9'}
            onProbe={onProbe}
          />
        );
      case 'iframe':
        return (
          <figure className="cp-player" data-fit={isCustomRatio ? 'contain' : undefined}>
            <iframe
              src={driveEmbed(src)}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            ></iframe>
          </figure>
        );
      case 'image':
        return (
          <figure className="cp-player" data-fit={isCustomRatio ? 'contain' : undefined}>
            <img src={src} alt={title} />
          </figure>
        );
    }
  }, [mode, src, driveEmbed, title, thumb, views, feedId, activeFeedId, onPlayed, fit, onProbe, isCustomRatio, orientation]);

  return (
    <div className={`cp-block p-anim d3 ${blockClass}`}>
      <div className="cp-layout">{media}
        <section className="cp-card">
          {meta && <p className="cp-card-meta">{meta}</p>}
          <p className="cp-card-desc">{desc}</p>
          <a className="cp-card-link" href={href} target="_blank" rel="noopener noreferrer">
            {linkLabel} <span className="cp-arr">↗</span>
          </a>
        </section>
      </div>
    </div>
  );
}
