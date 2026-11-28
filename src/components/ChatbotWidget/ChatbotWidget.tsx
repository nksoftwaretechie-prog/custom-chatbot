import { useCallback, useMemo, useState } from 'react';
import type { ChatbotWidgetProps, Point } from '../../types';
import { FloatingButton } from '../FloatingButton';
import { ChatWindow } from '../ChatWindow';
import { MessageList } from '../MessageList';
import { QuickReplies } from '../QuickReplies';
import { ChatInput } from '../ChatInput';
import { useDrag } from '../../hooks/useDrag';
import { useViewport } from '../../hooks/useViewport';
import { useChat } from '../../hooks/useChat';
import { createHttpAdapter } from '../../adapters/httpAdapter';
import { clampPoint, computeWindowPlacement, cornerToPoint } from '../../utils/position';
import '../../styles/widget.css';

export function ChatbotWidget({
  // placement
  movable = false,
  position = 'bottom-right',
  offset = 24,
  // launcher
  buttonSize = 60,
  buttonIcon,
  buttonCloseIcon,
  // window
  windowWidth = 380,
  windowHeight = 560,
  title = 'Chat',
  theme = 'light',
  // chat
  welcomeMessage = 'Hi! How can I help you today?',
  placeholder,
  quickReplies = [],
  // replies
  responses,
  fallbackMessage,
  api,
  onSend,
  strategy,
  typingDelay,
  onError,
  // open state
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  // styling
  className = '',
  buttonClassName,
  windowClassName,
  style,
  buttonStyle,
  windowStyle,
  showReset = false,
  onReset,
  allowEscapeClose = true,
  children,
}: ChatbotWidgetProps) {
  const viewport = useViewport();

  // ----- open state (controlled or uncontrolled) -----
  const [openState, setOpenState] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : openState;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setOpenState(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  // ----- chat state lives here (not in the window) so history survives closing -----
  const handler = onSend ?? (api ? createHttpAdapter(api) : undefined);
  const { messages, isTyping, send, reset } = useChat({
    welcomeMessage,
    responses,
    fallbackMessage,
    strategy,
    handler,
    typingDelay,
    onError,
  });

  const handleReset = useCallback(() => {
    reset();
    onReset?.();
  }, [reset, onReset]);

  // ----- position -----
  // `dragPoint` only exists after the user drags. Until then the launcher
  // follows `position` + `offset`, so changing those props updates it live.
  const [dragPoint, setDragPoint] = useState<Point | null>(null);

  // Switching to fixed mode forgets any dragged position.
  const [wasMovable, setWasMovable] = useState(movable);
  if (movable !== wasMovable) {
    setWasMovable(movable);
    if (!movable) setDragPoint(null);
  }

  const cornerPoint = useMemo(
    () => cornerToPoint(position, buttonSize, offset, viewport),
    [position, buttonSize, offset, viewport]
  );

  const buttonPoint = useMemo(
    () => clampPoint(movable && dragPoint ? dragPoint : cornerPoint, buttonSize, viewport),
    [movable, dragPoint, cornerPoint, buttonSize, viewport]
  );

  const { dragging, wasDragged, handlers } = useDrag({
    enabled: movable,
    position: buttonPoint,
    onMove: (p) => setDragPoint(clampPoint(p, buttonSize, viewport)),
  });

  const handleClick = () => {
    // A drag ends with a click event; don't toggle the chat for that.
    if (wasDragged()) return;
    setOpen(!open);
  };

  const placement = useMemo(
    () =>
      computeWindowPlacement(
        buttonPoint,
        buttonSize,
        { width: windowWidth, height: windowHeight },
        viewport
      ),
    [buttonPoint, buttonSize, windowWidth, windowHeight, viewport]
  );

  return (
    <div className={`cc-root cc-theme-${theme} ${className}`.trim()} style={style}>
      {open && (
        <ChatWindow
          title={title}
          placement={placement}
          className={windowClassName}
          style={windowStyle}
          showReset={showReset}
          onReset={handleReset}
          allowEscapeClose={allowEscapeClose}
          onClose={() => setOpen(false)}
        >
          {typeof children === 'function'
            ? children({
                messages,
                isTyping,
                send,
                reset: handleReset,
                close: () => setOpen(false),
              })
            : (children ?? (
                <>
                  <MessageList messages={messages} isTyping={isTyping} />
                  <QuickReplies items={quickReplies} disabled={isTyping} onSelect={send} />
                  <ChatInput placeholder={placeholder} disabled={isTyping} onSend={send} />
                </>
              ))}
        </ChatWindow>
      )}

      <div
        className="cc-button-wrap"
        style={{
          transform: `translate3d(${buttonPoint.x}px, ${buttonPoint.y}px, 0)`,
          transition: dragging ? 'none' : undefined,
        }}
      >
        <FloatingButton
          size={buttonSize}
          open={open}
          icon={buttonIcon}
          closeIcon={buttonCloseIcon}
          className={buttonClassName}
          style={buttonStyle}
          movable={movable}
          dragging={dragging}
          onClick={handleClick}
          pointerHandlers={handlers}
        />
      </div>
    </div>
  );
}
