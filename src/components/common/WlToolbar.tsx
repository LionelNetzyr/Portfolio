interface WlToolbarProps {
  count: React.ReactNode;
  editing: boolean;
  hint: string;
}

export default function WlToolbar({ count, editing, hint }: WlToolbarProps) {
  return (
    <div className="wl-toolbar rfade" data-delay="100">
      <p className="wl-count">{count}</p>
      {editing && <p className="wl-hint">{hint}</p>}
    </div>
  );
}
