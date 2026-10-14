interface EmptyStateProps {
  message: React.ReactNode;
  addLabel: React.ReactNode;
  onAdd: () => void;
}

export default function EmptyState({ message, addLabel, onAdd }: EmptyStateProps) {
  return (
    <div className="wl-empty rfade">
      <p>{message}</p>
      <button type="button" className="button-background pink" onClick={onAdd}>
        <span className="button-text">{addLabel}</span>
      </button>
    </div>
  );
}
