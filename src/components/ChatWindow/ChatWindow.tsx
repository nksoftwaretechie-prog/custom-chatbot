import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { ChatHeader } from '../ChatHeader';

interface Props {
  title: string;
  placement: { left: number; top: number; width: number; height: number };
  className?: string;
  style?: CSSProperties;
  showReset?: boolean;
  onReset?: () => void;
  allowEscapeClose?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function ChatWindow({
  title,
  placement,
  className = '',
  style,
  showReset,
  onReset,
  allowEscapeClose = true,
  onClose,
  children,
}: Props) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (allowEscapeClose && e.key === 'Escape') {
      e.stopPropagation();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-label={title}
      className={`cc-window ${className}`.trim()}
      style={{
        left: placement.left,
        top: placement.top,
        width: placement.width,
        height: placement.height,
        ...style,
      }}
      onKeyDown={handleKeyDown}
    >
      <ChatHeader title={title} showReset={showReset} onReset={onReset} onClose={onClose} />
      <div className="cc-body">{children}</div>
    </div>
  );
}
