interface Props {
  items: string[];
  disabled?: boolean;
  onSelect: (text: string) => void;
}

export function QuickReplies({ items, disabled, onSelect }: Props) {
  if (items.length === 0) return null;
  return (
    <div className="cc-chips">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className="cc-chip"
          disabled={disabled}
          onClick={() => onSelect(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
