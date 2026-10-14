import { isHttpUrl } from '../../utils/contact';

export default function SocialLink({ url, label, onDark }: { url: string; label: string; onDark?: boolean }) {
  const cls = onDark ? 'is-link-underline ondark' : 'is-link-underline';
  return isHttpUrl(url) ? (
    <a href={url} target="_blank" rel="noreferrer" className={cls}>{label}</a>
  ) : (
    <span className={cls}>{label}</span>
  );
}
