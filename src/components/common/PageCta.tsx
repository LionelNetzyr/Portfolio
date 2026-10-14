import { preventNav } from '../../utils/events';

interface PageCtaProps {
  title: React.ReactNode;
  label: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export default function PageCta({ title, label, href = '#contact', onClick }: PageCtaProps) {
  return (
    <div className="page-cta rfade">
      <h2>{title}</h2>
      <a
        href={href}
        className="button-background pink"
        onClick={onClick ? preventNav(onClick) : undefined}
      >
        <span className="button-text">{label}</span>
      </a>
    </div>
  );
}
