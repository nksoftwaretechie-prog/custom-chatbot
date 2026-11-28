import type { CSSProperties, ReactNode, PointerEvent as ReactPointerEvent } from 'react';

interface Props {
  size: number;
  open: boolean;
  icon?: string | ReactNode;
  closeIcon?: string | ReactNode;
  className?: string;
  style?: CSSProperties;
  dragging?: boolean;
  movable?: boolean;
  onClick: () => void;
  pointerHandlers?: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
  };
}

const DefaultChatIcon = () => (
  <svg viewBox="0 0 24 24" width="55%" height="55%" fill="currentColor" aria-hidden="true">
    <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
  </svg>
);

const DefaultCloseIcon = () => (
  <svg viewBox="0 0 24 24" width="50%" height="50%" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

function renderIcon(icon: string | ReactNode | undefined, fallback: ReactNode) {
  if (!icon) return fallback;
  if (typeof icon === 'string') {
    return <img src={icon} alt="" className="cc-button__img" draggable={false} />;
  }
  return icon;
}

export function FloatingButton({
  size,
  open,
  icon,
  closeIcon,
  className = '',
  style,
  dragging,
  movable,
  onClick,
  pointerHandlers,
}: Props) {
  const classes = [
    'cc-button',
    movable ? 'cc-button--movable' : '',
    dragging ? 'cc-button--dragging' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      style={{ width: size, height: size, ...style }}
      onClick={onClick}
      aria-label={open ? 'Close chat' : 'Open chat'}
      aria-expanded={open}
      {...pointerHandlers}
    >
      {open
        ? renderIcon(closeIcon, <DefaultCloseIcon />)
        : renderIcon(icon, <DefaultChatIcon />)}
    </button>
  );
}
