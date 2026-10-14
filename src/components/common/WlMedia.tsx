interface WlMediaProps {
  thumb?: string;
  title: string;
  type?: 'video' | 'image' | string;
}

export function WlPlaceholder({ children }: { children?: React.ReactNode }) {
  return (
    <div className="wl-placeholder" aria-hidden="true">
      <span className="wl-play"></span>
      {children}
    </div>
  );
}

export default function WlMedia({ thumb, title, type = 'video' }: WlMediaProps) {
  return (
    <div className="wl-media">
      {thumb ? (
        <img src={thumb} alt={title} className="img-fill" />
      ) : (
        <WlPlaceholder />
      )}
      <span className="wl-tag">{type === 'video' ? 'Video' : 'Image'}</span>
    </div>
  );
}
