import { Btn } from '../editing/Buttons';

interface WlAddBarProps {
  label: React.ReactNode;
  onAdd: () => void;
  filled?: boolean;
}

export default function WlAddBar({ label, onAdd, filled }: WlAddBarProps) {
  return (
    <div className="wl-addbar">
      {filled ? (
        <Btn variant="filled" onClick={onAdd}>+ {label}</Btn>
      ) : (
        <button type="button" className="button-background" onClick={onAdd}>
          <span className="button-text">+ {label}</span>
        </button>
      )}
    </div>
  );
}
