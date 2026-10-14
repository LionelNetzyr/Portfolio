import { preventNav } from '../../utils/events';

interface ArrowLinkProps {
  label: React.ReactNode;
  href?: string;
  onClick?: () => void;
  newTab?: boolean;
  extraClass?: string;
  onDark?: boolean;
  span?: boolean;
}

export default function ArrowLink({
  label,
  href = '#',
  onClick,
  newTab,
  extraClass,
  onDark,
  span,
}: ArrowLinkProps) {
  const cls = ['arrowlink', extraClass].filter(Boolean).join(' ');
  const inner = (
    <>
      <span className={onDark ? 'is-link-underline ondark' : 'is-link-underline'}>{label}</span>
      <span className={onDark ? 'icn-right white' : 'icn-right'}></span>
    </>
  );
  if (span) return <span className={cls}>{inner}</span>;
  return (
    <a
      href={href}
      onClick={onClick ? preventNav(onClick) : undefined}
      {...(newTab ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cls}
    >
      {inner}
    </a>
  );
}
