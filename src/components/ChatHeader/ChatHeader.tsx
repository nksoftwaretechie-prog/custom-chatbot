interface Props {
  title: string;
  showReset?: boolean;
  onReset?: () => void;
  onClose: () => void;
}

export function ChatHeader({ title, showReset, onReset, onClose }: Props) {
  return (
    <header className="cc-header">
      <span className="cc-header__dot" aria-hidden="true" />
      <span className="cc-header__title">{title}</span>
      <div className="cc-header__actions">
        {showReset && onReset && (
          <button
            type="button"
            className="cc-header__btn cc-header__reset"
            onClick={onReset}
            aria-label="Reset conversation"
            title="Reset conversation"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className="cc-header__btn cc-header__close"
          onClick={onClose}
          aria-label="Close chat"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </header>
  );
}
