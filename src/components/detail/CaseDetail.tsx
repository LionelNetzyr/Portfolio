import { useState } from 'react';
import type { ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { PortfolioWork } from '../../data/portfolio';
import CaseDetailCanvas from './CaseDetailCanvas';
import NotFoundView from '../common/NotFoundView';
import { WlPlaceholder } from '../common/WlMedia';
import BackLink from '../common/BackLink';
import CategoryFeed from '../pages/CategoryFeed';
import { preventNav } from '../../utils/events';
import { isLocalVideo } from '../../utils/media';

interface CaseDetailMedia {
  mode: 'video' | 'iframe' | 'image' | 'auto' | 'cover' | 'none';
  src?: string;
  thumb?: string;
  views?: number;
  url?: string;
  type?: 'video' | 'image';
}

interface CaseDetailProps {
  found: boolean;
  back: string;
  kicker: ReactNode;
  title: string;
  media: CaseDetailMedia;
  descLabel?: string;
  desc: string;
  body?: string;
  paragraphs?: string[];
  processLabel?: string;
  ctaLabel: string;
  moreLabel?: string;
  moreWorks?: PortfolioWork[];
  onOpenWork?: (id: string) => void;
  onBack: () => void;
  onNavContact: () => void;
  hideTop?: boolean;
  blackAnim?: string;
  processAnim?: string;
}

export default function CaseDetail({
  found,
  back,
  kicker,
  title,
  media,
  descLabel,
  desc,
  body,
  paragraphs,
  processLabel,
  ctaLabel,
  moreLabel,
  moreWorks,
  onOpenWork,
  onBack,
  onNavContact,
  hideTop = false,
  blackAnim = 'p-anim d4',
  processAnim = 'p-anim d5',
}: CaseDetailProps) {
  const { t } = useLang();
  const [activeFeedId, setActiveFeedId] = useState<string | null>(null);

  if (!found) {
    return <NotFoundView back={back} onBack={onBack} />;
  }

  const showMediaWrap = media.mode === 'auto' || (media.mode === 'cover' && Boolean(media.src));
  const showCover = media.mode === 'cover' && Boolean(media.src);
  const showImage = media.mode === 'auto' && Boolean(!media.src && media.thumb);
  const showCanvas = media.mode === 'auto' && Boolean(media.src);

  const canvasMode = media.type === 'image'
    ? 'image'
    : media.type === 'video' && isLocalVideo(media.src ?? '')
      ? 'video'
      : 'iframe';

  const showBlack = !showCanvas && Boolean(descLabel || desc);
  const showProcess = Boolean(paragraphs?.length) || Boolean(body);

  return (
    <div className="case-view">
      <div className="case-col">
        <BackLink label={back} onBack={onBack} />
        {!hideTop && (
          <>
            <h6 className="p-anim d1">{kicker}</h6>
            <h1 className="case-title p-anim d1">{title}</h1>
          </>
        )}
      </div>

      {showMediaWrap && showCanvas && !hideTop && (
        <CaseDetailCanvas
          mode={canvasMode}
          src={media.src!}
          thumb={media.thumb}
          views={media.views}
          meta={typeof kicker === 'string' ? kicker : undefined}
          url={media.url}
          title={title}
          desc={desc || '-'}
          linkLabel={t.case.viewOriginal}
          feedId="main"
          activeFeedId={activeFeedId}
          onPlayed={setActiveFeedId}
        />
      )}

      {showMediaWrap && !showCanvas && !hideTop && (
        <div className="case-img-wrap p-anim d3">
          {showCover ? (
            <div className="jd-cover">
              <img className="img-fill" src={media.src} alt={title} />
            </div>
          ) : showImage ? (
            <div className="case-img">
              <img className="img-abs" src={media.thumb} alt={title} />
            </div>
          ) : (
            <WlPlaceholder>
              <span className="pd-media-note">{t.portfolio.mediaSoon}</span>
            </WlPlaceholder>
          )}
        </div>
      )}

      {!hideTop && showBlack && (
        <div className={`case-black ${blackAnim}`}>
          {descLabel && <h6>{descLabel}</h6>}
          <h4>{desc || '-'}</h4>
        </div>
      )}

      {!hideTop && showProcess && (
        <div className={`pd-process ${processAnim}`}>
          {processLabel && <h6>{processLabel}</h6>}
          {paragraphs
            ? paragraphs.map((para, i) => (
                <p key={i} style={{ marginBottom: '1.25rem' }}>{para}</p>
              ))
            : <p>{body}</p>}
        </div>
      )}

      {!hideTop && (
        <div className="pd-cta">
          <a href="#contact" className="button-background pink" onClick={preventNav(onNavContact)}>
            <span className="button-text">{ctaLabel}</span>
          </a>
        </div>
      )}

      {moreLabel && moreWorks && moreWorks.length > 0 && onOpenWork && (
        <div className="case-more p-anim d5">
          {!hideTop && <h6>{moreLabel}</h6>}
          <CategoryFeed
            works={moreWorks}
            groupBy="tema"
            onOpenWork={onOpenWork}
            activeFeedId={activeFeedId}
            onPlayed={setActiveFeedId}
          />
        </div>
      )}
    </div>
  );
}