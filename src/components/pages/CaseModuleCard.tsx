import type { ReactNode } from 'react';
import { preventNav } from '../../utils/events';
import { WlPlaceholder } from '../common/WlMedia';

interface CaseModuleCardProps {
  /** Small uppercase kicker above the hairline: "KATEGORI" / "STUDI KASUS". */
  label: string;
  title: string;
  body?: ReactNode;
  meta?: string;
  thumb?: string;
  /** Text revealed next to the circular arrow on hover. */
  cta: string;
  index: number;
  onOpen: () => void;
}

/**
 * Case study module in the studionaam /projects/<slug>/ shape:
 * kicker + full-width hairline, two-column title/body split, full-bleed media,
 * circular arrow CTA. The whole module is the link target.
 */
export default function CaseModuleCard({ label, title, body, meta, thumb, cta, index, onOpen }: CaseModuleCardProps) {
  return (
    <a href="#" className="pcm rfade" data-delay={index * 80} onClick={preventNav(onOpen)}>
      <div className="pcm-head">
        <h6 className="pcm-label">{label}</h6>
        <span className="pcm-rule" />
      </div>

      <div className="pcm-split">
        <h3 className="pcm-title">{title}</h3>
        <div className="pcm-body">
          {body}
          {meta ? <p className="pcm-meta">{meta}</p> : null}
          <span className="pcm-cta" aria-label={cta}>
            <span className="pcm-icn" aria-hidden="true">
              <span className="pcm-icn-arrow" />
            </span>
          </span>
        </div>
      </div>

      <div className="pcm-media">
        {thumb ? (
          <img src={thumb} alt={title} loading="lazy" />
        ) : (
          <WlPlaceholder />
        )}
      </div>
    </a>
  );
}
