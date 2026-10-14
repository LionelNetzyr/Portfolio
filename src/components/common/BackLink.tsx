import { preventNav } from '../../utils/events';

export default function BackLink({ label, onBack }: { label?: string; onBack: () => void }) {
  return (
    <a href="#" className="case-back p-anim" onClick={preventNav(onBack)}>
      <span className="icn-right"></span>{label}
    </a>
  );
}
